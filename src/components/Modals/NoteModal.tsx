"use client";

import { useState, useEffect } from "react";
import { saveNote, getContacts, getCars, getCurrentUser, updateNote, getNotes } from "@/utils/storage";
import { Contact, Car, Note } from "@/types";

interface NoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  note?: Note | null;
  preselectedCarId?: string;
  preselectedContactId?: string;
}

export function NoteModal({ isOpen, onClose, note, preselectedCarId, preselectedContactId }: NoteModalProps) {
  const [contenido, setContenido] = useState("");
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
        setIdContacto(note.id_contacto || "");
        setIdVehiculo(note.id_vehiculo || "");
      } else {
        setIdContacto(preselectedContactId || "");
        setIdVehiculo(preselectedCarId || "");
        setContenido("");
      }
    }
  }, [isOpen, note, preselectedCarId, preselectedContactId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;

    if (note) {
      updateNote(note.id, {
        contenido,
        id_contacto: idContacto || undefined,
        id_vehiculo: idVehiculo || undefined,
      });
    } else {
      saveNote({
        id_usuario: user.id,
        contenido,
        id_contacto: idContacto || undefined,
        id_vehiculo: idVehiculo || undefined,
      });
    }

    onClose();
    setContenido("");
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
            <svg className="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Contenido</label>
            <textarea
              value={contenido}
              onChange={(e) => setContenido(e.target.value)}
              required
              rows={5}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
              placeholder="Escribe tu nota aquí..."
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Vehículo (opcional)</label>
            <select
              value={idVehiculo}
              onChange={(e) => setIdVehiculo(e.target.value)}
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
            <label className="mb-1 block text-sm font-medium text-gray-700">Contacto (opcional)</label>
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
              className="rounded-lg bg-purple-600 px-4 py-2 font-medium text-white hover:bg-purple-700"
            >
              {note ? "Guardar" : "Agregar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}