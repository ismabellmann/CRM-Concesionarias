const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export async function fetchApi(
  endpoint: string,
  options: RequestInit = {},
): Promise<Response> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("authToken") : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("authToken");
        localStorage.removeItem("currentUser");
        window.location.href = "/login";
      }
    }
    throw new Error(`API Error: ${response.statusText}`);
  }

  return response;
}

// ============ AUTH API ============

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    name: string;
    dealershipName?: string;
    dealershipLogo?: string;
  };
  token: string;
}

export interface UserUpdate {
  name?: string;
  email?: string;
  password?: string;
  dealershipName?: string;
  dealershipLogo?: string;
}

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await fetchApi("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    const data: AuthResponse = await response.json();
    localStorage.setItem("authToken", data.token);
    localStorage.setItem("currentUser", JSON.stringify(data.user));
    return data;
  },

  register: async (registerData: RegisterData): Promise<AuthResponse> => {
    const response = await fetchApi("/auth/register", {
      method: "POST",
      body: JSON.stringify(registerData),
    });
    const data: AuthResponse = await response.json();
    localStorage.setItem("authToken", data.token);
    localStorage.setItem("currentUser", JSON.stringify(data.user));
    return data;
  },

  logout: async (): Promise<void> => {
    try {
      await fetchApi("/auth/logout", { method: "POST" });
    } finally {
      localStorage.removeItem("authToken");
      localStorage.removeItem("currentUser");
    }
  },

  getCurrentUser: async (): Promise<AuthResponse["user"]> => {
    const response = await fetchApi("/auth/me");
    return response.json();
  },

  updateProfile: async (data: UserUpdate): Promise<AuthResponse["user"]> => {
    const response = await fetchApi("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });
    const updatedUser = await response.json();
    localStorage.setItem("currentUser", JSON.stringify(updatedUser));
    return updatedUser;
  },

  changePassword: async (
    currentPassword: string,
    newPassword: string,
  ): Promise<void> => {
    await fetchApi("/auth/password", {
      method: "PUT",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  uploadLogo: async (logo: string): Promise<AuthResponse["user"]> => {
    const response = await fetchApi("/auth/logo", {
      method: "POST",
      body: JSON.stringify({ logo }),
    });
    const updatedUser = await response.json();
    localStorage.setItem("currentUser", JSON.stringify(updatedUser));
    return updatedUser;
  },
};

// ============ VEHICLES API ============

export type CarEstado = "disponible" | "vendido" | "devuelto";
export type TipoCombustible = "nafta" | "diesel" | "gnc" | "electrico";

export interface Car {
  id_vehiculo: string;
  id_usuario: string;
  patente: string;
  fabricante: string;
  modelo: string;
  anio: number;
  color: string;
  kilometros: string;
  tipo_caja: "manual" | "automatico";
  tipo_combustible: TipoCombustible;
  precio_info: string;
  precio_cliente: string;
  precio_vidriera: string;
  id_contacto?: string;
  estado: CarEstado;
  disponible: 0 | 1 | 2;
  imagenes: string[];
  fecha_creacion: string;
  fecha_modificacion: string;
  fecha_recibido?: string;
}

export interface CarCreate {
  patente: string;
  fabricante: string;
  modelo: string;
  anio: number;
  color: string;
  kilometros: string;
  tipo_caja: "manual" | "automatico";
  tipo_combustible: TipoCombustible;
  precio_info: string;
  precio_cliente: string;
  precio_vidriera: string;
  fecha_recibido: string;
  imagenes?: string[];
}

export interface CarUpdate extends Partial<CarCreate> {
  estado?: CarEstado;
  disponible?: 0 | 1 | 2;
}

export interface SaleData {
  id_vehiculo: string;
  id_contacto: string;
  tipo_venta: TipoVenta;
  notas?: string;
  precio_final?: string;
}

export interface ReturnData {
  id_vehiculo: string;
  id_contacto?: string;
  notas?: string;
}

export const carsApi = {
  getCars: async (): Promise<Car[]> => {
    const response = await fetchApi("/cars");
    return response.json();
  },

  getCar: async (id: string): Promise<Car> => {
    const response = await fetchApi(`/cars/${id}`);
    return response.json();
  },

  getAvailableCars: async (): Promise<Car[]> => {
    const response = await fetchApi("/cars?estado=disponible");
    return response.json();
  },

  createCar: async (data: CarCreate): Promise<Car> => {
    const response = await fetchApi("/cars", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  updateCar: async (id: string, data: CarUpdate): Promise<Car> => {
    const response = await fetchApi(`/cars/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  deleteCar: async (id: string): Promise<void> => {
    await fetchApi(`/cars/${id}`, { method: "DELETE" });
  },

  sellCar: async (data: SaleData): Promise<void> => {
    await fetchApi("/cars/sell", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  returnCar: async (data: ReturnData): Promise<void> => {
    await fetchApi("/cars/return", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  uploadImage: async (id: string, imageUrl: string): Promise<Car> => {
    const response = await fetchApi(`/cars/${id}/image`, {
      method: "POST",
      body: JSON.stringify({ image: imageUrl }),
    });
    return response.json();
  },
};

// ============ CONTACTS API ============

export type IntencionContacto = "ninguna" | "vender" | "comprar" | "buscando";
export type TipoVenta = "directa" | "consignacion" | "calle" | "potencial";

export interface Contact {
  id: string;
  id_usuario: string;
  nombre_completo: string;
  email: string;
  telefono: string;
  cuil?: string;
  fecha_nacimiento?: string;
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
  fecha_nacimiento?: string;
  intencion?: IntencionContacto;
  tipo_venta?: TipoVenta;
  id_vehiculo_interes?: string;
}

export interface ContactUpdate extends Partial<ContactCreate> {}

export const contactsApi = {
  getContacts: async (): Promise<Contact[]> => {
    const response = await fetchApi("/contacts");
    return response.json();
  },

  getContact: async (id: string): Promise<Contact> => {
    const response = await fetchApi(`/contacts/${id}`);
    return response.json();
  },

  createContact: async (data: ContactCreate): Promise<Contact> => {
    const response = await fetchApi("/contacts", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  updateContact: async (id: string, data: ContactUpdate): Promise<Contact> => {
    const response = await fetchApi(`/contacts/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  deleteContact: async (id: string): Promise<void> => {
    await fetchApi(`/contacts/${id}`, { method: "DELETE" });
  },
};

// ============ NOTES API ============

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

export default fetchApi;
