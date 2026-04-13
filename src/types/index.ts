export interface Car {
  id_vehiculo: string;
  id_usuario: string;
  fabricante: string;
  modelo: string;
  anio: number;
  color: string;
  kilometros: string;
  tipo_caja: "manual" | "automatico";
  precio_revista: string;
  precio_vidriera: string;
  id_contacto?: string;
  estado: CarEstado;
  disponible: 0 | 1 | 2;
  imagenes: string[];
  fecha_creacion: string;
  fecha_modificacion: string;
}

export type CarEstado = "disponible" | "vendido" | "devuelto";

export interface Contact {
  id: string;
  id_usuario: string;
  nombre_completo: string;
  email: string;
  telefono: string;
  fecha_creacion: string;
  fecha_modificacion: string;
}

export interface Note {
  id: string;
  id_usuario: string;
  id_contacto?: string;
  id_vehiculo?: string;
  contenido: string;
  fecha_creacion: string;
  fecha_modificacion: string;
  oculta?: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Transaccion {
  id: string;
  id_vehiculo: string;
  id_usuario: string;
  id_contacto?: string;
  tipo: TipoTransaccion;
  notas?: string;
  fecha_creacion: string;
}

export type TipoTransaccion = "venta" | "devolucion";

export interface PostgreSQLSchema {
  vehicles: string;
  contacts: string;
  notes: string;
  transactions: string;
}
