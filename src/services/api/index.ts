export { fetchApi } from "./base";

export { authApi } from "./auth";
export type {
  LoginCredentials,
  RegisterData,
  AuthResponse,
  UserUpdate,
} from "./auth";

export { carsApi } from "./vehicles";
export type {
  Car,
  CarCreate,
  CarUpdate,
  SaleData,
  ReturnData,
  CarEstado,
  TipoCombustible,
  TipoVenta,
} from "./vehicles";

export { contactsApi } from "./contacts";
export type {
  Contact,
  ContactCreate,
  ContactUpdate,
  IntencionContacto,
} from "./contacts";

export { notesApi } from "./notes";
export type {
  Note,
  NoteCreate,
  NoteUpdate,
  TipoNota,
  NotaAgregada,
} from "@/types";