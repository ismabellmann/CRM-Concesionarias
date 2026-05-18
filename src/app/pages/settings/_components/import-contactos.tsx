"use client";

import { useState } from "react";
import { UploadIcon } from "@/assets/icons";
import { ShowcaseSection } from "@/components/Layouts/showcase-section";
import { Button } from "@/components/ui/button";
import { contactsApi } from "@/services/api/contacts";
import * as XLSX from "xlsx";

interface ContactRow {
  nombre_completo: string;
  email: string;
  telefono: string;
  cuil?: string;
  fecha_nac?: string;
  intencion: string;
  tipo_venta?: string;
}

function rowToContact(row: Record<string, string>): ContactRow {
  return {
    nombre_completo: row.nombre_completo || "",
    email: row.email || "",
    telefono: row.telefono || "",
    cuil: row.cuil || "",
    fecha_nac: row.fecha_nac || "",
    intencion: row.intencion || "ninguna",
    tipo_venta: row.tipo_venta || "",
  };
}

function parseCSV(csvText: string): ContactRow[] {
  const lines = csvText.trim().split("\n");
  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map((h) => h.trim());
  const rows: ContactRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",").map((v) => v.trim());
    if (values.length !== headers.length) continue;

    const row: Record<string, string> = {};
    headers.forEach((header, index) => {
      row[header] = values[index];
    });

    rows.push(rowToContact(row));
  }

  return rows;
}

function parseXLSX(data: ArrayBuffer): ContactRow[] {
  const wb = XLSX.read(data, { type: "array" });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json<Record<string, string>>(sheet);
  return json.map(rowToContact);
}

export function ImportContactosForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [parsedContacts, setParsedContacts] = useState<ContactRow[]>([]);
  const [fileName, setFileName] = useState("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setError("");
    setSuccess("");

    try {
      const isXLSX = file.name.endsWith(".xlsx");
      let contacts: ContactRow[];

      if (isXLSX) {
        const buf = await file.arrayBuffer();
        contacts = parseXLSX(buf);
      } else {
        const text = await file.text();
        contacts = parseCSV(text);
      }

      if (contacts.length === 0) {
        setError("No se encontraron contactos en el archivo");
        return;
      }
      setParsedContacts(contacts);
    } catch (err) {
      setError("Error al leer el archivo");
      console.error(err);
    }
  };

  const handleImport = async () => {
    if (parsedContacts.length === 0) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const result = await contactsApi.registroMultiplesContactos(parsedContacts);
      setSuccess(
        `Se importaron ${result.inserted.length} contactos. ${
          result.errors.length > 0
            ? `${result.errors.length} errores encontrados.`
            : ""
        }`
      );
      setParsedContacts([]);
      setFileName("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error al importar contactos");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setParsedContacts([]);
    setFileName("");
    setError("");
    setSuccess("");
  };

  return (
    <ShowcaseSection title="Importar Contactos" className="!p-7">
      <div className="mb-4">
        <p className="mb-2 text-sm text-gray-5 dark:text-gray-4">
          Descarga la plantilla para importar múltiples contactos. Cada
          fila representa un contacto. La intención por defecto será "Sin intención Específica".
        </p>
        <div className="flex gap-3">
          <a
            href="/plantilla_contactos.xlsx"
            download
            className="text-sm text-primary hover:underline"
          >
            Descargar plantilla XLSX
          </a>
          <a
            href="/plantilla_contactos.csv"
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
          id="csvFileContactos"
          accept=".csv,.xlsx"
          onChange={handleFileChange}
          hidden
        />

        <label
          htmlFor="csvFileContactos"
          className="flex cursor-pointer flex-col items-center justify-center p-4 sm:py-7.5"
        >
          <div className="flex size-13.5 items-center justify-center rounded-full border border-stroke bg-white dark:border-dark-3 dark:bg-gray-dark">
            <UploadIcon />
          </div>

          <p className="mt-2.5 text-body-sm font-medium">
            <span className="text-primary">Click to upload</span> or drag and drop
          </p>

          <p className="mt-1 text-body-xs">CSV o XLSX (max, 5MB)</p>
        </label>
      </div>

      {fileName && (
        <div className="mb-4 rounded-lg bg-gray-2 p-3 dark:bg-dark-2">
          <p className="text-sm font-medium">
            Archivo: <span className="text-primary">{fileName}</span>
          </p>
          <p className="text-sm text-gray-5 dark:text-gray-4">
            Contactos detectados: {parsedContacts.length}
          </p>
        </div>
      )}

      {parsedContacts.length > 0 && (
        <div className="mb-4 max-h-60 overflow-auto rounded-lg border border-gray-3 dark:border-dark-3">
          <table className="w-full text-sm">
            <thead className="bg-gray-2 dark:bg-dark-2">
              <tr>
                <th className="px-2 py-1 text-left">Nombre</th>
                <th className="px-2 py-1 text-left">Email</th>
                <th className="px-2 py-1 text-left">Teléfono</th>
                <th className="px-2 py-1 text-left">Intención</th>
              </tr>
            </thead>
            <tbody>
              {parsedContacts.map((c, i) => (
                <tr key={i} className="border-t border-gray-3 dark:border-dark-3">
                  <td className="px-2 py-1">{c.nombre_completo}</td>
                  <td className="px-2 py-1">{c.email}</td>
                  <td className="px-2 py-1">{c.telefono}</td>
                  <td className="px-2 py-1">{c.intencion}</td>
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
          disabled={loading || parsedContacts.length === 0}
        >
          Cancelar
        </Button>
        <Button
          onClick={handleImport}
          disabled={loading || parsedContacts.length === 0}
        >
          {loading ? "Importando..." : `Importar ${parsedContacts.length} contactos`}
        </Button>
      </div>
    </ShowcaseSection>
  );
}
