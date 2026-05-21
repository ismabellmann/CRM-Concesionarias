import { fetchApi } from "./base";

function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("devApiUrl");
    if (stored) return stored;
  }
  if (process.env.NODE_ENV === "development") {
    return process.env.NEXT_PUBLIC_TESTING_API_URL || "http://localhost:3400/api";
  }
  return process.env.NEXT_PUBLIC_API_URL || "http://localhost:3400/api";
}

export interface LoginCredentials {
  email: string;
  clave: string;
}

export interface RegisterData {
  email: string;
  clave: string;
  nombre_completo: string;
  telefono?: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    name: string;
    nombre_completo?: string;
    telefono?: string;
    nombre_concesionaria?: string;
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
    const token =
      typeof window !== "undefined" ? localStorage.getItem("authToken") : null;
    const response = await fetch(`${getApiBaseUrl()}/auth/logUser`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(credentials),
    });
    const contentType = response.headers.get("content-type");
    if (!response.ok) {
      if (contentType?.includes("application/json")) {
        const data = await response.json();
        throw new Error(data.message || "Error al iniciar sesión");
      }
      throw new Error(`Error del servidor: ${response.status} ${response.statusText}`);
    }
    if (!contentType?.includes("application/json")) {
      throw new Error("La respuesta del servidor no es JSON válido");
    }
    const data = await response.json();
    const userToken = data.token || data.user?.token;
    const userData = data.user || data;
    localStorage.setItem("authToken", userToken);
    localStorage.setItem("currentUser", JSON.stringify(userData));
    return { user: userData, token: userToken };
  },

  register: async (registerData: RegisterData): Promise<AuthResponse> => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("authToken") : null;
    const response = await fetch(`${getApiBaseUrl()}/auth/createUser`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(registerData),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Error al registrar");
    }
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
    const response = await fetchApi("/auth/user");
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

  updateUser: async (data: {
    nombre_completo: string;
    telefono: string;
    nombre_concesionaria: string;
  }): Promise<AuthResponse["user"]> => {
    const response = await fetchApi("/auth/updateUser", {
      method: "PUT",
      body: JSON.stringify(data),
    });
    const updatedUser = await response.json();
    return updatedUser;
  },

  changePassword: async (
    claveActual: string,
    claveNueva: string,
  ): Promise<void> => {
    await fetchApi("/auth/cambioPass", {
      method: "PUT",
      body: JSON.stringify({ clave_actual: claveActual, clave_nueva: claveNueva }),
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