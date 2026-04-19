"use client";

import { useState, useEffect } from "react";
import {
  saveNote,
  getContacts,
  getCars,
  getCurrentUser,
  updateNote,
} from "@/utils/storage";
import { Contact, Car, Note, TipoNota } from "@/types";
import { notesApi } from "@/services/api/notes";

interface NoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  note?: Note | null;
  preselectedCarId?: string;
  preselectedContactId?: string;
}

export function NoteModal({
  isOpen,
  onClose,
  note,
  preselectedCarId,
  preselectedContactId,
}: NoteModalProps) {
  const [contenido, setContenido] = useState("");
  const [tipoNota, setTipoNota] = useState<TipoNota>("informativa");
  const [monto, setMonto] = useState("");
  const [idContacto, setIdContacto] = useState("");
  const [idVehiculo, setIdVehiculo] = useState("");
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [cars, setCars] = useState<Car[]>([]);

  useEffect(() => {
    if (isOpen) {
      const allContacts = getContacts();
      const allCars = getCars();
      setContacts(allContacts);
      setCars(allCars);

      if (note) {
        setContenido(note.contenido);
        setTipoNota(note.tipo_nota || "informativa");
        setMonto(note.monto || "");
        setIdContacto(note.id_contacto || "");
        setIdVehiculo(note.id_vehiculo || "");
      } else {
        setIdContacto(preselectedContactId || "");
        setIdVehiculo(preselectedCarId || "");
        setContenido("");
        setTipoNota("informativa");
        setMonto("");
      }
    }
  }, [isOpen, note, preselectedCarId, preselectedContactId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;

    const noteData = {
      contenido,
      tipo_nota: tipoNota,
      monto: tipoNota === "gasto" ? monto : undefined,
      id_contacto: idContacto || undefined,
      id_vehiculo: idVehiculo || undefined,
    };

    try {
      if (note) {
        await notesApi.updateNote(note.id, noteData);
      } else {
        await notesApi.createNote(noteData);
      }

      saveNote({
        id_usuario: user.id,
        ...noteData,
      });
    } catch (error) {
      console.error("Error saving note:", error);
    }

    onClose();
    setContenido("");
    setTipoNota("informativa");
    setMonto("");
    setIdContacto("");
    setIdVehiculo("");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            {note ? "Editar Nota" : "Agregar Nota"}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <svg
              className="size-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Tipo de nota
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTipoNota("informativa")}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                  tipoNota === "informativa"
                    ? "border-purple-500 bg-purple-50 text-purple-700"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                📝 Nota informativa
              </button>
              <button
                type="button"
                onClick={() => setTipoNota("gasto")}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                  tipoNota === "gasto"
                    ? "border-red-500 bg-red-50 text-red-700"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                💰 Gasto del vehículo
              </button>
            </div>
          </div>

          {tipoNota === "gasto" && (
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Monto
              </label>
              <input
                type="text"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                placeholder="$0.00"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-red-500"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Descripción
            </label>
            <textarea
              value={contenido}
              onChange={(e) => setContenido(e.target.value)}
              required
              rows={tipoNota === "gasto" ? 3 : 5}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
              placeholder={
                tipoNota === "gasto"
                  ? "Descripción del gasto (ej: Lavado, pulido, cambio de aceite...)"
                  : "Escribe tu nota aquí..."
              }
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Vehículo {tipoNota === "gasto" && "*"}
            </label>
            <select
              value={idVehiculo}
              onChange={(e) => setIdVehiculo(e.target.value)}
              required={tipoNota === "gasto"}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            >
              <option value="">Sin vehículo</option>
              {cars.map((c) => (
                <option key={c.id_vehiculo} value={c.id_vehiculo}>
                  {c.fabricante} {c.modelo} ({c.anio})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Contacto (opcional)
            </label>
            <select
              value={idContacto}
              onChange={(e) => setIdContacto(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            >
              <option value="">Sin contacto</option>
              {contacts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre_completo}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`rounded-lg px-4 py-2 font-medium text-white ${
                tipoNota === "gasto"
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-purple-600 hover:bg-purple-700"
              }`}
            >
              {note ? "Guardar" : "Agregar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
