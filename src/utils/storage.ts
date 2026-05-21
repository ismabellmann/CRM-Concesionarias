import {
  Car,
  Contact,
  Note,
  User,
  Transaccion,
  TipoTransaccion,
} from "@/types";
import { saveGasto } from "./gastos";

const STORAGE_KEYS = {
  USER: "currentUser",
  CARS: "cars",
  CONTACTS: "contacts",
  NOTES: "notes",
  TRANSACCIONES: "transacciones",
};

export function generateUUID(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null;
  const user = localStorage.getItem(STORAGE_KEYS.USER);
  return user ? JSON.parse(user) : null;
}

export function setCurrentUser(user: User): void {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
}

export function clearCurrentUser(): void {
  localStorage.removeItem(STORAGE_KEYS.USER);
}

export function getCars(): Car[] {
  if (typeof window === "undefined") return [];
  const cars = localStorage.getItem(STORAGE_KEYS.CARS);
  return cars ? JSON.parse(cars) : [];
}

export function getAvailableCars(): Car[] {
  return getCars().filter((c) => c.estado === "disponible");
}

export function getSoldCars(): Car[] {
  return getCars().filter((c) => c.estado === "vendido");
}

export function getReturnedCars(): Car[] {
  return getCars().filter((c) => c.estado === "devuelto");
}

export function saveCar(
  car: Omit<
    Car,
    | "id_vehiculo"
    | "fecha_creacion"
    | "fecha_modificacion"
    | "estado"
    | "disponible"
  >,
): Car {
  const cars = getCars();
  const now = new Date().toISOString();
  const newCar: Car = {
    ...car,
    id_vehiculo: generateUUID(),
    estado: "disponible",
    activo: "S",
    disponible: 0,
    imagenes: [],
    fecha_creacion: now,
    fecha_modificacion: now,
  };
  cars.push(newCar);
  localStorage.setItem(STORAGE_KEYS.CARS, JSON.stringify(cars));
  return newCar;
}

export function updateCar(
  id_vehiculo: string,
  updates: Partial<Car>,
): Car | null {
  const cars = getCars();
  const index = cars.findIndex((c) => c.id_vehiculo === id_vehiculo);
  if (index === -1) return null;

  cars[index] = {
    ...cars[index],
    ...updates,
    fecha_modificacion: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEYS.CARS, JSON.stringify(cars));
  return cars[index];
}

export function deleteCar(id_vehiculo: string): boolean {
  const cars = getCars();
  const filtered = cars.filter((c) => c.id_vehiculo !== id_vehiculo);
  if (filtered.length === cars.length) return false;
  localStorage.setItem(STORAGE_KEYS.CARS, JSON.stringify(filtered));
  return true;
}

export function getContacts(): Contact[] {
  if (typeof window === "undefined") return [];
  const contacts = localStorage.getItem(STORAGE_KEYS.CONTACTS);
  return contacts ? JSON.parse(contacts) : [];
}

export function saveContact(
  contact: Omit<Contact, "id" | "fecha_creacion" | "fecha_modificacion">,
): Contact {
  const contacts = getContacts();
  const now = new Date().toISOString();
  const newContact: Contact = {
    ...contact,
    id: generateUUID(),
    fecha_creacion: now,
    fecha_modificacion: now,
  };
  contacts.push(newContact);
  localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
  return newContact;
}

export function updateContact(
  id: string,
  updates: Partial<Contact>,
): Contact | null {
  const contacts = getContacts();
  const index = contacts.findIndex((c) => c.id === id);
  if (index === -1) return null;

  contacts[index] = {
    ...contacts[index],
    ...updates,
    fecha_modificacion: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
  return contacts[index];
}

export function updateContactEstado(
  id: string,
  estado_contacto: number | string,
): Contact | null {
  return updateContact(id, { estado_contacto: Number(estado_contacto) as any });
}

export function deleteContact(id: string): boolean {
  const contacts = getContacts();
  const filtered = contacts.filter((c) => c.id !== id);
  if (filtered.length === contacts.length) return false;
  localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(filtered));
  return true;
}

export function getNotes(): Note[] {
  if (typeof window === "undefined") return [];
  const notes = localStorage.getItem(STORAGE_KEYS.NOTES);
  return notes ? JSON.parse(notes) : [];
}

export function getVisibleNotes(): Note[] {
  return getNotes().filter((n) => !n.oculta);
}

export function saveNote(
  note: Omit<Note, "id" | "fecha_creacion" | "fecha_modificacion" | "oculta">,
): Note {
  const notes = getNotes();
  const now = new Date().toISOString();
  const newNote: Note = {
    ...note,
    id: generateUUID(),
    fecha_creacion: now,
    fecha_modificacion: now,
  };
  notes.push(newNote);
  localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));

  if (note.tipo_nota === "gasto" && note.id_vehiculo && note.monto) {
    saveGasto({
      id_vehiculo: note.id_vehiculo,
      id_usuario: note.id_usuario,
      monto: note.monto,
      descripcion: note.contenido,
    });
  }

  return newNote;
}

export function updateNote(id: string, updates: Partial<Note>): Note | null {
  const notes = getNotes();
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) return null;

  notes[index] = {
    ...notes[index],
    ...updates,
    fecha_modificacion: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
  return notes[index];
}

