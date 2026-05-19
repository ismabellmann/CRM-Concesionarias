import { fetchApi } from "./base";

export type IntencionContacto = "ninguna" | "vender" | "comprar" | "buscando";
export type TipoVenta = "directa" | "consignacion" | "calle" | "potencial";
export type EstadoContacto = 0 | 1 | 2;

export interface Contact {
  id_contacto?: string;
  id: string;
  id_usuario: string;
  nombre_completo: string;
  email: string;
  telefono: string;
  cuil?: string;
  fecha_nac?: string;
  fecha_nacimiento?: string;
  estado_contacto?: EstadoContacto;
  intencion?: IntencionContacto;
  tipo_venta?: TipoVenta;
  id_vehiculo_interes?: string;
  fecha_creacion: string;
  fecha_modificacion: string;
}

export interface ContactCreate {
  nombre_completo: string;
  email: string;
  telefono: string;
  cuil?: string;
  fecha_nac?: string;
  fecha_nacimiento?: string;
  estado_contacto?: EstadoContacto;
  intencion?: IntencionContacto;
  tipo_venta?: TipoVenta;
  id_vehiculo_interes?: string;
}

export interface ContactUpdate extends Partial<ContactCreate> {}

export const contactsApi = {
  getContacts: async (): Promise<Contact[]> => {
    const response = await fetchApi("/ct/getTodosContactos");
    return response.json();
  },

  getContact: async (id: string): Promise<Contact> => {
    const response = await fetchApi(`/ct/getContacto?id_contacto=${id}`);
    return response.json();
  },

  createContact: async (data: ContactCreate): Promise<Contact> => {
    const response = await fetchApi("/ct/registroContacto", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  updateContact: async (id: string, data: ContactCreate): Promise<Contact> => {
    const response = await fetchApi("/ct/updateContacto", {
      method: "PUT",
      body: JSON.stringify({ ...data, id_contacto: id }),
    });
    return response.json();
  },

  updateEstadoContacto: async (
    id_contacto: string,
    estado_contacto: EstadoContacto,
  ): Promise<void> => {
    await fetchApi("/ct/updateEstadoContacto", {
      method: "PUT",
      body: JSON.stringify({ id_contacto, estado_contacto }),
    });
  },

  deleteContact: async (id: string): Promise<void> => {
    await fetchApi(`/ct/deleteContacto?id_contacto=${id}`, {
      method: "DELETE",
    });
  },

  registroMultiplesContactos: async (contactos: any) => {
    const response = await fetchApi("/ct/registroMasivoContactos", {
      method: "POST",
      body: JSON.stringify({ contactos }),
    });
    return response.json();
  },
};