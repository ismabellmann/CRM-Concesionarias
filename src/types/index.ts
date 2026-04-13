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
  fecha_creacion: string;
  fecha_modificacion: string;
}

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
}

export interface User {
  id: string;
  email: string;
  name: string;
}