"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  getCurrentUser,
  getCars,
  getAvailableCars,
  getContacts,
  getNotes,
  getVisibleNotes,
  getTransacciones,
  saveCar,
  updateCar,
  saveContact,
  updateContact,
  saveNote,
  updateNote,
  venderCarro,
  devolverCarro,
  updateNoteByVehicle,
  generateUUID,
  saveTransaccion,
} from "@/utils/storage";
import { carsApi, contactsApi } from "@/services/api";
import {
  Car,
  Contact,
  Note,
  TipoCombustible,
  IntencionContacto,
} from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
  Edit,
  ShoppingCart,
  RotateCcw,
  History,
  Search,
  X,
  Image,
  TrendingDown,
  Minus,
} from "lucide-react";
import { formatMoney } from "@/lib/format-number";
import { ImageUploadModal, ImagePreviewModal } from "@/components/image-modal";

type CategoryFilter = "todos" | "vehiculos" | "contactos" | "notas";

export default function DashboardContent() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [cars, setCars] = useState<Car[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [filter, setFilter] = useState<CategoryFilter>("todos");
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [carPopoverOpen, setCarPopoverOpen] = useState(false);
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    type: "car" | "contact" | "note" | null;
    data?: Car | Contact | Note | null;
    preselectedCarId?: string;
    preselectedContactId?: string;
  }>({ isOpen: false, type: null, data: null });
  const [carModalState, setCarModalState] = useState<{
    isOpen: boolean;
    car?: Car | null;
    initialData?: { fechaRecibido?: string };
  }>({ isOpen: false, car: null });
  const [sellModalOpen, setSellModalOpen] = useState(false);
  const [sellNotes, setSellNotes] = useState("");
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [returnNotes, setReturnNotes] = useState("");
  const [selectedCarForReturn, setSelectedCarForReturn] = useState<Car | null>(
    null,
  );
  const [selectedContactForReturn, setSelectedContactForReturn] =
    useState<Contact | null>(null);
  const [returnContactSearchTerm, setReturnContactSearchTerm] = useState("");
  const [showReturnNewContactForm, setShowReturnNewContactForm] =
    useState(false);
  const [returnNewContactName, setReturnNewContactName] = useState("");
  const [returnNewContactEmail, setReturnNewContactEmail] = useState("");
  const [returnNewContactPhone, setReturnNewContactPhone] = useState("");
  const [selectedCarForSale, setSelectedCarForSale] = useState<Car | null>(
    null,
  );
  const [selectedContactForSale, setSelectedContactForSale] =
    useState<Contact | null>(null);
  const [contactSearchTerm, setContactSearchTerm] = useState("");
  const [showNewContactForm, setShowNewContactForm] = useState(false);
  const [newContactName, setNewContactName] = useState("");
  const [newContactEmail, setNewContactEmail] = useState("");
  const [newContactPhone, setNewContactPhone] = useState("");

  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [selectedCarForImages, setSelectedCarForImages] = useState<Car | null>(
    null,
  );
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false);
  const [previewImageIndex, setPreviewImageIndex] = useState(0);

  const loadData = useCallback(async () => {
    try {
      const [apiCars, apiContacts, localNotes] = await Promise.all([
        carsApi.getTodosAutos(),
        contactsApi.getContacts(),
        Promise.resolve(getNotes()),
      ]);
      console.log("API Cars response:", apiCars);
      console.log("API Contacts response:", apiContacts);
      setCars(
        Array.isArray(apiCars) && apiCars.length > 0 ? apiCars : getCars(),
      );
      setContacts(Array.isArray(apiContacts) ? apiContacts : getContacts());
      setNotes(localNotes);
    } catch (error) {
      console.error("Error loading data from API:", error);
      setCars(getCars());
      setContacts(getContacts());
      setNotes(getNotes());
    }
  }, []);

  useEffect(() => {
    setMounted(true);
    const user = getCurrentUser();
    if (!user) {
      router.push("/login");
      return;
    }
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  useEffect(() => {
    if (mounted && !modalState.isOpen) {
      loadData();
    }
  }, [modalState.isOpen, mounted, filter]);

  const availableCars = cars.filter((c) => c.activo === "s");
  const soldCars = cars.filter((c) => c.activo === "n");
  const returnedCars = cars.filter(
    (c) => c.estado === "devuelto" || c.activo === "n",
  );

  const getCarYear = (car: Car) =>
    car.anio || parseInt(car.anio_fabricacion || "0") || 0;

  const getCarGastos = (carId: string): number => {
    return notes
      .filter((n) => n.id_vehiculo === carId && n.tipo_nota === "gasto")
      .reduce((sum, n) => sum + (parseFloat(n.monto || "0") || 0), 0);
  };

  console.log(
    "cars:",
    cars,
    "availableCars:",
    availableCars,
    "filter:",
    filter,
  );

  const openCarModal = (
    car?: Car | null,
    initialData?: { fechaRecibido?: string },
  ) => setCarModalState({ isOpen: true, car: car || null, initialData });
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

  const closeCarModal = () => setCarModalState({ isOpen: false, car: null });

  const handleSellCar = () => {
    if (!selectedCar) return;
    const user = getCurrentUser();
    if (!user) return;

    updateNoteByVehicle(selectedCar.id_vehiculo, { oculta: true });
    updateCar(selectedCar.id_vehiculo, { estado: "vendido", disponible: 1 });

    const transacciones = getTransacciones();
    transacciones.push({
      id: generateUUID(),
      id_vehiculo: selectedCar.id_vehiculo,
      id_usuario: user.id,
      tipo: "venta",
      notas: sellNotes,
      fecha_creacion: new Date().toISOString(),
    });
    localStorage.setItem("transacciones", JSON.stringify(transacciones));

    setSellModalOpen(false);
    setSellNotes("");
    setCarPopoverOpen(false);
    loadData();
  };

  const handleDeclareSale = () => {
    if (!selectedCarForSale) return;
    const user = getCurrentUser();
    if (!user) return;

    let contactId = selectedContactForSale?.id;

    if (showNewContactForm && newContactName) {
      const newContact = saveContact({
        id_usuario: user.id,
        nombre_completo: newContactName,
        email: newContactEmail,
        telefono: newContactPhone,
        cuil: "",
        fecha_nacimiento: "",
        intencion: "ninguna",
      });
      contactId = newContact.id;
    }

    updateNoteByVehicle(selectedCarForSale.id_vehiculo, { oculta: true });
    updateCar(selectedCarForSale.id_vehiculo, {
      estado: "vendido",
      disponible: 1,
      id_contacto: contactId,
    });

    saveTransaccion({
      id_vehiculo: selectedCarForSale.id_vehiculo,
      id_usuario: user.id,
      id_contacto: contactId,
      tipo: "venta",
      notas: sellNotes,
    });

    setSellModalOpen(false);
    setSelectedCarForSale(null);
    setSelectedContactForSale(null);
    setContactSearchTerm("");
    setSellNotes("");
    setShowNewContactForm(false);
    setNewContactName("");
    setNewContactEmail("");
    setNewContactPhone("");
    loadData();
  };

  const handleReturnCar = () => {
    if (!selectedCar) return;
    const user = getCurrentUser();
    if (!user) return;

    updateCar(selectedCar.id_vehiculo, { estado: "devuelto", disponible: 2 });

    const transacciones = getTransacciones();
    transacciones.push({
      id: generateUUID(),
      id_vehiculo: selectedCar.id_vehiculo,
      id_usuario: user.id,
      tipo: "devolucion",
      notas: returnNotes,
      fecha_creacion: new Date().toISOString(),
    });
    localStorage.setItem("transacciones", JSON.stringify(transacciones));

    setCarPopoverOpen(false);
    loadData();
  };

  const handleDeclareReturn = () => {
    if (!selectedCarForReturn) return;
    const user = getCurrentUser();
    if (!user) return;

    let contactId = selectedContactForReturn?.id;

    if (showReturnNewContactForm && returnNewContactName) {
      const newContact = saveContact({
        id_usuario: user.id,
        nombre_completo: returnNewContactName,
        email: returnNewContactEmail,
        telefono: returnNewContactPhone,
        cuil: "",
        fecha_nacimiento: "",
        intencion: "ninguna",
      });
      contactId = newContact.id;
    }

    updateCar(selectedCarForReturn.id_vehiculo, {
      estado: "devuelto",
      disponible: 2,
      id_contacto: contactId,
    });

    saveTransaccion({
      id_vehiculo: selectedCarForReturn.id_vehiculo,
      id_usuario: user.id,
      id_contacto: contactId,
      tipo: "devolucion",
      notas: returnNotes,
    });

    setReturnModalOpen(false);
    setSelectedCarForReturn(null);
    setSelectedContactForReturn(null);
    setReturnContactSearchTerm("");
    setReturnNotes("");
    setShowReturnNewContactForm(false);
    setReturnNewContactName("");
    setReturnNewContactEmail("");
    setReturnNewContactPhone("");
    loadData();
  };

  const totalCarsValue = availableCars.reduce((acc, car) => {
    const price = parseFloat(car.precio_vidriera.replace(/[^0-9.-]+/g, ""));
    return acc + (isNaN(price) ? 0 : price);
  }, 0);

  if (!mounted) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-gray-500">Cargando...</div>
      </div>
    );
  }

  const filteredCars =
    filter === "vehiculos"
      ? availableCars
      : filter === "todos"
        ? availableCars
        : [];
  const filteredContacts =
    filter === "contactos" ? contacts : filter === "todos" ? contacts : [];
  const filteredNotes =
    filter === "notas" ? notes : filter === "todos" ? notes : [];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Inicio
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          {getCurrentUser()?.dealershipName
            ? `Bienvenido a ${getCurrentUser()?.dealershipName}`
            : "Bienvenido a tu concessionaria"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <button
          onClick={() => setFilter("todos")}
          className={cn(
            "rounded-xl border p-4 transition-all hover:shadow-md",
            filter === "todos"
              ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500"
              : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-dark",
          )}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {cars.length}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
              <span className="text-lg">📊</span>
            </div>
          </div>
        </button>

        <button
          onClick={() => setFilter("vehiculos")}
          className={cn(
            "rounded-xl border p-4 transition-all hover:shadow-md",
            filter === "vehiculos"
              ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500"
              : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-dark",
          )}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Vehículos</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {availableCars.length}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
              <CarIcon className="size-5 text-blue-600" />
            </div>
          </div>
        </button>

        <button
          onClick={() => setFilter("contactos")}
          className={cn(
            "rounded-xl border p-4 transition-all hover:shadow-md",
            filter === "contactos"
              ? "border-green-500 bg-green-50 ring-2 ring-green-500"
              : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-dark",
          )}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Contactos</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {contacts.length}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
              <Users className="size-5 text-green-600" />
            </div>
          </div>
        </button>

        <button
          onClick={() => setFilter("notas")}
          className={cn(
            "rounded-xl border p-4 transition-all hover:shadow-md",
            filter === "notas"
              ? "border-purple-500 bg-purple-50 ring-2 ring-purple-500"
              : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-dark",
          )}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Notas</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {notes.filter((n) => !n.oculta).length}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
              <FileText className="size-5 text-purple-600" />
            </div>
          </div>
        </button>

        <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-800 dark:bg-yellow-900/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">
                Valor Total
              </p>
              <p className="text-xl font-bold text-yellow-800 dark:text-yellow-300">
                ${totalCarsValue.toLocaleString("es-AR")}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-100">
              <DollarSign className="size-5 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button
          variant="outline"
          className="gap-2 border-blue-300 text-blue-600 hover:bg-blue-50"
          onClick={() => openCarModal()}
        >
          <Plus className="size-4" />
          <span>Agregar Vehículo</span>
        </Button>
        <Button
          variant="outline"
          className="gap-2 border-green-300 text-green-600 hover:bg-green-50"
          onClick={() => openContactModal()}
        >
          <Users className="size-4" />
          <span>Agregar Contacto</span>
        </Button>
        <Button
          variant="outline"
          className="gap-2 border-purple-300 text-purple-600 hover:bg-purple-50"
          onClick={() => openNoteModal()}
        >
          <FileText className="size-4" />
          <span>Agregar Nota</span>
        </Button>
        <Button
          variant="outline"
          className="gap-2 border-emerald-300 text-emerald-600 hover:bg-emerald-50"
          onClick={() => setSellModalOpen(true)}
        >
          <ShoppingCart className="size-4" />
          <span>Declarar Venta</span>
        </Button>
        <Button
          variant="outline"
          className="gap-2 border-orange-300 text-orange-600 hover:bg-orange-50"
          onClick={() => setReturnModalOpen(true)}
        >
          <RotateCcw className="size-4" />
          <span>Declarar Devolución</span>
        </Button>
      </div>

      {(filter === "todos" || filter === "vehiculos") &&
        availableCars.length > 0 && (
          <div className="mt-8">
            <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
              Vehículos Disponibles ({availableCars.length})
            </h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {availableCars.map((car) => (
                <Popover
                  key={car.id_vehiculo}
                  open={
                    carPopoverOpen &&
                    selectedCar?.id_vehiculo === car.id_vehiculo
                  }
                  onOpenChange={(open) => {
                    setCarPopoverOpen(open);
                    setSelectedCar(open ? car : null);
                  }}
                >
                  <PopoverTrigger asChild>
                    <Card className="cursor-pointer p-4 hover:shadow-lg">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {car.fabricante} {car.modelo}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {getCarYear(car)} • {car.color}
                          </p>
                          <p className="text-sm text-gray-500">
                            {car.kilometros} km •{" "}
                            {car.tipo_caja === "automatico"
                              ? "Automático"
                              : "Manual"}
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            <span className="font-bold text-green-600">
                              {formatMoney(car.precio_vidriera)}
                            </span>
                            {car.moneda === 0 && (
                              <span className="text-xs text-blue-600">U$D</span>
                            )}
                            {car.moneda === 1 && (
                              <span className="text-xs text-green-600">AR$</span>
                            )}
                            {getCarGastos(car.id_vehiculo) > 0 && (
                              <span className="text-grey-300 flex items-center gap-1 text-sm">
                                <Minus className="size-3" />
                                {formatMoney(
                                  getCarGastos(car.id_vehiculo).toString(),
                                )}
                              </span>
                            )}
                          </div>
                        </div>
                        {car.imagenes && car.imagenes.length > 0 ? (
                          <div
                            className="h-16 w-24 shrink-0 overflow-hidden rounded-md border"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCarForImages(car);
                              setPreviewImageIndex(0);
                              setImagePreviewOpen(true);
                            }}
                          >
                            <img
                              src={car.imagenes[0]}
                              alt="Preview"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-100">
                            <CarIcon className="size-8 text-blue-600" />
                          </div>
                        )}
                      </div>
                    </Card>
                  </PopoverTrigger>
                  <PopoverContent align="start" className="w-56">
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => {
                          setCarPopoverOpen(false);
                          openCarModal(car);
                        }}
                        className="flex items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                      >
                        <Edit className="size-4" />
                        Editar información
                      </button>
                      <button
                        onClick={() => {
                          setCarPopoverOpen(false);
                          setSelectedCarForImages(car);
                          setImageModalOpen(true);
                        }}
                        className="flex items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                      >
                        <Image className="size-4" />
                        Administrar imágenes
                      </button>
                      <button
                        onClick={() => {
                          setCarPopoverOpen(false);
                          openNoteModal(null, car.id_vehiculo, undefined);
                        }}
                        className="flex items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                      >
                        <FileText className="size-4" />
                        Agregar nota
                      </button>
                      <button
                        onClick={() => {
                          setSelectedCarForSale(selectedCar);
                          setSellModalOpen(true);
                        }}
                        className="flex items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                      >
                        <ShoppingCart className="size-4" />
                        Marcar como vendido
                      </button>
                      <button
                        onClick={handleReturnCar}
                        className="flex items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                      >
                        <RotateCcw className="size-4" />
                        Devolver al propietario
                      </button>
                    </div>
                  </PopoverContent>
                </Popover>
              ))}
            </div>
          </div>
        )}

      {(filter === "todos" || filter === "contactos") &&
        contacts.length > 0 && (
          <div className="mt-8">
            <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
              Contactos
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {contacts.map((contact) => (
                <Card key={contact.id} className="p-4">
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
                      <p className="text-sm text-gray-500">
                        {contact.telefono}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openContactModal(contact)}
                      className="text-green-600"
                    >
                      Editar
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openNoteModal(null, undefined, contact.id)}
                      className="text-purple-600"
                    >
                      Agregar Nota
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

      {(filter === "todos" || filter === "notas") &&
        notes.filter((n) => !n.oculta).length > 0 && (
          <div className="mt-8">
            <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
              Notas
            </h2>
            <div className="space-y-3">
              {notes
                .filter((n) => !n.oculta)
                .map((note) => (
                  <Card
                    key={note.id}
                    className={`p-4 ${
                      note.tipo_nota === "gasto"
                        ? "border-l-4 border-l-red-500 bg-red-50"
                        : ""
                    }`}
                  >
                    {note.tipo_nota === "gasto" && (
                      <div className="mb-2 flex items-center gap-2">
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                          💰 Gasto
                        </span>
                        {note.monto && (
                          <span className="text-lg font-bold text-red-700">
                            {note.monto}
                          </span>
                        )}
                      </div>
                    )}
                    <p className="text-gray-700 dark:text-gray-300">
                      {note.contenido}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <p className="text-xs text-gray-400">
                        Creada:{" "}
                        {new Date(note.fecha_creacion).toLocaleString("es-AR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                        {note.fecha_modificacion !== note.fecha_creacion && (
                          <span className="ml-2">
                            • Actualizada:{" "}
                            {new Date(note.fecha_modificacion).toLocaleString(
                              "es-AR",
                              {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              },
                            )}
                          </span>
                        )}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openNoteModal(note)}
                        className="text-blue-600"
                      >
                        Editar
                      </Button>
                    </div>
                  </Card>
                ))}
            </div>
          </div>
        )}

      <Dialog
        open={modalState.isOpen && modalState.type === "car"}
        onOpenChange={closeModal}
      >
        <DialogContent className="sm:max-w-[500px]" onClose={closeModal}>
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
        <DialogContent className="sm:max-w-[450px]" onClose={closeModal}>
          <DialogHeader>
            <DialogTitle>
              {modalState.data ? "Editar Contacto" : "Agregar Contacto"}
            </DialogTitle>
          </DialogHeader>
          <ContactForm
            contact={modalState.data as Contact | null}
            onClose={closeModal}
            onVender={(savedContact) => {
              closeModal();
              const today = new Date().toISOString().split("T")[0];
              openCarModal(null, { fechaRecibido: today });
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog
        open={modalState.isOpen && modalState.type === "note"}
        onOpenChange={closeModal}
      >
        <DialogContent className="sm:max-w-[500px]" onClose={closeModal}>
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

      <Dialog open={carModalState.isOpen} onOpenChange={closeCarModal}>
        <DialogContent className="sm:max-w-[500px]" onClose={closeCarModal}>
          <DialogHeader>
            <DialogTitle>
              {carModalState.car ? "Editar Vehículo" : "Agregar Vehículo"}
            </DialogTitle>
          </DialogHeader>
          <CarForm
            car={carModalState.car as Car | null}
            onClose={closeCarModal}
            initialData={carModalState.initialData}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={sellModalOpen} onOpenChange={setSellModalOpen}>
        <DialogContent
          className="sm:max-w-[500px]"
          onClose={() => {
            setSellModalOpen(false);
            setSelectedCarForSale(null);
            setSelectedContactForSale(null);
            setContactSearchTerm("");
            setShowNewContactForm(false);
          }}
        >
          <DialogHeader>
            <DialogTitle>Declarar Venta</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Vehículo</Label>
              <Select
                value={selectedCarForSale?.id_vehiculo || ""}
                onChange={(e) => {
                  const car = availableCars.find(
                    (c) => c.id_vehiculo === e.target.value,
                  );
                  setSelectedCarForSale(car || null);
                }}
              >
                <option value="">Seleccionar vehículo...</option>
                {availableCars.map((car) => (
                  <option key={car.id_vehiculo} value={car.id_vehiculo}>
                    {car.fabricante} {car.modelo} ({getCarYear(car)})
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label>Cliente</Label>
              {showNewContactForm ? (
                <div className="space-y-2 rounded-md border p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Nuevo contacto</span>
                    <button
                      type="button"
                      onClick={() => {
                        setShowNewContactForm(false);
                        setNewContactName("");
                        setNewContactEmail("");
                        setNewContactPhone("");
                      }}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Cancelar
                    </button>
                  </div>
                  <Input
                    placeholder="Nombre completo"
                    value={newContactName}
                    onChange={(e) => setNewContactName(e.target.value)}
                  />
                  <Input
                    placeholder="Email (opcional)"
                    type="email"
                    value={newContactEmail}
                    onChange={(e) => setNewContactEmail(e.target.value)}
                  />
                  <Input
                    placeholder="Teléfono (opcional)"
                    value={newContactPhone}
                    onChange={(e) => setNewContactPhone(e.target.value)}
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
                    <Input
                      placeholder="Buscar cliente..."
                      value={contactSearchTerm}
                      onChange={(e) => setContactSearchTerm(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  {contactSearchTerm && (
                    <div className="max-h-32 overflow-y-auto rounded-md border">
                      {contacts
                        .filter(
                          (c) =>
                            c.nombre_completo
                              .toLowerCase()
                              .includes(contactSearchTerm.toLowerCase()) ||
                            c.email
                              .toLowerCase()
                              .includes(contactSearchTerm.toLowerCase()) ||
                            c.telefono.includes(contactSearchTerm),
                        )
                        .map((contact) => (
                          <button
                            key={contact.id}
                            type="button"
                            onClick={() => {
                              setSelectedContactForSale(contact);
                              setContactSearchTerm(contact.nombre_completo);
                            }}
                            className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100"
                          >
                            <div className="font-medium">
                              {contact.nombre_completo}
                            </div>
                            <div className="text-xs text-gray-500">
                              {contact.email} • {contact.telefono}
                            </div>
                          </button>
                        ))}
                    </div>
                  )}
                  {selectedContactForSale && (
                    <div className="flex items-center justify-between rounded-md border bg-green-50 p-2">
                      <div>
                        <div className="text-sm font-medium">
                          {selectedContactForSale.nombre_completo}
                        </div>
                        <div className="text-xs text-gray-500">
                          {selectedContactForSale.email} •{" "}
                          {selectedContactForSale.telefono}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedContactForSale(null);
                          setContactSearchTerm("");
                        }}
                      >
                        <X className="size-4 text-gray-500" />
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowNewContactForm(true)}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    + Agregar nuevo cliente
                  </button>
                </div>
              )}
            </div>

            <div>
              <Label>Notas (opcional)</Label>
              <Textarea
                value={sellNotes}
                onChange={(e) => setSellNotes(e.target.value)}
                placeholder="Notas sobre la venta..."
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setSellModalOpen(false);
                setSelectedCarForSale(null);
                setSelectedContactForSale(null);
                setContactSearchTerm("");
                setShowNewContactForm(false);
              }}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleDeclareSale}
              disabled={!selectedCarForSale}
              className="bg-green-600 hover:bg-green-700"
            >
              Declarar Venta
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={returnModalOpen} onOpenChange={setReturnModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Declarar Devolución</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Vehículo</Label>
              <Select
                value={selectedCarForReturn?.id_vehiculo || ""}
                onChange={(e) => {
                  const car = soldCars.find(
                    (c) => c.id_vehiculo === e.target.value,
                  );
                  setSelectedCarForReturn(car || null);
                }}
              >
                <option value="">Seleccionar vehículo...</option>
                {soldCars.map((car) => (
                  <option key={car.id_vehiculo} value={car.id_vehiculo}>
                    {car.fabricante} {car.modelo} ({getCarYear(car)})
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label>Cliente</Label>
              {showReturnNewContactForm ? (
                <div className="space-y-2 rounded-md border p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Nuevo contacto</span>
                    <button
                      type="button"
                      onClick={() => {
                        setShowReturnNewContactForm(false);
                        setReturnNewContactName("");
                        setReturnNewContactEmail("");
                        setReturnNewContactPhone("");
                      }}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Cancelar
                    </button>
                  </div>
                  <Input
                    placeholder="Nombre completo"
                    value={returnNewContactName}
                    onChange={(e) => setReturnNewContactName(e.target.value)}
                  />
                  <Input
                    placeholder="Email (opcional)"
                    type="email"
                    value={returnNewContactEmail}
                    onChange={(e) => setReturnNewContactEmail(e.target.value)}
                  />
                  <Input
                    placeholder="Teléfono (opcional)"
                    value={returnNewContactPhone}
                    onChange={(e) => setReturnNewContactPhone(e.target.value)}
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
                    <Input
                      placeholder="Buscar cliente..."
                      value={returnContactSearchTerm}
                      onChange={(e) =>
                        setReturnContactSearchTerm(e.target.value)
                      }
                      className="pl-9"
                    />
                  </div>
                  {returnContactSearchTerm && (
                    <div className="max-h-32 overflow-y-auto rounded-md border">
                      {contacts
                        .filter(
                          (c) =>
                            c.nombre_completo
                              .toLowerCase()
                              .includes(
                                returnContactSearchTerm.toLowerCase(),
                              ) ||
                            c.email
                              .toLowerCase()
                              .includes(
                                returnContactSearchTerm.toLowerCase(),
                              ) ||
                            c.telefono.includes(returnContactSearchTerm),
                        )
                        .map((contact) => (
                          <button
                            key={contact.id}
                            type="button"
                            onClick={() => {
                              setSelectedContactForReturn(contact);
                              setReturnContactSearchTerm(
                                contact.nombre_completo,
                              );
                            }}
                            className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100"
                          >
                            <div className="font-medium">
                              {contact.nombre_completo}
                            </div>
                            <div className="text-xs text-gray-500">
                              {contact.email} • {contact.telefono}
                            </div>
                          </button>
                        ))}
                    </div>
                  )}
                  {selectedContactForReturn && (
                    <div className="flex items-center justify-between rounded-md border bg-green-50 p-2">
                      <div>
                        <div className="text-sm font-medium">
                          {selectedContactForReturn.nombre_completo}
                        </div>
                        <div className="text-xs text-gray-500">
                          {selectedContactForReturn.email} •{" "}
                          {selectedContactForReturn.telefono}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedContactForReturn(null);
                          setReturnContactSearchTerm("");
                        }}
                      >
                        <X className="size-4 text-gray-500" />
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowReturnNewContactForm(true)}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    + Agregar nuevo cliente
                  </button>
                </div>
              )}
            </div>

            <div>
              <Label>Notas (opcional)</Label>
              <Textarea
                value={returnNotes}
                onChange={(e) => setReturnNotes(e.target.value)}
                placeholder="Notas sobre la devolución..."
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setReturnModalOpen(false);
                setSelectedCarForReturn(null);
                setSelectedContactForReturn(null);
                setReturnContactSearchTerm("");
                setShowReturnNewContactForm(false);
              }}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleDeclareReturn}
              disabled={!selectedCarForReturn}
              className="bg-orange-600 hover:bg-orange-700"
            >
              Declarar Devolución
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ImageUploadModal
        open={imageModalOpen}
        onOpenChange={setImageModalOpen}
        carId={selectedCarForImages?.id_vehiculo || ""}
        imagenes={selectedCarForImages?.imagenes || []}
        onSave={(imagenes) => {
          if (selectedCarForImages) {
            updateCar(selectedCarForImages.id_vehiculo, { imagenes });
            loadData();
          }
        }}
      />

      {selectedCarForImages && (
        <ImagePreviewModal
          open={imagePreviewOpen}
          onOpenChange={setImagePreviewOpen}
          imagenes={selectedCarForImages.imagenes}
          currentIndex={previewImageIndex}
          onIndexChange={setPreviewImageIndex}
          carInfo={{
            fabricante: selectedCarForImages.fabricante,
            modelo: selectedCarForImages.modelo,
            anio: selectedCarForImages.anio || 0,
            color: selectedCarForImages.color,
            kilometros: selectedCarForImages.kilometros,
            tipo_caja: selectedCarForImages.tipo_caja,
            precio_vidriera: selectedCarForImages.precio_vidriera,
          }}
        />
      )}
    </div>
  );
}

function CarForm({
  car,
  onClose,
  initialData,
}: {
  car: Car | null;
  onClose: () => void;
  initialData?: { fechaRecibido?: string };
}) {
  const [patente, setPatente] = useState(car?.patente || "");
  const [fabricante, setFabricante] = useState(car?.fabricante || "");
  const [modelo, setModelo] = useState(car?.modelo || "");
  const [anio, setAnio] = useState(car?.anio?.toString() || "");
  const [color, setColor] = useState(car?.color || "");
  const [kilometros, setKilometros] = useState(car?.kilometros || "");
  const [tipoCaja, setTipoCaja] = useState(car?.tipo_caja || "automatico");
  const [tipoCombustible, setTipoCombustible] = useState<TipoCombustible>(
    (car?.tipo_combustible as TipoCombustible) || "nafta",
  );
  const [precioInfo, setPrecioInfo] = useState(car?.precio_info || "");
  const [precioCliente, setPrecioCliente] = useState(car?.precio_cliente || "");
  const [precioVidriera, setPrecioVidriera] = useState(
    car?.precio_vidriera || "",
  );
  const [moneda, setMoneda] = useState<0 | 1>(car?.moneda ?? 1);
  const [fechaRecibido, setFechaRecibido] = useState(
    car?.fecha_recibido ||
      initialData?.fechaRecibido ||
      new Date().toISOString().split("T")[0],
  );
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (car) {
        await carsApi.actualizoVehiculo({
          id_vehiculo: car.id_vehiculo,
          patente,
          fabricante,
          modelo,
          color,
          kilometros,
          tipo_caja: tipoCaja === "automatico" ? "1" : "0",
          tipo_combustible: tipoCombustible,
          precio_info: precioInfo,
          precio_cliente: precioCliente,
          precio_vidriera: precioVidriera,
          moneda,
          tipo_consecion: "compra",
        });
      } else {
        const payload = {
          patente,
          fabricante,
          modelo,
          color,
          kilometros,
          tipo_caja: tipoCaja === "automatico" ? "1" : "0",
          tipo_combustible: tipoCombustible,
          precio_info: precioInfo,
          precio_cliente: precioCliente,
          precio_vidriera: precioVidriera,
          moneda,
          tipo_consecion: "compra",
          anio_fabricacion: anio ? parseInt(anio) : new Date().getFullYear(),
        };
        console.log("Payload registroVehiculo:", payload);
        await carsApi.registroVehiculo(payload);
      }
      window.location.reload();
    } catch (error) {
      console.error("Error guardando vehículo:", error);
    } finally {
      setLoading(false);
      onClose();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 py-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-2">
          <Label htmlFor="patente">Patente</Label>
          <Input
            id="patente"
            value={patente}
            onChange={(e) => setPatente(e.target.value.toUpperCase())}
            required
            placeholder="ABC 123"
            maxLength={7}
            className="uppercase font-mono"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="fechaRecibido">Fecha de Recibido</Label>
          <Input
            id="fechaRecibido"
            type="date"
            value={fechaRecibido}
            onChange={(e) => setFechaRecibido(e.target.value)}
          />
        </div>
      </div>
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
          <Select
            value={tipoCaja}
            onChange={(e) =>
              setTipoCaja(e.target.value as "manual" | "automatico")
            }
          >
            <option value="automatico">Automático</option>
            <option value="manual">Manual</option>
          </Select>
        </div>
      </div>
      <div className="grid gap-2">
        <Label>Tipo de Combustible</Label>
        <div className="grid grid-cols-4 gap-2">
          {(["nafta", "diesel", "gnc", "electrico"] as TipoCombustible[]).map(
            (tipo) => (
              <button
                key={tipo}
                type="button"
                onClick={() => setTipoCombustible(tipo)}
                className={`rounded-md border px-3 py-2 text-sm capitalize transition-colors ${
                  tipoCombustible === tipo
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                {tipo}
              </button>
            ),
          )}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="precioInfo">Precio Info</Label>
          <Input
            id="precioInfo"
            value={precioInfo}
            onChange={(e) => setPrecioInfo(e.target.value)}
            required
            placeholder="$25000"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="precioCliente">Precio Cliente</Label>
          <Input
            id="precioCliente"
            value={precioCliente}
            onChange={(e) => setPrecioCliente(e.target.value)}
            required
            placeholder="$26000"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="precioVidriera">Precio Vidriera</Label>
          <div className="flex gap-2">
            <Input
              id="precioVidriera"
              value={precioVidriera}
              onChange={(e) => setPrecioVidriera(e.target.value)}
              required
              placeholder="$28000"
              className="flex-1"
            />
            <select
              id="moneda"
              value={moneda}
              onChange={(e) => setMoneda(parseInt(e.target.value) as 0 | 1)}
              className="rounded border border-gray-300 px-2 text-sm"
            >
              <option value={1}>AR$</option>
              <option value={0}>U$D</option>
            </select>
          </div>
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
  onVender,
}: {
  contact: Contact | null;
  onClose: () => void;
  onVender?: (contact: Contact) => void;
}) {
  const [nombreCompleto, setNombreCompleto] = useState(
    contact?.nombre_completo || "",
  );
  const [email, setEmail] = useState(contact?.email || "");
  const [telefono, setTelefono] = useState(contact?.telefono || "");
  const [cuil, setCuil] = useState(contact?.cuil || "");
  const [fechaNacimiento, setFechaNacimiento] = useState(
    contact?.fecha_nacimiento || "",
  );
  const [intencion, setIntencion] = useState<IntencionContacto>(
    contact?.intencion || "ninguna",
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;

    if (contact) {
      updateContact(contact.id, {
        nombre_completo: nombreCompleto,
        email,
        telefono,
        cuil: cuil,
        fecha_nacimiento: fechaNacimiento,
        intencion,
      });
      onClose();
    } else {
      const savedContact = saveContact({
        id_usuario: user.id,
        nombre_completo: nombreCompleto,
        email,
        telefono,
        cuil: cuil,
        fecha_nacimiento: fechaNacimiento,
        intencion: intencion,
      });
      if (intencion === "vender" && onVender) {
        onVender(savedContact);
      } else {
        onClose();
      }
    }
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
      <div className="grid grid-cols-2 gap-4">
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
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="cuil">CUIL</Label>
          <Input
            id="cuil"
            type="text"
            value={cuil}
            onChange={(e) => setCuil(e.target.value)}
            placeholder="00-00000000-0"
            maxLength={13}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="fechaNacimiento">Fecha de Nacimiento</Label>
          <Input
            id="fechaNacimiento"
            type="date"
            value={fechaNacimiento}
            onChange={(e) => setFechaNacimiento(e.target.value)}
          />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="intencion">Intención del Contacto</Label>
        <select
          id="intencion"
          value={intencion}
          onChange={(e) => setIntencion(e.target.value as IntencionContacto)}
          className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
        >
          <option value="ninguna">Sin intención específica</option>
          <option value="vender">Quiere vender un vehículo</option>
          <option value="comprar">Quiere comprar un vehículo</option>
          <option value="buscando">Está buscando un vehículo</option>
        </select>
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
  const [TipoNota, setTipoNota] = useState(note?.tipo_nota || "informativa");
  const [monto, setMonto] = useState(note?.monto || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;

    if (note) {
      updateNote(note.id, {
        contenido,
        tipo_nota: TipoNota || "informativa",
        id_contacto: idContacto || undefined,
        id_vehiculo: idVehiculo || undefined,
        monto: TipoNota === "gasto" ? monto : undefined,
      });
    } else {
      saveNote({
        id_usuario: user.id,
        contenido,
        tipo_nota: TipoNota || "informativa",
        id_contacto: idContacto || undefined,
        id_vehiculo: idVehiculo || undefined,
        monto: TipoNota === "gasto" ? monto : undefined,
      });
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 py-4">
      <div className="grid gap-2">
        <Label htmlFor="tipoNota">Tipo de Nota</Label>
        <Select
          value={TipoNota}
          onChange={(e) =>
            setTipoNota(e.target.value as "informativa" | "gasto")
          }
        >
          <option value="informativa">Informativa</option>
          <option value="gasto">Gasto</option>
        </Select>
        <p className="text-xs text-gray-500">
          Las notas de tipo &quot;Gasto&quot; se muestran resaltadas en rojo con
          el monto.
        </p>
      </div>
      {TipoNota === "gasto" && (
        <div className="grid gap-2">
          <Label htmlFor="monto">Monto ($)</Label>
          <Input
            id="monto"
            type="number"
            placeholder="0"
            min="0"
            step="0.01"
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
          />
        </div>
      )}
      <div className="grid gap-2">
        <Label htmlFor="contenido">Contenido</Label>
        <Textarea
          id="contenido"
          value={contenido}
          onChange={(e) => setContenido(e.target.value)}
          required
          rows={5}
          placeholder="Escribe tu nota aquí..."
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="idVehiculo">Vehículo (opcional)</Label>
        <Select
          value={idVehiculo}
          onChange={(e) => setIdVehiculo(e.target.value)}
        >
          <option value="">Sin vehículo</option>
          {getCars()
            .filter((c) => c.activo === "s" || c.estado === "disponible")
            .map((c) => (
              <option key={c.id_vehiculo} value={c.id_vehiculo}>
                {c.fabricante} {c.modelo} ({c.anio_fabricacion || c.anio || ""})
              </option>
            ))}
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="idContacto">Contacto (opcional)</Label>
        <Select
          value={idContacto}
          onChange={(e) => setIdContacto(e.target.value)}
        >
          <option value="">Sin contacto</option>
          {getContacts().map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre_completo}
            </option>
          ))}
        </Select>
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

import { cn } from "@/lib/utils";
