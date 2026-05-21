export interface Car {
  id_vehiculo: string;
  id_usuario: string;
  patente: string;
  fabricante: string;
  modelo: string;
  anio?: number;
  anio_fabricacion?: string;
  color: string;
  kilometros: string;
  tipo_caja: "manual" | "automatico" | "1" | "0";
  tipo_combustible: string;
  precio_info: string;
  precio_cliente: string;
  precio_vidriera: string;
  tipos_precios?: 0 | 1;
  id_contacto?: string;
  estado?: CarEstado;
  activo?: "S" | "V" | "D";
  disponible?: 0 | 1 | 2;
  imagenes: string | string[];
  fecha_creacion?: string;
  fecha_ingreso?: string;
  fecha_modificacion?: string;
  fecha_recibido?: string;
}

export type CarEstado = "disponible" | "vendido" | "devuelto";

export type TipoCombustible = "nafta" | "diesel" | "gnc" | "electrico";

export type EstadoContacto = 0 | 1 | 2;

export const ESTADO_CONTACTO_LABELS: Record<EstadoContacto, string> = {
  0: "Pasivo",
  1: "En Proceso",
  2: "Cerrado",
};

export const ESTADO_CONTACTO_COLORS: Record<EstadoContacto, string> = {
  0: "bg-gray-100 text-gray-600",
  1: "bg-amber-100 text-amber-700",
  2: "bg-green-100 text-green-700",
};

export interface Contact {
  id: string;
  id_contacto?: string;
  id_usuario: string;
  nombre_completo: string;
  email: string;
  telefono: string;
  cuil?: string;
  fecha_nacimiento?: string;
  fecha_nac?: string;
  estado_contacto?: EstadoContacto;
  intencion?: IntencionContacto;
  tipo_venta?: TipoVenta;
  id_vehiculo_interes?: string;
  fecha_creacion?: string;
  fecha_modificacion?: string;
}

export type IntencionContacto = "ninguna" | "vender" | "comprar" | "buscando";

export type TipoVenta = "directa" | "consignacion" | "calle" | "potencial";

export const TIPO_VENTA_OPCIONES = {
  directa: {
    label: "Venta Directa",
    descripcion:
      "Vehículo completamente vendido y parte del inventario de la concesionaria",
  },
  consignacion: {
    label: "Consignación",
    descripcion: "Vehículo de terceros con exposición dentro del salón",
  },
  calle: {
    label: "En Calle",
    descripcion:
      "Vehículo de terceros dispuesto a venta y con gestión, pero fuera del salón en manos del propietario",
  },
  potencial: {
    label: "Potencial",
    descripcion:
      "El vehículo no está en consignación, se mantiene en manos del propietario pero está disponible para negociar la venta",
  },
} as const;

export type TipoNota = "informativa" | "gasto";

export interface Note {
  id: string;
  id_nota?: string;
  id_usuario: string;
  id_contacto?: string;
  id_vehiculo?: string;
  tipo_nota?: "gasto" | "informativa";
  monto?: string;
  contenido: string;
  contenido_nota?: string;
  fecha_creacion: string;
  fecha_modificacion: string;
  oculta?: boolean;
  notas_agregadas?: NotaAgregada[];
}

export interface NotaAgregada {
  id_notas: string;
  id_agregados: string;
  id_usuarios: string;
  contenido_nota: string;
  fecha_creacion: string;
  fecha_modificacion: string | null;
}

export interface NoteCreate {
  contenido_nota: string;
  id_contacto?: string;
  id_vehiculo?: string;
}

export interface NoteUpdate {
  id_nota: string;
  contenido_nota: string;
}

export interface NotaAgregadaUpdate {
  id_agregados: string;
  contenido_nota: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  nombre_completo?: string;
  telefono?: string;
  nombre_concesionaria?: string;
  password?: string;
  dealershipName?: string;
  dealershipLogo?: string;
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

export interface MovVehiculo {
  id_mov: string;
  id_vehiculo: string;
  id_usuario: string;
  tipo_mov: string;
  contenido_anterior: string | null;
  contenido_nuevo: string | null;
  fecha_creacion: string;
  usuario_nombre?: string;
}

export interface MovNota {
  id_mov: string;
  id_nota?: string;
  id_notas?: string;
  id_agregados?: string;
  id_usuario: string;
  tipo_mov: string;
  contenido_anterior: string | null;
  contenido_nuevo: string | null;
  fecha_creacion: string;
  usuario_nombre?: string;
}

export interface PostgreSQLSchema {
  vehicles: string;
  contacts: string;
  notes: string;
  transactions: string;
}
