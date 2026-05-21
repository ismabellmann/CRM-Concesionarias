"use client";

import { useState } from "react";
import { UploadIcon } from "@/assets/icons";
import { ShowcaseSection } from "@/components/Layouts/showcase-section";
import { Button } from "@/components/ui/button";
import { carsApi } from "@/services/api/vehicles";
import { contactsApi } from "@/services/api/contacts";
import * as XLSX from "xlsx";

interface VehicleRow {
  patente: string;
  fabricante: string;
  modelo: string;
  color: string;
  tipo_caja: number;
  precio_info: string;
  precio_vidriera: string;
  precio_cliente: string;
  tipo_combustible: string;
  tipo_consecion: string;
  kilometros: string;
  anio_fabricacion: number;
  tipos_precios: number;
  cuil_contacto?: string;
  nombre_contacto?: string;
}

function parseTiposPrecios(val: string): number {
  const lower = val.trim().toLowerCase();
  if (/^(d[oó]lar|usd|dls?|dollars?)$/.test(lower)) return 0;
  if (/^(peso|ars|pesos)$/.test(lower)) return 1;
  const n = parseInt(val);
  return isNaN(n) ? 0 : n;
}

function normalizeKey(key: string): string {
  return key
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\s_-]+/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function cleanNumeric(value: string | number): string {
  const str = String(value ?? "");
  if (!str) return "0";
  let cleaned = str.replace(/[^0-9.,]/g, "");
  cleaned = cleaned.replace(/\./g, "");
  cleaned = cleaned.replace(/,/g, ".");
  const num = parseFloat(cleaned);
  return isNaN(num) || num < 0 ? "0" : String(Math.floor(num));
}

function mapRowToVehicle(row: Record<string, string>): VehicleRow {
  const r: Record<string, string> = {};
  for (const [key, value] of Object.entries(row)) {
    r[normalizeKey(key)] = String(value ?? "");
  }

  return {
    patente: r.dominio || r.patente || "",
    fabricante: r.marca || r.fabricante || "",
    modelo: r.modelo || "",
    color: r.color || "",
    tipo_caja:
      (r.transmison || r.transmision || r.tipocaja || "").toLowerCase() ===
      "automatico"
        ? 0
        : 1,
    precio_info: cleanNumeric(r.precioinfo || r.precio_info || "0"),
    precio_vidriera: cleanNumeric(
      r.precioventapublico ||
      r.ventapublico ||
      r.preciovidriera ||
      r.precio_vidriera ||
      "0",
    ),
    precio_cliente: cleanNumeric(
      r.precioclientevendedor ||
      r.preciocliente ||
      r.precio_cliente ||
      "0",
    ),
    tipo_combustible:
      r.tipocombustible || r.tipo_combustible || "nafta",
    tipo_consecion:
      r.tipoconsecion ||
      r.tipoconsignacion ||
      r.tipo_consecion ||
      "concesionario",
    kilometros: cleanNumeric(r.kilometros || "0"),
    anio_fabricacion:
      parseInt(r.año || r.ano || r.anio || r.anio_fabricacion || "") ||
      new Date().getFullYear(),
    tipos_precios: parseTiposPrecios(
      r.tipospreciousdars || r.tiposprecio || r.tipos_precios || "",
    ),
    cuil_contacto: r.cuilcontacto || r.cuil || "",
    nombre_contacto:
      r.apellidoynombredelcliente ||
      r.nombrecompleto ||
      r.nombre ||
      "",
  };
}

function parseCSV(csvText: string): VehicleRow[] {
  const lines = csvText.trim().split("\n");
  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map((h) => h.trim());
  const rows: VehicleRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",").map((v) => v.trim());
    if (values.length !== headers.length) continue;

    const row: Record<string, string> = {};
    headers.forEach((header, index) => {
      row[header] = values[index];
    });

    rows.push(mapRowToVehicle(row));
  }

  return rows;
}

function parseXLSX(data: ArrayBuffer): VehicleRow[] {
  const wb = XLSX.read(data, { type: "array" });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json<Record<string, string>>(sheet);
  return json.map(mapRowToVehicle);
}

async function ensureContacts(
  vehicles: VehicleRow[],
): Promise<Map<string, string>> {
  const existingContacts = await contactsApi.getContacts();
  const cuilToId = new Map(
    existingContacts.map((c) => [c.cuil || "", c.id_contacto || c.id]),
  );

  for (const v of vehicles) {
    if (!v.cuil_contacto || cuilToId.has(v.cuil_contacto)) continue;

    try {
      const newContact = await contactsApi.createContact({
        nombre_completo: v.nombre_contacto || "Sin Nombre",
        cuil: v.cuil_contacto,
        email: "",
        telefono: "",
      });
      const newId = newContact.id_contacto || newContact.id;
      cuilToId.set(v.cuil_contacto, newId);
    } catch {
      const fallbackId = crypto.randomUUID?.() || "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
      cuilToId.set(v.cuil_contacto, fallbackId);
    }
  }

  return cuilToId;
}

