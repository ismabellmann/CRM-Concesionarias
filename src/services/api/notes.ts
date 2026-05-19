import { fetchApi } from "./base";
import type { Note, NotaAgregada, NoteCreate, NoteUpdate, NotaAgregadaUpdate } from "@/types";

export const notesApi = {
  getNotes: async (): Promise<Note[]> => {
    const response = await fetchApi("/notes/getTodasNotas");
    return response.json();
  },

  getNote: async (id: string): Promise<Note> => {
    const response = await fetchApi(`/notes/getNota?id=${id}`);
    return response.json();
  },

  getNotesByVehicle: async (vehicleId: string): Promise<Note[]> => {
    const response = await fetchApi(`/notes/getNotasByVehiculo?id_vehiculo=${vehicleId}`);
    return response.json();
  },

  getNotesByContact: async (contactId: string): Promise<Note[]> => {
    const response = await fetchApi(`/notes/getNotasByContacto?id_contacto=${contactId}`);
    return response.json();
  },

  createNote: async (data: NoteCreate): Promise<Note> => {
    const response = await fetchApi("/notes/registroNota", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  updateNote: async (data: NoteUpdate): Promise<Note> => {
    const response = await fetchApi("/notes/updateNota", {
      method: "PUT",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  deleteNote: async (id: string): Promise<void> => {
    await fetchApi(`/notes/deleteNota?id=${id}`, { method: "DELETE" });
  },

  getNotasAgregadas: async (notaId: string): Promise<NotaAgregada[]> => {
    const response = await fetchApi(`/notes/getNotasAgregadas?id_nota=${notaId}`);
    return response.json();
  },

  updateNotasAgregadas: async (data: NotaAgregadaUpdate): Promise<any> => {
    const response = await fetchApi("/notes/updateNotasAgregadas", {
      method: "PUT",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  addNotaAgregada: async (data: NoteUpdate): Promise<any> => {
    const response = await fetchApi("/notes/addNotaAgregada", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  getMovNotas: async (id: string): Promise<any[]> => {
    const response = await fetchApi(`/notes/getMovNotas?id_notas=${id}`);
    return response.json();
  },
};
