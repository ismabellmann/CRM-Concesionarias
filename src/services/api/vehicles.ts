import { fetchApi } from "./base";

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
  imagenes: string | string[];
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
  moneda?: 0 | 1;
  fecha_recibido: string;
  imagenes?: string | null;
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

export type TipoVenta = "directa" | "consignacion" | "calle" | "potencial";

export const carsApi = {
  getCars: async (): Promise<Car[]> => {
    const response = await fetchApi("/inv/getTodosAutos");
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

  eliminarVehiculo: async (id: string): Promise<any> => {
    const response = await fetchApi(`/inv/eliminarVehiculo?id_vehiculo=${id}`, {
      method: "PUT",
    });
    return response.json();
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

  registroVehiculo: async (data: {
    id_contacto?: string;
    fabricante: string;
    modelo: string;
    color: string;
    tipo_caja: string;
    precio_info: string;
    precio_vidriera: string;
    precio_cliente: string;
    patente: string;
    tipo_combustible: string;
    tipo_consecion: string;
    kilometros: string;
    anio_fabricacion: number;
    tipos_precios?: 0 | 1;
  }): Promise<Car> => {
    const response = await fetchApi("/inv/registroVehiculo", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  getAuto: async (id: string): Promise<Car> => {
    const response = await fetchApi(`/inv/getAuto?id=${id}`);
    return response.json();
  },

  actualizoVehiculo: async (data: {
    id_vehiculo: string;
    id_contacto?: string;
    fabricante: string;
    modelo: string;
    color: string;
    tipo_caja: string;
    precio_info: string;
    precio_vidriera: string;
    precio_cliente: string;
    patente: string;
    tipo_combustible: string;
    tipo_consecion: string;
    kilometros: string;
    anio_fabricacion?: number;
    fecha_recibido?: string;
    tipos_precios?: 0 | 1;
  }): Promise<Car> => {
    const response = await fetchApi("/inv/actualizoVehiculo", {
      method: "PUT",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  getTodosAutos: async (): Promise<Car[]> => {
    const response = await fetchApi("/inv/getTodosAutos");
    return response.json();
  },

  registroMultiplesVehiculos: async (vehiculos: any) => {
    const response = await fetchApi("/inv/regisroMasivoAutos", {
      method: "POST",
      body: JSON.stringify({ vehiculos }),
    });
    return response.json();
  },

  getMovVehiculo: async (id: string): Promise<any[]> => {
    const response = await fetchApi(`/inv/getMovVehiculo?id_vehiculo=${id}`);
    return response.json();
  },
};