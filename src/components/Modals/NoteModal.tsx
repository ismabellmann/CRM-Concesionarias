"use client";

import { useState, useEffect } from "react";
import {
  saveNote,
  getContacts,
  getCars,
  getCurrentUser,
  updateNote,
  updateSubNote,
  generateUUID,
} from "@/utils/storage";
import { Contact, Car, Note } from "@/types";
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
  const [contenidoPrincipal, setContenidoPrincipal] = useState("");
  const [contenidoAdicional, setContenidoAdicional] = useState("");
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
        setContenidoPrincipal(note.contenido_nota || note.contenido || "");
        setContenidoAdicional("");
        setIdContacto(note.id_contacto || "");
        setIdVehiculo(note.id_vehiculo || "");
      } else {
        setIdContacto(preselectedContactId || "");
        setIdVehiculo(preselectedCarId || "");
        setContenidoPrincipal("");
        setContenidoAdicional("");
      }
    }
  }, [isOpen, note, preselectedCarId, preselectedContactId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;

    try {
      if (note) {
        const noteId = note.id_nota || note.id;

        await notesApi.updateNote({
          id_nota: noteId,
          contenido_nota: contenidoPrincipal,
        });
        updateNote(noteId, { contenido: contenidoPrincipal });

        if (contenidoAdicional.trim()) {
          await notesApi.addNotaAgregada({
            id_nota: noteId,
            contenido_nota: contenidoAdicional,
          });
          const existingSubs = note.notas_agregadas || [];
          const updatedSubs = [
            ...existingSubs,
            {
              id_notas: noteId,
              id_agregados: generateUUID(),
              id_usuarios: user.id,
              contenido_nota: contenidoAdicional,
              fecha_creacion: new Date().toISOString(),
              fecha_modificacion: null,
            },
          ];
          updateNote(noteId, { notas_agregadas: updatedSubs });
        }
      } else {
        await notesApi.createNote({
          contenido_nota: contenidoPrincipal,
          id_contacto: idContacto || undefined,
          id_vehiculo: idVehiculo || undefined,
        });

        saveNote({
          id_usuario: user.id,
          contenido: contenidoPrincipal,
          id_contacto: idContacto || undefined,
          id_vehiculo: idVehiculo || undefined,
        });
      }
    } catch (error) {
      console.error("Error saving note:", error);
    }

    onClose();
    setContenidoPrincipal("");
    setContenidoAdicional("");
    setIdContacto("");
    setIdVehiculo("");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl dark:bg-gray-dark">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {note ? "Editar Nota" : "Agregar Nota"}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-dark-3"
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
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              {note ? "Contenido de la nota" : "Descripción"}
            </label>
            <textarea
              value={contenidoPrincipal}
              onChange={(e) => setContenidoPrincipal(e.target.value)}
              required
              rows={5}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-dark-2 dark:text-white"
              placeholder="Escribe tu nota aquí..."
            />
          </div>

          {note && (
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-500 dark:text-gray-400">
                Agregar apéndice (opcional)
              </label>
              <textarea
                value={contenidoAdicional}
                onChange={(e) => setContenidoAdicional(e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-purple-500 dark:border-gray-600 dark:bg-dark-2 dark:text-white"
                placeholder="Escribe contenido adicional para agregar como apéndice..."
              />
            </div>
          )}

          {!note && (
            <>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Vehículo (opcional)
                </label>
                <select
                  value={idVehiculo}
                  onChange={(e) => setIdVehiculo(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-dark-2 dark:text-white"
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
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Contacto (opcional)
                </label>
                <select
                  value={idContacto}
                  onChange={(e) => setIdContacto(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-dark-2 dark:text-white"
                >
                  <option value="">Sin contacto</option>
                  {contacts.map((c) => (
                    <option key={c.id_contacto || c.id} value={c.id_contacto || c.id}>
                      {c.nombre_completo}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-dark-3"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-purple-600 px-4 py-2 font-medium text-white hover:bg-purple-700"
            >
              {note ? "Guardar cambios" : "Agregar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