export function deleteNote(id: string): boolean {
  const notes = getNotes();
  const filtered = notes.filter((n) => n.id !== id);
  if (filtered.length === notes.length) return false;
  localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(filtered));
  return true;
}

export function getTransacciones(): Transaccion[] {
  if (typeof window === "undefined") return [];
  const transacciones = localStorage.getItem(STORAGE_KEYS.TRANSACCIONES);
  return transacciones ? JSON.parse(transacciones) : [];
}

export function saveTransaccion(
  transaccion: Omit<Transaccion, "id" | "fecha_creacion">,
): Transaccion {
  const transacciones = getTransacciones();
  const now = new Date().toISOString();
  const newTransaccion: Transaccion = {
    ...transaccion,
    id: generateUUID(),
    fecha_creacion: now,
  };
  transacciones.push(newTransaccion);
  localStorage.setItem(
    STORAGE_KEYS.TRANSACCIONES,
    JSON.stringify(transacciones),
  );
  return newTransaccion;
}

export function venderCarro(
  id_vehiculo: string,
  id_contacto?: string,
  notas?: string,
): Car | null {
  const user = getCurrentUser();
  if (!user) return null;

  updateNoteByVehicle(id_vehiculo, { oculta: true });

  saveTransaccion({
    id_vehiculo,
    id_usuario: user.id,
    id_contacto,
    tipo: "venta",
    notas,
  });

  return updateCar(id_vehiculo, { estado: "vendido", disponible: 1, activo: "V" });
}

export function devolverCarro(id_vehiculo: string, notas?: string): Car | null {
  const user = getCurrentUser();
  if (!user) return null;

  saveTransaccion({
    id_vehiculo,
    id_usuario: user.id,
    tipo: "devolucion",
    notas,
  });

  return updateCar(id_vehiculo, { estado: "devuelto", disponible: 2, activo: "D" });
}

export function updateSubNote(
  noteId: string,
  subNoteId: string,
  contenido: string,
): Note | null {
  const notes = getNotes();
  const noteIndex = notes.findIndex((n) => n.id === noteId || n.id_nota === noteId);
  if (noteIndex === -1) return null;

  const note = notes[noteIndex];
  if (!note.notas_agregadas) return null;

  const subIndex = note.notas_agregadas.findIndex(
    (s) => s.id_agregados === subNoteId,
  );
  if (subIndex === -1) return null;

  note.notas_agregadas[subIndex] = {
    ...note.notas_agregadas[subIndex],
    contenido_nota: contenido,
    fecha_modificacion: new Date().toISOString(),
  };
  note.fecha_modificacion = new Date().toISOString();
  notes[noteIndex] = note;
  localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
  return note;
}

export function updateNoteByVehicle(
  id_vehiculo: string,
  updates: Partial<Note>,
): void {
  const notes = getNotes();
  const updatedNotes = notes.map((n) => {
    if (n.id_vehiculo === id_vehiculo) {
      return { ...n, ...updates, fecha_modificacion: new Date().toISOString() };
    }
    return n;
  });
  localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(updatedNotes));
}

export function getTransaccionesPorVehiculo(
  id_vehiculo: string,
): Transaccion[] {
  return getTransacciones().filter((t) => t.id_vehiculo === id_vehiculo);
}

export function searchAll(query: string): {
  cars: Car[];
  contacts: Contact[];
  notes: Note[];
} {
  const lowerQuery = query.toLowerCase();

  const cars = getCars().filter(
    (c) =>
      c.patente?.toLowerCase().includes(lowerQuery) ||
      c.fabricante?.toLowerCase().includes(lowerQuery) ||
      c.modelo?.toLowerCase().includes(lowerQuery) ||
      c.color?.toLowerCase().includes(lowerQuery) ||
      c.tipo_caja?.toLowerCase().includes(lowerQuery) ||
      c.tipo_combustible?.toLowerCase().includes(lowerQuery) ||
      String(c.anio ?? "").includes(lowerQuery) ||
      String(c.anio_fabricacion ?? "").includes(lowerQuery) ||
      String(c.kilometros ?? "").includes(lowerQuery) ||
      String(c.precio_info ?? "").includes(lowerQuery) ||
      String(c.precio_cliente ?? "").includes(lowerQuery) ||
      String(c.precio_vidriera ?? "").includes(lowerQuery) ||
      c.estado?.toLowerCase().includes(lowerQuery),
  );

  const contacts = getContacts().filter(
    (c) =>
      c.nombre_completo?.toLowerCase().includes(lowerQuery) ||
      c.email?.toLowerCase().includes(lowerQuery) ||
      c.telefono?.includes(query) ||
      c.cuil?.toLowerCase().includes(lowerQuery) ||
      c.intencion?.toLowerCase().includes(lowerQuery) ||
      String(c.estado_contacto ?? "").includes(lowerQuery),
  );

  const notes = getVisibleNotes().filter((n) => {
    if (n.contenido?.toLowerCase().includes(lowerQuery)) return true;
    if (n.notas_agregadas?.some((sub) =>
      sub.contenido_nota?.toLowerCase().includes(lowerQuery),
    )) return true;
    return false;
  });

  return { cars, contacts, notes };
}