export function ImportVehiculosForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [parsedVehicles, setParsedVehicles] = useState<VehicleRow[]>([]);
  const [fileName, setFileName] = useState("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setError("");
    setSuccess("");

    try {
      const isXLSX = file.name.endsWith(".xlsx");
      let vehicles: VehicleRow[];

      if (isXLSX) {
        const buf = await file.arrayBuffer();
        vehicles = parseXLSX(buf);
      } else {
        const text = await file.text();
        vehicles = parseCSV(text);
      }

      if (vehicles.length === 0) {
        setError("No se encontraron vehículos en el archivo");
        return;
      }
      setParsedVehicles(vehicles);
    } catch (err) {
      setError("Error al leer el archivo");
      console.error(err);
    }
  };

  const handleImport = async () => {
    if (parsedVehicles.length === 0) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const contactMap = await ensureContacts(parsedVehicles);

      const vehiclesWithContact = parsedVehicles.map((v) => ({
        ...v,
        id_contacto: v.cuil_contacto
          ? contactMap.get(v.cuil_contacto) || null
          : null,
      }));

      const result = await carsApi.registroMultiplesVehiculos(
        vehiclesWithContact,
      );
      setSuccess(
        `Se importaron ${result.inserted.length} vehículos. ${
          result.errors.length > 0
            ? `${result.errors.length} errores encontrados.`
            : ""
        }`,
      );
      setParsedVehicles([]);
      setFileName("");
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Error al importar vehículos",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setParsedVehicles([]);
    setFileName("");
    setError("");
    setSuccess("");
  };

  return (
    <ShowcaseSection title="Importar Vehículos" className="!p-7">
      <div className="mb-4">
        <p className="mb-2 text-sm text-gray-5 dark:text-gray-4">
          Descarga la plantilla para importar múltiples vehículos. Cada
          fila representa un vehículo.
        </p>
        <div className="flex gap-3">
          <a
            href="/plantilla_vehiculos.xlsx"
            download
            className="text-sm text-primary hover:underline"
          >
            Descargar plantilla XLSX
          </a>
          <a
            href="/plantilla_vehiculos.csv"
            download
            className="text-sm text-gray-500 hover:underline"
          >
            Descargar plantilla CSV
          </a>
        </div>
      </div>

      <div className="relative mb-5.5 block w-full rounded-xl border border-dashed border-gray-4 bg-gray-2 hover:border-primary dark:border-dark-3 dark:bg-dark-2 dark:hover:border-primary">
        <input
          type="file"
          id="csvFile"
          accept=".csv,.xlsx"
          onChange={handleFileChange}
          hidden
        />

        <label
          htmlFor="csvFile"
          className="flex cursor-pointer flex-col items-center justify-center p-4 sm:py-7.5"
        >
          <div className="flex size-13.5 items-center justify-center rounded-full border border-stroke bg-white dark:border-dark-3 dark:bg-gray-dark">
            <UploadIcon />
          </div>

          <p className="mt-2.5 text-body-sm font-medium">
            <span className="text-primary">Hacé clic para subir</span> o arrastrá y soltá
          </p>

          <p className="mt-1 text-body-xs">CSV o XLSX (máx. 5 MB)</p>
        </label>
      </div>

      {fileName && (
        <div className="mb-4 rounded-lg bg-gray-2 p-3 dark:bg-dark-2">
          <p className="text-sm font-medium">
            Archivo: <span className="text-primary">{fileName}</span>
          </p>
          <p className="text-sm text-gray-5 dark:text-gray-4">
            Vehículos detectados: {parsedVehicles.length}
          </p>
        </div>
      )}

      {parsedVehicles.length > 0 && (
        <div className="mb-4 max-h-60 overflow-auto rounded-lg border border-gray-3 dark:border-dark-3">
          <table className="w-full text-sm">
            <thead className="bg-gray-2 dark:bg-dark-2">
              <tr>
                <th className="px-2 py-1 text-left">Patente</th>
                <th className="px-2 py-1 text-left">Fabricante</th>
                <th className="px-2 py-1 text-left">Modelo</th>
                <th className="px-2 py-1 text-left">Año</th>
                <th className="px-2 py-1 text-left">Precio</th>
              </tr>
            </thead>
            <tbody>
              {parsedVehicles.map((v, i) => (
                <tr key={i} className="border-t border-gray-3 dark:border-dark-3">
                  <td className="px-2 py-1">{v.patente}</td>
                  <td className="px-2 py-1">{v.fabricante}</td>
                  <td className="px-2 py-1">{v.modelo}</td>
                  <td className="px-2 py-1">{v.anio_fabricacion}</td>
                  <td className="px-2 py-1">{v.precio_info}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {error && <div className="mb-4 text-sm text-red-6">{error}</div>}

      {success && (
        <div className="mb-4 rounded bg-green-1 p-3 text-sm text-green-2 dark:bg-green-dark-1">
          {success}
        </div>
      )}

      <div className="flex justify-end gap-3">
        <Button
          variant="secondary"
          onClick={handleClear}
          disabled={loading || parsedVehicles.length === 0}
        >
          Cancelar
        </Button>
        <Button
          onClick={handleImport}
          disabled={loading || parsedVehicles.length === 0}
        >
          {loading ? "Importando..." : `Importar ${parsedVehicles.length} vehículos`}
        </Button>
      </div>
    </ShowcaseSection>
  );
}
