"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  getCurrentUser,
  getCars,
  getContacts,
  getTransacciones,
  getNotes,
} from "@/utils/storage";
import { Card } from "@/components/ui/card";
import { formatMoney } from "@/lib/format-number";

export default function HistoricoPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [cars, setCars] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [transacciones, setTransacciones] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);

  useEffect(() => {
    setMounted(true);
    const user = getCurrentUser();
    if (!user) {
      router.push("/login");
      return;
    }
    setCars(getCars());
    setContacts(getContacts());
    setTransacciones(getTransacciones());
    setNotes(getNotes());
  }, []);

  if (!mounted) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-gray-500">Cargando...</div>
      </div>
    );
  }

  const getCarInfo = (id_vehiculo: string) => {
    const car = cars.find((c) => c.id_vehiculo === id_vehiculo);
    return car
      ? `${car.fabricante} ${car.modelo} (${car.anio})`
      : "Vehículo no encontrado";
  };

  const getContactInfo = (id_contacto?: string) => {
    if (!id_contacto) return null;
    const contact = contacts.find((c) => c.id === id_contacto);
    return contact ? contact.nombre_completo : null;
  };

  const soldCars = transacciones.filter((t) => t.tipo === "venta");
  const returnedCars = transacciones.filter((t) => t.tipo === "devolucion");
  const gastosNotas = notes.filter((n) => n.tipo_nota === "gasto" && !n.oculta);
  const totalGastos = gastosNotas.reduce(
    (sum, n) => sum + (parseFloat(n.monto || "0") || 0),
    0,
  );

  const getCarTotalGastos = (id_vehiculo: string): number => {
    return notes
      .filter(
        (n) =>
          n.id_vehiculo === id_vehiculo && n.tipo_nota === "gasto" && !n.oculta,
      )
      .reduce((sum, n) => sum + (parseFloat(n.monto || "0") || 0), 0);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("es-AR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Histórico de Transacciones
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Registro de ventas y devoluciones
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-green-200 bg-green-50 p-6 dark:border-green-800 dark:bg-green-900/20">
          <h2 className="mb-4 text-lg font-semibold text-green-800 dark:text-green-300">
            Ventas Realizadas
          </h2>
          <p className="text-3xl font-bold text-green-600 dark:text-green-400">
            {soldCars.length}
          </p>
        </div>

        <div className="rounded-xl border border-orange-200 bg-orange-50 p-6 dark:border-orange-800 dark:bg-orange-900/20">
          <h2 className="mb-4 text-lg font-semibold text-orange-800 dark:text-orange-300">
            Devoluciones
          </h2>
          <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
            {returnedCars.length}
          </p>
        </div>

        <div className="rounded-xl border border-red-200 bg-red-50 p-6 dark:border-red-800 dark:bg-red-900/20">
          <h2 className="mb-4 text-lg font-semibold text-red-800 dark:text-red-300">
            Total Gastos
          </h2>
          <p className="text-3xl font-bold text-red-600 dark:text-red-400">
            {formatMoney(totalGastos.toString())}
          </p>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
          Todas las Transacciones
        </h2>

        {transacciones.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-dark">
            <p className="text-gray-500">No hay transacciones registradas</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transacciones
              .sort(
                (a, b) =>
                  new Date(b.fecha_creacion).getTime() -
                  new Date(a.fecha_creacion).getTime(),
              )
              .map((transaccion) => (
                <Card key={transaccion.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            transaccion.tipo === "venta"
                              ? "bg-green-100 text-green-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {transaccion.tipo === "venta"
                            ? "Venta"
                            : "Devolución"}
                        </span>
                        <span className="text-sm text-gray-500">
                          {formatDate(transaccion.fecha_creacion)}
                        </span>
                      </div>
                      <h3 className="mt-2 font-medium text-gray-900 dark:text-white">
                        {getCarInfo(transaccion.id_vehiculo)}
                      </h3>
                      {transaccion.id_contacto && (
                        <p className="text-sm text-gray-500">
                          Cliente: {getContactInfo(transaccion.id_contacto)}
                        </p>
                      )}
                      {transaccion.notas && (
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                          Notas: {transaccion.notas}
                        </p>
                      )}
                      {getCarTotalGastos(transaccion.id_vehiculo) > 0 && (
                        <p className="mt-1 text-sm font-medium text-red-600">
                          Gastos:{" "}
                          {formatMoney(
                            getCarTotalGastos(
                              transaccion.id_vehiculo,
                            ).toString(),
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
          </div>
        )}
      </div>

      {gastosNotas.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
            Notas de Gasto
          </h2>

          <div className="space-y-3">
            {gastosNotas
              .sort(
                (a, b) =>
                  new Date(b.fecha_creacion).getTime() -
                  new Date(a.fecha_creacion).getTime(),
              )
              .map((nota) => (
                <Card key={nota.id} className="border-l-4 border-l-red-500 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                          💰 Gasto
                        </span>
                        <span className="text-sm text-gray-500">
                          {formatDate(nota.fecha_creacion)}
                        </span>
                      </div>
                      <h3 className="mt-2 font-medium text-gray-900 dark:text-white">
                        {nota.id_vehiculo
                          ? getCarInfo(nota.id_vehiculo)
                          : "Sin vehículo específico"}
                      </h3>
                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        {nota.contenido}
                      </p>
                      {nota.monto && (
                        <p className="mt-1 text-sm font-medium text-red-600">
                          Monto: {formatMoney(nota.monto)}
                        </p>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
