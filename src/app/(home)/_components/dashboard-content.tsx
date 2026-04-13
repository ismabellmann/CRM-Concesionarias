"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  getCurrentUser,
  getCars,
  getContacts,
  getNotes,
  saveCar,
  updateCar,
  saveContact,
  updateContact,
  saveNote,
  updateNote,
} from "@/utils/storage";
import { Car, Contact, Note } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Plus,
  Car as CarIcon,
  Users,
  FileText,
  DollarSign,
  X,
} from "lucide-react";

export default function DashboardContent() {
  const router = useRouter();
  const [cars, setCars] = useState<Car[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    type: "car" | "contact" | "note" | null;
    data?: Car | Contact | Note | null;
    preselectedCarId?: string;
    preselectedContactId?: string;
  }>({ isOpen: false, type: null, data: null });

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      router.push("/login");
      return;
    }
    loadData();
  }, []);

  const loadData = () => {
    setCars(getCars());
    setContacts(getContacts());
    setNotes(getNotes());
  };

  useEffect(() => {
    if (!modalState.isOpen) {
      loadData();
    }
  }, [modalState.isOpen]);

  const openCarModal = (car?: Car | null) =>
    setModalState({ isOpen: true, type: "car", data: car || null });
  const openContactModal = (contact?: Contact | null) =>
    setModalState({ isOpen: true, type: "contact", data: contact || null });
  const openNoteModal = (
    note?: Note | null,
    preselectedCarId?: string,
    preselectedContactId?: string,
  ) =>
    setModalState({
      isOpen: true,
      type: "note",
      data: note || null,
      preselectedCarId,
      preselectedContactId,
    });
  const closeModal = () =>
    setModalState({ isOpen: false, type: null, data: null });

  const totalCarsValue = cars.reduce((acc, car) => {
    const price = parseFloat(car.precio_vidriera.replace(/[^0-9.-]+/g, ""));
    return acc + (isNaN(price) ? 0 : price);
  }, 0);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Panel de Control
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Bienvenido a tu concesionaria
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-dark">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Vehículos</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {cars.length}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
              <CarIcon className="size-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-dark">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Contactos</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {contacts.length}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <Users className="size-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-dark">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Notas</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {notes.length}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
              <FileText className="size-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-dark">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Valor Total</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                ${totalCarsValue.toLocaleString("es-AR")}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100">
              <DollarSign className="size-6 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        <Button
          variant="outline"
          className="h-auto flex-col gap-2 border-blue-300 py-6 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
          onClick={() => openCarModal()}
        >
          <Plus className="size-6" />
          <span className="font-medium">Agregar Vehículo</span>
        </Button>

        <Button
          variant="outline"
          className="h-auto flex-col gap-2 border-green-300 py-6 text-green-600 hover:bg-green-50 hover:text-green-700"
          onClick={() => openContactModal()}
        >
          <Users className="size-6" />
          <span className="font-medium">Agregar Contacto</span>
        </Button>

        <Button
          variant="outline"
          className="h-auto flex-col gap-2 border-purple-300 py-6 text-purple-600 hover:bg-purple-50 hover:text-purple-700"
          onClick={() => openNoteModal()}
        >
          <FileText className="size-6" />
          <span className="font-medium">Agregar Nota</span>
        </Button>
      </div>

      {cars.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
            Vehículos Recientes
          </h2>
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-dark">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                    Fabricante
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                    Modelo
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                    Año
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                    Color
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                    Kilómetros
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                    Caja
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                    Precio Vidriera
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {cars.slice(0, 5).map((car) => (
                  <tr
                    key={car.id_vehiculo}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                      {car.fabricante}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                      {car.modelo}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                      {car.anio}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                      {car.color}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                      {car.kilometros}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                      {car.tipo_caja === "automatico" ? "Automático" : "Manual"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                      {car.precio_vidriera}
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openCarModal(car)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        Editar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {contacts.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
            Contactos Recientes
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {contacts.slice(0, 6).map((contact) => (
              <div
                key={contact.id}
                className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-dark"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                    <span className="text-sm font-medium text-green-600">
                      {contact.nombre_completo.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {contact.nombre_completo}
                    </p>
                    <p className="text-sm text-gray-500">{contact.email}</p>
                    <p className="text-sm text-gray-500">{contact.telefono}</p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openContactModal(contact)}
                    className="text-green-600 hover:text-green-700"
                  >
                    Editar
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openNoteModal(null, undefined, contact.id)}
                    className="text-purple-600 hover:text-purple-700"
                  >
                    Agregar Nota
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Dialog
        open={modalState.isOpen && modalState.type === "car"}
        onOpenChange={closeModal}
      >
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {modalState.data ? "Editar Vehículo" : "Agregar Vehículo"}
            </DialogTitle>
          </DialogHeader>
          <CarForm car={modalState.data as Car | null} onClose={closeModal} />
        </DialogContent>
      </Dialog>

      <Dialog
        open={modalState.isOpen && modalState.type === "contact"}
        onOpenChange={closeModal}
      >
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>
              {modalState.data ? "Editar Contacto" : "Agregar Contacto"}
            </DialogTitle>
          </DialogHeader>
          <ContactForm
            contact={modalState.data as Contact | null}
            onClose={closeModal}
          />
        </DialogContent>
      </Dialog>

      <Dialog
        open={modalState.isOpen && modalState.type === "note"}
        onOpenChange={closeModal}
      >
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {modalState.data ? "Editar Nota" : "Agregar Nota"}
            </DialogTitle>
          </DialogHeader>
          <NoteForm
            note={modalState.data as Note | null}
            preselectedContactId={modalState.preselectedContactId}
            preselectedCarId={modalState.preselectedCarId}
            onClose={closeModal}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CarForm({ car, onClose }: { car: Car | null; onClose: () => void }) {
  const [fabricante, setFabricante] = useState(car?.fabricante || "");
  const [modelo, setModelo] = useState(car?.modelo || "");
  const [anio, setAnio] = useState(car?.anio?.toString() || "");
  const [color, setColor] = useState(car?.color || "");
  const [kilometros, setKilometros] = useState(car?.kilometros || "");
  const [tipoCaja, setTipoCaja] = useState(car?.tipo_caja || "automatico");
  const [precioRevista, setPrecioRevista] = useState(car?.precio_revista || "");
  const [precioVidriera, setPrecioVidriera] = useState(
    car?.precio_vidriera || "",
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;

    if (car) {
      updateCar(car.id_vehiculo, {
        fabricante,
        modelo,
        anio: parseInt(anio),
        color,
        kilometros,
        tipo_caja: tipoCaja as "manual" | "automatico",
        precio_revista: precioRevista,
        precio_vidriera: precioVidriera,
      });
    } else {
      saveCar({
        id_usuario: user.id,
        fabricante,
        modelo,
        anio: parseInt(anio),
        color,
        kilometros,
        tipo_caja: tipoCaja as "manual" | "automatico",
        precio_revista: precioRevista,
        precio_vidriera: precioVidriera,
      });
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 py-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="fabricante">Fabricante</Label>
          <Input
            id="fabricante"
            value={fabricante}
            onChange={(e) => setFabricante(e.target.value)}
            required
            placeholder="Toyota"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="modelo">Modelo</Label>
          <Input
            id="modelo"
            value={modelo}
            onChange={(e) => setModelo(e.target.value)}
            required
            placeholder="Corolla"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="anio">Año</Label>
          <Input
            id="anio"
            type="number"
            value={anio}
            onChange={(e) => setAnio(e.target.value)}
            required
            placeholder="2023"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="color">Color</Label>
          <Input
            id="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            required
            placeholder="Rojo"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="kilometros">Kilómetros</Label>
          <Input
            id="kilometros"
            value={kilometros}
            onChange={(e) => setKilometros(e.target.value)}
            required
            placeholder="50000"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="tipoCaja">Tipo de Caja</Label>
          <select
            id="tipoCaja"
            value={tipoCaja}
            onChange={(e) =>
              setTipoCaja(e.target.value as "manual" | "automatico")
            }
            className="border-input placeholder:text-muted-foreground focus-visible:ring-ring flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:outline-none focus-visible:ring-1 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="automatico">Automático</option>
            <option value="manual">Manual</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="precioRevista">Precio Revista</Label>
          <Input
            id="precioRevista"
            value={precioRevista}
            onChange={(e) => setPrecioRevista(e.target.value)}
            required
            placeholder="$25000"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="precioVidriera">Precio Vidriera</Label>
          <Input
            id="precioVidriera"
            value={precioVidriera}
            onChange={(e) => setPrecioVidriera(e.target.value)}
            required
            placeholder="$28000"
          />
        </div>
      </div>
      <DialogFooter className="mt-4">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit">{car ? "Guardar" : "Agregar"}</Button>
      </DialogFooter>
    </form>
  );
}

function ContactForm({
  contact,
  onClose,
}: {
  contact: Contact | null;
  onClose: () => void;
}) {
  const [nombreCompleto, setNombreCompleto] = useState(
    contact?.nombre_completo || "",
  );
  const [email, setEmail] = useState(contact?.email || "");
  const [telefono, setTelefono] = useState(contact?.telefono || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;

    if (contact) {
      updateContact(contact.id, {
        nombre_completo: nombreCompleto,
        email,
        telefono,
      });
    } else {
      saveContact({
        id_usuario: user.id,
        nombre_completo: nombreCompleto,
        email,
        telefono,
      });
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 py-4">
      <div className="grid gap-2">
        <Label htmlFor="nombreCompleto">Nombre Completo</Label>
        <Input
          id="nombreCompleto"
          value={nombreCompleto}
          onChange={(e) => setNombreCompleto(e.target.value)}
          required
          placeholder="Juan Pérez"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="juan@email.com"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="telefono">Teléfono</Label>
        <Input
          id="telefono"
          type="tel"
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
          required
          placeholder="+54 11 1234 5678"
        />
      </div>
      <DialogFooter className="mt-4">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" className="bg-green-600 hover:bg-green-700">
          {contact ? "Guardar" : "Agregar"}
        </Button>
      </DialogFooter>
    </form>
  );
}

function NoteForm({
  note,
  preselectedContactId,
  preselectedCarId,
  onClose,
}: {
  note: Note | null;
  preselectedContactId?: string;
  preselectedCarId?: string;
  onClose: () => void;
}) {
  const [contenido, setContenido] = useState(note?.contenido || "");
  const [idContacto, setIdContacto] = useState(
    note?.id_contacto || preselectedContactId || "",
  );
  const [idVehiculo, setIdVehiculo] = useState(
    note?.id_vehiculo || preselectedCarId || "",
  );
  const [allCars] = useState(getCars());
  const [allContacts] = useState(getContacts());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;

    if (note) {
      updateNote(note.id, {
        contenido,
        id_contacto: idContacto || undefined,
        id_vehiculo: idVehiculo || undefined,
      });
    } else {
      saveNote({
        id_usuario: user.id,
        contenido,
        id_contacto: idContacto || undefined,
        id_vehiculo: idVehiculo || undefined,
      });
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 py-4">
      <div className="grid gap-2">
        <Label htmlFor="contenido">Contenido</Label>
        <textarea
          id="contenido"
          value={contenido}
          onChange={(e) => setContenido(e.target.value)}
          required
          rows={5}
          className="border-input placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[60px] w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 disabled:cursor-not-allowed disabled:opacity-50"
          placeholder="Escribe tu nota aquí..."
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="idVehiculo">Vehículo (opcional)</Label>
        <select
          id="idVehiculo"
          value={idVehiculo}
          onChange={(e) => setIdVehiculo(e.target.value)}
          className="border-input placeholder:text-muted-foreground focus-visible:ring-ring flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:outline-none focus-visible:ring-1 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="">Sin vehículo</option>
          {allCars.map((c) => (
            <option key={c.id_vehiculo} value={c.id_vehiculo}>
              {c.fabricante} {c.modelo} ({c.anio})
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="idContacto">Contacto (opcional)</Label>
        <select
          id="idContacto"
          value={idContacto}
          onChange={(e) => setIdContacto(e.target.value)}
          className="border-input placeholder:text-muted-foreground focus-visible:ring-ring flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:outline-none focus-visible:ring-1 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="">Sin contacto</option>
          {allContacts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre_completo}
            </option>
          ))}
        </select>
      </div>
      <DialogFooter className="mt-4">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
          {note ? "Guardar" : "Agregar"}
        </Button>
      </DialogFooter>
    </form>
  );
}
