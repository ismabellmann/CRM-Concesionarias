"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  getCurrentUser,
  getCars,
  getContacts,
  getTransacciones,
  getNotes,
} from "@/utils/storage";
import { carsApi } from "@/services/api/vehicles";
import { notesApi } from "@/services/api/notes";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format-number";

type HistoryFilter = "todos" | "transacciones" | "vehiculos" | "notas";

interface HistoryEntry {
  id: string;
  tipo: "venta" | "devolucion" | "gasto" | "mov_vehiculo" | "mov_nota";
  subtipo: string;
  id_vehiculo?: string;
  id_contacto?: string;
  notas?: string;
  monto?: string;
  contenido_anterior?: string | null;
  contenido_nuevo?: string | null;
  fecha_creacion: string;
  usuario_nombre?: string;
}

export default function HistoricoPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<HistoryEntry[]>([]);
  const [filter, setFilter] = useState<HistoryFilter>("todos");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [cars, setCars] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("es-AR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "America/Argentina/Buenos_Aires",
    });
  };

  const getCarInfo = useCallback(
    (id_vehiculo: string) => {
      const car = cars.find((c) => c.id_vehiculo === id_vehiculo);
      return car
        ? `${car.fabricante} ${car.modelo}${car.patente ? ` (${car.patente})` : ""}`
        : "Vehículo no encontrado";
    },
    [cars],
  );

  const getContactInfo = useCallback(
    (id_contacto?: string) => {
      if (!id_contacto) return null;
      const contact = contacts.find((c) => c.id === id_contacto);
      return contact ? contact.nombre_completo : null;
    },
    [contacts],
  );

  useEffect(() => {
    setMounted(true);
    const user = getCurrentUser();
    if (!user) {
      router.push("/login");
      return;
    }

    const loadData = async () => {
      setLoading(true);
      const localCars = getCars();
      const localContacts = getContacts();
      setCars(localCars);
      setContacts(localContacts);

      const allEntries: HistoryEntry[] = [];
      const now = new Date().toISOString();

      // Transacciones from localStorage
      const transacciones = getTransacciones();
      for (const t of transacciones) {
        allEntries.push({
          id: `transaccion-${t.id}`,
          tipo: t.tipo === "venta" ? "venta" : "devolucion",
          subtipo: t.tipo === "venta" ? "Venta" : "Devolución",
          id_vehiculo: t.id_vehiculo,
          id_contacto: t.id_contacto,
          notas: t.notas,
          fecha_creacion: t.fecha_creacion,
        });
      }

      // Notas de gasto from localStorage
      const notes = getNotes();
      for (const n of notes.filter((n) => n.tipo_nota === "gasto" && !n.oculta)) {
        allEntries.push({
          id: `gasto-${n.id}`,
          tipo: "gasto",
          subtipo: "Gasto",
          id_vehiculo: n.id_vehiculo,
          monto: n.monto,
          notas: n.contenido,
          fecha_creacion: n.fecha_creacion,
        });
      }

      // Movimientos de vehículos desde API
      try {
        const movPromises = localCars.map((car) =>
          carsApi.getMovVehiculo(car.id_vehiculo).catch(() => []),
        );
        const movResults = await Promise.allSettled(movPromises);
        for (const result of movResults) {
          if (result.status === "fulfilled") {
            const movs = Array.isArray(result.value) ? result.value : [];
            for (const m of movs) {
              allEntries.push({
                id: `mov_vehiculo-${m.id_mov || Math.random()}`,
                tipo: "mov_vehiculo",
                subtipo: m.tipo_mov || "Movimiento",
                id_vehiculo: m.id_vehiculo,
                contenido_anterior: m.contenido_anterior,
                contenido_nuevo: m.contenido_nuevo,
                fecha_creacion: m.fecha_creacion || now,
                usuario_nombre: m.usuario_nombre,
              });
            }
          }
        }
      } catch {}

      // Movimientos de notas desde API
      try {
        const noteMovPromises = notes.map((n) =>
          notesApi.getMovNotas(n.id_nota || n.id).catch(() => []),
        );
        const noteMovResults = await Promise.allSettled(noteMovPromises);
        for (const result of noteMovResults) {
          if (result.status === "fulfilled") {
            const movs = Array.isArray(result.value) ? result.value : [];
            for (const m of movs) {
              allEntries.push({
                id: `mov_nota-${m.id_mov || Math.random()}`,
                tipo: "mov_nota",
                subtipo: m.tipo_mov || "Movimiento",
                id_vehiculo: m.id_vehiculo,
                contenido_anterior: m.contenido_anterior,
                contenido_nuevo: m.contenido_nuevo,
                fecha_creacion: m.fecha_creacion || now,
                usuario_nombre: m.usuario_nombre,
              });
            }
          }
        }
      } catch {}

      allEntries.sort(
        (a, b) =>
          new Date(b.fecha_creacion).getTime() -
          new Date(a.fecha_creacion).getTime(),
      );
      setEntries(allEntries);
      setFilteredEntries(allEntries);
      setLoading(false);
    };

    loadData();
  }, [router]);

  useEffect(() => {
    let result = [...entries];

    if (filter === "transacciones") {
      result = result.filter((e) => e.tipo === "venta" || e.tipo === "devolucion");
    } else if (filter === "vehiculos") {
      result = result.filter((e) => e.tipo === "mov_vehiculo");
    } else if (filter === "notas") {
      result = result.filter((e) => e.tipo === "mov_nota" || e.tipo === "gasto");
    }

    if (dateFrom) {
      result = result.filter(
        (e) => new Date(e.fecha_creacion) >= new Date(dateFrom),
      );
    }
    if (dateTo) {
      const end = new Date(dateTo);
      end.setDate(end.getDate() + 1);
      result = result.filter((e) => new Date(e.fecha_creacion) < end);
    }

    setFilteredEntries(result);
  }, [filter, dateFrom, dateTo, entries]);

  if (!mounted) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-gray-500">Cargando...</div>
      </div>
    );
  }

  const stats = {
    ventas: entries.filter((e) => e.tipo === "venta").length,
    devoluciones: entries.filter((e) => e.tipo === "devolucion").length,
    gastos: entries.filter((e) => e.tipo === "gasto").length,
    movVehiculos: entries.filter((e) => e.tipo === "mov_vehiculo").length,
    movNotas: entries.filter((e) => e.tipo === "mov_nota").length,
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Histórico
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Registro completo de transacciones y movimientos
        </p>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
          <p className="text-sm font-medium text-green-700 dark:text-green-400">Ventas</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-300">{stats.ventas}</p>
        </div>
        <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-800 dark:bg-orange-900/20">
          <p className="text-sm font-medium text-orange-700 dark:text-orange-400">Devoluciones</p>
          <p className="text-2xl font-bold text-orange-600 dark:text-orange-300">{stats.devoluciones}</p>
        </div>
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
          <p className="text-sm font-medium text-red-700 dark:text-red-400">Gastos</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-300">{stats.gastos}</p>
        </div>
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20">
          <p className="text-sm font-medium text-blue-700 dark:text-blue-400">Mov. Vehículos</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-300">{stats.movVehiculos}</p>
        </div>
        <div className="rounded-xl border border-purple-200 bg-purple-50 p-4 dark:border-purple-800 dark:bg-purple-900/20">
          <p className="text-sm font-medium text-purple-700 dark:text-purple-400">Mov. Notas</p>
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-300">{stats.movNotas}</p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {(["todos", "transacciones", "vehiculos", "notas"] as const).map(
            (f) => (
              <Button
                key={f}
                variant={filter === f ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(f)}
                className={
                  filter === f
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : ""
                }
              >
                {f === "todos"
                  ? "Todos"
                  : f === "transacciones"
                    ? "Transacciones"
                    : f === "vehiculos"
                      ? "Vehículos"
                      : "Notas"}
              </Button>
            ),
          )}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-dark-2 dark:text-white"
          />
          <span className="text-sm text-gray-500">a</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-dark-2 dark:text-white"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="text-gray-500">Cargando movimientos...</div>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-dark">
          <p className="text-gray-500">No se encontraron movimientos</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredEntries.map((entry) => (
            <Card key={entry.id} className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        entry.tipo === "venta"
                          ? "bg-green-100 text-green-700"
                          : entry.tipo === "devolucion"
                            ? "bg-orange-100 text-orange-700"
                            : entry.tipo === "gasto"
                              ? "bg-red-100 text-red-700"
                              : entry.tipo === "mov_vehiculo"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-purple-100 text-purple-700"
                      }`}
                    >
                      {entry.subtipo}
                    </span>
                    <span className="text-xs text-gray-400">
                      {formatDate(entry.fecha_creacion)}
                    </span>
                    {entry.usuario_nombre && (
                      <span className="text-xs text-gray-400">
                        por {entry.usuario_nombre}
                      </span>
                    )}
                  </div>

                  {entry.id_vehiculo && (
                    <h3 className="mt-2 font-medium text-gray-900 dark:text-white">
                      {getCarInfo(entry.id_vehiculo)}
                    </h3>
                  )}

                  {entry.id_contacto && (
                    <p className="text-sm text-gray-500">
                      Cliente: {getContactInfo(entry.id_contacto)}
                    </p>
                  )}

                  {entry.notas && (
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                      {entry.notas}
                    </p>
                  )}

                  {entry.monto && (
                    <p className="mt-1 text-sm font-medium text-red-600">
                      Monto: {formatMoney(entry.monto)}
                    </p>
                  )}

                  {entry.contenido_anterior != null && (
                    <div className="mt-2 rounded border border-red-200 bg-red-50 p-2 dark:border-red-800 dark:bg-red-900/10">
                      <p className="text-xs font-medium text-red-600">Valor anterior</p>
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {entry.contenido_anterior || "(vacío)"}
                      </p>
                    </div>
                  )}

                  {entry.contenido_nuevo != null && (
                    <div className="mt-1 rounded border border-green-200 bg-green-50 p-2 dark:border-green-800 dark:bg-green-900/10">
                      <p className="text-xs font-medium text-green-600">Valor nuevo</p>
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {entry.contenido_nuevo}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
