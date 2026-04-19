import { fetchApi } from "./base";

export type TipoNota = "informativa" | "gasto";

export interface Note {
  id: string;
  id_usuario: string;
  id_contacto?: string;
  id_vehiculo?: string;
  tipo_nota?: TipoNota;
  monto?: string;
  contenido: string;
  fecha_creacion: string;
  fecha_modificacion: string;
  oculta?: boolean;
}

export interface NoteCreate {
  contenido: string;
  tipo_nota?: TipoNota;
  id_contacto?: string;
  id_vehiculo?: string;
  monto?: string;
}

export interface NoteUpdate extends Partial<NoteCreate> {
  oculta?: boolean;
}

export const notesApi = {
  getNotes: async (): Promise<Note[]> => {
    const response = await fetchApi("/notes");
    return response.json();
  },

  getNote: async (id: string): Promise<Note> => {
    const response = await fetchApi(`/notes/${id}`);
    return response.json();
  },

  getNotesByVehicle: async (vehicleId: string): Promise<Note[]> => {
    const response = await fetchApi(`/notes?vehiculo=${vehicleId}`);
    return response.json();
  },

  getNotesByContact: async (contactId: string): Promise<Note[]> => {
    const response = await fetchApi(`/notes?contacto=${contactId}`);
    return response.json();
  },

  getGastos: async (): Promise<Note[]> => {
    const response = await fetchApi("/notes?tipo=gasto");
    return response.json();
  },

  createNote: async (data: NoteCreate): Promise<Note> => {
    const response = await fetchApi("/notes", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  updateNote: async (id: string, data: NoteUpdate): Promise<Note> => {
    const response = await fetchApi(`/notes/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  deleteNote: async (id: string): Promise<void> => {
    await fetchApi(`/notes/${id}`, { method: "DELETE" });
  },

  hideNote: async (id: string): Promise<Note> => {
    const response = await fetchApi(`/notes/${id}/hide`, {
      method: "POST",
    });
    return response.json();
  },
};