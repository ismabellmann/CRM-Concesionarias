"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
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
  deleteCar,
  saveContact,
  saveNote,
  updateNote,
  updateSubNote,
  venderCarro,
  devolverCarro,
  updateNoteByVehicle,
  generateUUID,
  saveTransaccion,
  updateContactEstado,
} from "@/utils/storage";
import { carsApi, contactsApi, notesApi } from "@/services/api";
import { carsApi as vehiclesApi } from "@/services/api/vehicles";
import {
  Car,
  Contact,
  Note,
  TipoCombustible,
  IntencionContacto,
  ESTADO_CONTACTO_LABELS,
  ESTADO_CONTACTO_COLORS,
  EstadoContacto,
} from "@/types";
import { toast } from "sonner";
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
  Edit,
  ShoppingCart,
  RotateCcw,
  History,
  Search,
  X,
  Image,
  Minus,
  Upload,
  FileSpreadsheet,
  ArrowUpDown,
  MoreVertical,
  Trash2,
} from "lucide-react";
import * as XLSX from "xlsx";
import { formatMoney } from "@/lib/format-number";
import { SortFilterModal } from "@/components/Modals/SortFilterModal";
import { ImageUploadModal, ImagePreviewModal } from "@/components/image-modal";
import BrochureModal from "@/components/Modals/BrochureModal";

type CategoryFilter = "todos" | "vehiculos" | "contactos" | "notas" | "vendidas";

export default function DashboardContent() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [cars, setCars] = useState<Car[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [filter, setFilter] = useState<CategoryFilter>("todos");
  const [showVendidas, setShowVendidas] = useState(false);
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

  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const [importError, setImportError] = useState("");
  const [importSuccess, setImportSuccess] = useState("");
  const [parsedVehicles, setParsedVehicles] = useState<any[]>([]);
  const [fileName, setFileName] = useState("");
  const [importSold, setImportSold] = useState(false);

  const [contactImportLoading, setContactImportLoading] = useState(false);
  const [contactImportError, setContactImportError] = useState("");
  const [contactImportSuccess, setContactImportSuccess] = useState("");
  const [parsedContacts, setParsedContacts] = useState<any[]>([]);
  const [contactFileName, setContactFileName] = useState("");
  const [importTab, setImportTab] = useState<"vehiculos" | "contactos">("vehiculos");

  const [contactDetailOpen, setContactDetailOpen] = useState(false);
  const [selectedContactForDetail, setSelectedContactForDetail] = useState<Contact | null>(null);
  const [contactCarImageIndex, setContactCarImageIndex] = useState(0);
  const [contactPreviewCar, setContactPreviewCar] = useState<Car | null>(null);
  const [carDetailOpen, setCarDetailOpen] = useState(false);
  const [selectedCarForDetail, setSelectedCarForDetail] = useState<Car | null>(null);
  const [detailImages, setDetailImages] = useState<string[]>([]);
  const [brochureModalOpen, setBrochureModalOpen] = useState(false);
  const [selectedCarForBrochure, setSelectedCarForBrochure] = useState<Car | null>(null);

  const [editingSubNote, setEditingSubNote] = useState<{
    noteId: string;
    subNoteId: string;
  } | null>(null);
  const [subNoteEditContent, setSubNoteEditContent] = useState("");

  const [sortFilterOpen, setSortFilterOpen] = useState(false);
  const [sortField, setSortField] = useState<string>("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [kmMin, setKmMin] = useState("");
  const [kmMax, setKmMax] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [apiCars, apiContacts, apiNotes] = await Promise.all([
        carsApi.getTodosAutos(),
        contactsApi.getContacts(),
        notesApi.getNotes(),
      ]);
      console.log("API Cars response:", apiCars);
      console.log("API Contacts response:", apiContacts);
      setCars(
        Array.isArray(apiCars) && apiCars.length > 0 ? apiCars : getCars(),
      );
      const filteredContacts = (Array.isArray(apiContacts) ? apiContacts : getContacts()).filter(
        (c: Contact) => c.nombre_completo !== "--- Sin Contacto ---",
      );
      setContacts(filteredContacts);
      setNotes(Array.isArray(apiNotes) ? apiNotes : getNotes());

      if (Array.isArray(apiCars)) {
        localStorage.setItem("cars", JSON.stringify(apiCars));
      }
      if (Array.isArray(apiContacts)) {
        localStorage.setItem("contacts", JSON.stringify(filteredContacts));
      }
      if (Array.isArray(apiNotes)) {
        localStorage.setItem("notes", JSON.stringify(apiNotes));
      }
    } catch (error) {
      console.error("Error loading data from API:", error);
      setCars(getCars());
      setContacts(getContacts().filter((c) => c.nombre_completo !== "--- Sin Contacto ---"));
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

  const availableCars = cars.filter(
    (c) => c.activo === "S" || (c as any).activo === "s" || c.estado === "disponible",
  );
  const soldCars = cars.filter(
    (c) => c.activo === "V" || (c as any).activo === "n" || c.estado === "vendido",
  );
  const returnedCars = cars.filter(
    (c) => c.activo === "D" || (c as any).activo === "d" || c.estado === "devuelto",
  );
  const inactiveCars = cars.filter(
    (c) => c.activo !== "S" && (c as any).activo !== "s" && !(c.estado === "disponible"),
  );

  const filteredCars = availableCars
    .filter((c) => {
      if (priceMin && parseFloat(c.precio_vidriera || "0") < parseFloat(priceMin)) return false;
      if (priceMax && parseFloat(c.precio_vidriera || "0") > parseFloat(priceMax)) return false;
      if (kmMin && parseInt(c.kilometros || "0") < parseInt(kmMin)) return false;
      if (kmMax && parseInt(c.kilometros || "0") > parseInt(kmMax)) return false;
      return true;
    })
    .sort((a, b) => {
      if (!sortField) return 0;
      let aVal = (a as any)[sortField] || "";
      let bVal = (b as any)[sortField] || "";
      if (sortField === "precio_vidriera" || sortField === "kilometros" || sortField === "anio") {
        aVal = parseFloat(String(aVal)) || 0;
        bVal = parseFloat(String(bVal)) || 0;
      }
      if (sortDirection === "asc") {
        return aVal > bVal ? 1 : -1;
      }
      return aVal < bVal ? 1 : -1;
    });

  const getCarYear = (car: Car) =>
    car.anio || parseInt(car.anio_fabricacion || "0") || 0;

  interface VehicleCsvRow {
    patente: string;
    fabricante: string;
    modelo: string;
    color: string;
    tipo_caja: number;
    precio_info: string;
    precio_vidriera: string;
    precio_cliente: string;
    tipo_combustible: string;
    tipo_consecion: string;
    kilometros: string;
    anio_fabricacion: number;
    tipos_precios: number;
    cuil_contacto?: string;
    nombre_contacto?: string;
  }

  function normalizeKey(key: string): string {
    return key
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[\s_-]+/g, "")
      .replace(/[^a-z0-9]/g, "");
  }

  function cleanNumeric(value: string | number): string {
    const str = String(value ?? "");
    if (!str) return "0";
    let cleaned = str.replace(/[^0-9.,]/g, "");
    cleaned = cleaned.replace(/\./g, "");
    cleaned = cleaned.replace(/,/g, ".");
    const num = parseFloat(cleaned);
    return isNaN(num) || num < 0 ? "0" : String(Math.floor(num));
  }

  function parseVehicleSpreadsheet(rows: Record<string, string>[]): VehicleCsvRow[] {
    return rows.map((row) => {
      const r: Record<string, string> = {};
      for (const [key, value] of Object.entries(row)) {
        r[normalizeKey(key)] = String(value ?? "");
      }
      return {
        patente: r.dominio || r.patente || "",
        fabricante: r.marca || r.fabricante || "",
        modelo: r.modelo || "",
        color: r.color || "",
        tipo_caja: (r.transmison || r.transmision || r.tipocaja || "").toLowerCase() === "automatico" ? 0 : 1,
        precio_info: cleanNumeric(r.precioinfo || r.precio_info || "0"),
        precio_vidriera: cleanNumeric(r.precioventapublico || r.ventapublico || r.preciovidriera || r.precio_vidriera || "0"),
        precio_cliente: cleanNumeric(r.precioclientevendedor || r.preciocliente || r.precio_cliente || "0"),
        tipo_combustible: r.tipocombustible || r.tipo_combustible || "nafta",
        tipo_consecion: r.tipoconsecion || r.tipoconsignacion || r.tipo_consecion || "concesionario",
        kilometros: cleanNumeric(r.kilometros || "0"),
        anio_fabricacion: parseInt(r.año || r.ano || r.anio || r.anio_fabricacion || "") || new Date().getFullYear(),
        tipos_precios: parseInt(r.tipospreciousdars || r.tiposprecio || r.tipos_precios || "") || 0,
        cuil_contacto: r.cuilcontacto || r.cuil || "",
        nombre_contacto: r.apellidoynombredelcliente || r.nombrecompleto || r.nombre || "",
      };
    });
  }

  function parseCSV(csvText: string): VehicleCsvRow[] {
    const lines = csvText.trim().split("\n");
    if (lines.length < 2) return [];
    const headers = lines[0].split(",").map((h) => h.trim());
    const jsonRows: Record<string, string>[] = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map((v) => v.trim());
      if (values.length !== headers.length) continue;
      const row: Record<string, string> = {};
      headers.forEach((header, index) => {
        row[header] = values[index];
      });
      jsonRows.push(row);
    }
    return parseVehicleSpreadsheet(jsonRows);
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setImportError("");
    setImportSuccess("");
    try {
      let vehicles: VehicleCsvRow[];
      if (file.name.endsWith(".xlsx")) {
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: "array" });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json<Record<string, string>>(sheet);
        vehicles = parseVehicleSpreadsheet(json);
      } else {
        const text = await file.text();
        vehicles = parseCSV(text);
      }
      if (vehicles.length === 0) {
        setImportError("No se encontraron vehículos en el archivo");
        return;
      }
      setParsedVehicles(vehicles);
    } catch (err) {
      setImportError("Error al leer el archivo");
    }
  };

  async function ensureContactsForImport(vehicles: VehicleCsvRow[]) {
    const existingContacts = await contactsApi.getContacts();
    const cuilToId = new Map(existingContacts.map(c => [c.cuil || "", c.id_contacto || c.id]));

    for (const v of vehicles) {
      if (!v.cuil_contacto || cuilToId.has(v.cuil_contacto)) continue;
      try {
        const newContact = await contactsApi.createContact({
          nombre_completo: v.nombre_contacto || "Sin Nombre",
          cuil: v.cuil_contacto,
          email: "",
          telefono: "",
        });
        cuilToId.set(v.cuil_contacto, newContact.id_contacto || newContact.id);
      } catch {
        const fallbackId = crypto.randomUUID?.() || "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
          const r = (Math.random() * 16) | 0;
          const v = c === "x" ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        });
        cuilToId.set(v.cuil_contacto, fallbackId);
      }
    }
    return cuilToId;
  }

  const handleImport = async () => {
    if (parsedVehicles.length === 0) return;
    setImportLoading(true);
    setImportError("");
    setImportSuccess("");
    try {
      const contactMap = await ensureContactsForImport(parsedVehicles);

      const vehiclesToImport = parsedVehicles.map((v) => ({
        ...v,
        activo: importSold ? "V" : "S",
        id_contacto: v.cuil_contacto
          ? contactMap.get(v.cuil_contacto) || null
          : null,
      }));
      const result = await vehiclesApi.registroMultiplesVehiculos(vehiclesToImport);
      const insertedCount = result.inserted?.length || 0;
      const errorCount = result.errors?.length || 0;
      if (errorCount > 0) {
        setImportError(
          `Se importaron ${insertedCount} vehículos. ${errorCount} errores: ${result.errors
            .map((e: any) => e.error)
            .join(", ")}`
        );
      } else {
        setImportSuccess(`Se importaron ${insertedCount} vehículos exitosamente`);
      }
      setParsedVehicles([]);
      setFileName("");
      loadData();
    } catch (err: any) {
      setImportError(err.message || "Error al importar vehículos");
    } finally {
      setImportLoading(false);
    }
  };

  const handleImportClose = () => {
    setImportDialogOpen(false);
    setParsedVehicles([]);
    setFileName("");
    setImportError("");
    setImportSuccess("");
    setImportSold(false);
    setParsedContacts([]);
    setContactFileName("");
    setContactImportError("");
    setContactImportSuccess("");
  };

  const handleContactFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setContactFileName(file.name);
    setContactImportError("");
    setContactImportSuccess("");
    try {
      const isExcel = /\.xlsx?$/i.test(file.name);
      const contacts = isExcel ? await parseExcelToContacts(file) : parseContactCSV(await file.text());
      if (contacts.length === 0) {
        setContactImportError("No se encontraron contactos en el archivo");
        return;
      }
      setParsedContacts(contacts);
    } catch (err) {
      setContactImportError("Error al leer el archivo");
    }
  };

  const handleContactImport = async () => {
    if (parsedContacts.length === 0) return;
    setContactImportLoading(true);
    setContactImportError("");
    setContactImportSuccess("");
    try {
      const result = await contactsApi.registroMultiplesContactos(parsedContacts);
      const insertedCount = result.inserted?.length || 0;
      const errorCount = result.errors?.length || 0;
      if (errorCount > 0) {
        setContactImportError(
          `Se importaron ${insertedCount} contactos. ${errorCount} errores: ${result.errors
            .map((e: any) => e.error)
            .join(", ")}`
        );
      } else {
        setContactImportSuccess(`Se importaron ${insertedCount} contactos exitosamente`);
      }
      setParsedContacts([]);
      setContactFileName("");
      loadData();
    } catch (err: any) {
      setContactImportError(err.message || "Error al importar contactos");
    } finally {
      setContactImportLoading(false);
    }
  };

  async function parseExcelToContacts(file: File): Promise<any[]> {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const raw: Record<string, string>[] = XLSX.utils.sheet_to_json(sheet, { defval: "" });
    const normalizeKey = (k: string) =>
      k
        .toLowerCase()
        .replace(/[\s_-]+/g, "_")
        .replace(/^_|_$/g, "");
    return raw.map((row) => {
      const r: Record<string, string> = {};
      for (const key of Object.keys(row)) {
        r[normalizeKey(key)] = String(row[key]);
      }
      return {
        nombre_completo: r.nombre_completo || "",
        email: r.email || "",
        telefono: r.telefono || "",
        cuil: r.cuil || "",
        fecha_nac: r.fecha_nac || "",
        intencion: r.intencion || "ninguna",
      };
    });
  }

  function parseContactCSV(csvText: string): any[] {
    const lines = csvText.trim().split("\n");
    if (lines.length < 2) return [];
    const headers = lines[0].split(",").map((h) => h.trim());
    const rows: any[] = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map((v) => v.trim());
      if (values.length !== headers.length) continue;
      const row: Record<string, string> = {};
      headers.forEach((header, index) => {
        row[header] = values[index];
      });
      rows.push({
        nombre_completo: row.nombre_completo || "",
        email: row.email || "",
        telefono: row.telefono || "",
        cuil: row.cuil || "",
        fecha_nac: row.fecha_nac || "",
        intencion: row.intencion || "ninguna",
      });
    }
    return rows;
  }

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

  useEffect(() => {
    const handler = (e: Event) => {
      const { type, id } = (e as CustomEvent).detail;
      if (type === "car") {
        setFilter("vehiculos");
        const car = cars.find((c) => c.id_vehiculo === id);
        if (car) {
          setSelectedCarForDetail(car);
          setCarDetailOpen(true);
        }
      } else if (type === "contact") {
        setFilter("contactos");
        const contact = contacts.find(
          (c) => c.id_contacto === id || c.id === id,
        );
        if (contact) {
          setSelectedContactForDetail(contact);
          setContactDetailOpen(true);
        }
      } else if (type === "note") {
        setFilter("notas");
        const note = notes.find((n) => n.id_nota === id || n.id === id);
        if (note) openNoteModal(note);
      }
    };
    window.addEventListener("search-select", handler);
    return () => window.removeEventListener("search-select", handler);
  }, [cars, contacts, notes]);
  const closeModal = () =>
    setModalState({ isOpen: false, type: null, data: null });

  const closeCarModal = () => setCarModalState({ isOpen: false, car: null });

  const handleSellCar = () => {
    if (!selectedCar) return;
    const user = getCurrentUser();
    if (!user) return;

    updateNoteByVehicle(selectedCar.id_vehiculo, { oculta: true });
    updateCar(selectedCar.id_vehiculo, { estado: "vendido", disponible: 1, activo: "V" });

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

    vehiclesApi.sellCar({
      id_vehiculo: selectedCar.id_vehiculo,
      id_contacto: selectedCar.id_contacto || "",
    }).catch((err) => {
      console.error("Error registrando venta en API:", err);
    });

    setSellModalOpen(false);
    setSellNotes("");
    setCarPopoverOpen(false);
    loadData();
  };

  const handleDeclareSale = () => {
    if (!selectedCarForSale) return;
    const user = getCurrentUser();
    if (!user) return;

    let contactId = selectedContactForSale
      ? (selectedContactForSale.id_contacto || selectedContactForSale.id)
      : undefined;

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
      activo: "V",
      id_contacto: contactId,
    });

    saveTransaccion({
      id_vehiculo: selectedCarForSale.id_vehiculo,
      id_usuario: user.id,
      id_contacto: contactId,
      tipo: "venta",
      notas: sellNotes,
    });

    vehiclesApi.sellCar({
      id_vehiculo: selectedCarForSale.id_vehiculo,
      id_contacto: contactId || "",
    }).catch((err) => {
      console.error("Error registrando venta en API:", err);
      toast.error("La venta se guardó localmente pero hubo un error al sincronizar con el servidor.");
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

  const handleReturnCar = (car?: Car) => {
    const target = car || selectedCar;
    if (!target) return;
    const user = getCurrentUser();
    if (!user) return;

    updateCar(target.id_vehiculo, { estado: "devuelto", disponible: 2, activo: "D" });

    const transacciones = getTransacciones();
    transacciones.push({
      id: generateUUID(),
      id_vehiculo: target.id_vehiculo,
      id_usuario: user.id,
      tipo: "devolucion",
      notas: returnNotes,
      fecha_creacion: new Date().toISOString(),
    });
    localStorage.setItem("transacciones", JSON.stringify(transacciones));

    vehiclesApi.returnCar({
      id_vehiculo: target.id_vehiculo,
      id_contacto: target.id_contacto,
      notas: returnNotes || undefined,
    }).catch((err) => {
      console.error("Error registrando devolución en API:", err);
    });

    setCarPopoverOpen(false);
    loadData();
  };

  const handleDeclareReturn = () => {
    if (!selectedCarForReturn) return;
    const user = getCurrentUser();
    if (!user) return;

    let contactId = selectedContactForReturn
      ? (selectedContactForReturn.id_contacto || selectedContactForReturn.id)
      : undefined;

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
      activo: "D",
      id_contacto: contactId,
    });

    saveTransaccion({
      id_vehiculo: selectedCarForReturn.id_vehiculo,
      id_usuario: user.id,
      id_contacto: contactId,
      tipo: "devolucion",
      notas: returnNotes,
    });

    vehiclesApi.returnCar({
      id_vehiculo: selectedCarForReturn.id_vehiculo,
      id_contacto: contactId,
      notas: returnNotes || undefined,
    }).catch((err) => {
      console.error("Error registrando devolución en API:", err);
      toast.error("La devolución se guardó localmente pero hubo un error al sincronizar con el servidor.");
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

  const handleSaveSubNoteEdit = async () => {
    if (!editingSubNote || !subNoteEditContent.trim()) return;
    const user = getCurrentUser();
    if (!user) return;

    updateSubNote(editingSubNote.noteId, editingSubNote.subNoteId, subNoteEditContent);

    try {
      await notesApi.updateNotasAgregadas({
        id_agregados: editingSubNote.subNoteId,
        contenido_nota: subNoteEditContent,
      });
    } catch (error) {
      console.error("Error updating sub-note via API:", error);
    }

    setEditingSubNote(null);
    setSubNoteEditContent("");
    loadData();
  };

  const transacciones = getTransacciones();
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const currentDay = now.getDate();
  const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

  const salesThisMonth = transacciones.filter((t) => {
    if (t.tipo !== "venta") return false;
    const d = new Date(t.fecha_creacion);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  }).length;

  const salesLastMonthSameDay = transacciones.filter((t) => {
    if (t.tipo !== "venta") return false;
    const d = new Date(t.fecha_creacion);
    return (
      d.getMonth() === lastMonth &&
      d.getFullYear() === lastMonthYear &&
      d.getDate() <= currentDay
    );
  }).length;

  const salesChangePercent =
    salesLastMonthSameDay > 0
      ? ((salesThisMonth - salesLastMonthSameDay) / salesLastMonthSameDay) * 100
      : salesThisMonth > 0
        ? 100
        : 0;

  if (!mounted) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-gray-500">Cargando...</div>
      </div>
    );
  }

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
              ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500 dark:bg-blue-900/20"
              : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-dark",
          )}
        >
          <div className="flex items-center justify-center">
            <p className="text-sm font-medium text-gray-500">Vista general</p>
          </div>
        </button>

        <button
          onClick={() => setFilter("vehiculos")}
          className={cn(
            "rounded-xl border p-4 transition-all hover:shadow-md",
            filter === "vehiculos"
              ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500 dark:bg-blue-900/20"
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
              ? "border-green-500 bg-green-50 ring-2 ring-green-500 dark:bg-green-900/20"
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
              ? "border-purple-500 bg-purple-50 ring-2 ring-purple-500 dark:bg-purple-900/20"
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

        <div className="rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-700 dark:text-green-400">
                Vendidos este mes
              </p>
              <p className="text-2xl font-bold text-green-800 dark:text-green-300">
                {salesThisMonth}
              </p>
              <p className={`mt-1 text-xs font-medium ${salesChangePercent >= 0 ? "text-green-600" : "text-red-500"}`}>
                {salesChangePercent >= 0 ? "↑" : "↓"} {Math.abs(salesChangePercent).toFixed(1)}% vs. mes anterior
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
              <ShoppingCart className="size-5 text-green-600" />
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
        <Button
          variant="outline"
          className="gap-2 border-gray-300 text-gray-600 hover:bg-gray-50"
          onClick={() => setImportDialogOpen(true)}
        >
          <Upload className="size-4" />
          <span>Importar</span>
        </Button>
      </div>

      <SortFilterModal
        isOpen={sortFilterOpen}
        onClose={() => setSortFilterOpen(false)}
        type="vehiculos"
        currentSort={sortField}
        currentDirection={sortDirection}
        onViewChange={() => {}}
        onSortChange={(field, direction) => {
          setSortField(field);
          setSortDirection(direction);
        }}
        showVendidas={showVendidas}
        onShowVendidasChange={setShowVendidas}
      />

      {(filter === "todos" || filter === "vehiculos") &&
        filteredCars.length > 0 && (
          <div className="mt-8">
            <div className="mb-4 flex items-center gap-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Vehículos Disponibles ({availableCars.length})
              </h2>
              <Button
                variant="outline"
                size="sm"
                className="gap-2 border-gray-300 text-gray-600 hover:bg-gray-50"
                onClick={() => setSortFilterOpen(true)}
              >
                <ArrowUpDown className="size-4" />
                <span>Filtrar</span>
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {filteredCars.map((car) => (
                <Card key={car.id_vehiculo} className="p-4 hover:shadow-lg">
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={async () => {
                        setSelectedCarForDetail(car);
                        setCarDetailOpen(true);
                        setPreviewImageIndex(0);
                        try {
                          const token = localStorage.getItem("authToken");
                          const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://192.168.0.166:3400/api";
                          const res = await fetch(`${apiBase}/inv/vehiculo/${car.id_vehiculo}/imagenes`, {
                            headers: { ...(token && { Authorization: `Bearer ${token}` }) },
                          });
                          if (res.ok) {
                            const data = await res.json();
                            setDetailImages((data.imagenes || []).map((img: { url: string }) => img.url));
                          }
                        } catch (e) {
                          console.error("Error fetching detail images:", e);
                        }
                      }}
                    >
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
                          {Number(car.tipos_precios ?? 1) === 0 ? "U$D" : "AR$"}{" "}
                          {Number(car.precio_vidriera || 0).toLocaleString("es-AR")}
                        </span>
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
                    <div className="flex shrink-0 flex-col items-center gap-2">
                      {car.imagenes ? (
                        <div
                          className="h-16 w-24 shrink-0 overflow-hidden rounded-md border cursor-pointer"
                          onClick={() => {
                            setSelectedCarForImages(car);
                            setPreviewImageIndex(0);
                            setImagePreviewOpen(true);
                          }}
                        >
                          <img
                            src={(() => {
                              const url = Array.isArray(car.imagenes) ? car.imagenes[0] : car.imagenes;
                              try {
                                const parsed = new URL(url);
                                return parsed.pathname + parsed.search;
                              } catch { return url; }
                            })()}
                            alt="Vista previa"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                          <CarIcon className="size-8 text-blue-600" />
                        </div>
                      )}
                      <Popover
                        open={carPopoverOpen && selectedCar?.id_vehiculo === car.id_vehiculo}
                        onOpenChange={(open) => {
                          setCarPopoverOpen(open);
                          setSelectedCar(open ? car : null);
                        }}
                      >
                        <PopoverTrigger asChild>
                          <button className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-gray-100 dark:hover:bg-gray-800">
                            <MoreVertical className="size-4 text-gray-400" />
                          </button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-48">
                          <div className="flex flex-col gap-1">
                            <button
                              onClick={() => openCarModal(car)}
                              className="flex items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                              <Edit className="size-4" />
                              Editar información
                            </button>
                            <button
                              onClick={() => {
                                setSelectedCarForImages(car);
                                setImageModalOpen(true);
                              }}
                              className="flex items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                              <Image className="size-4" />
                              Administrar imágenes
                            </button>
                            <button
                              onClick={() => openNoteModal(null, car.id_vehiculo, undefined)}
                              className="flex items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                              <FileText className="size-4" />
                              Agregar nota
                            </button>
                            <button
                              onClick={() => {
                                setSelectedCarForBrochure(car);
                                setBrochureModalOpen(true);
                              }}
                              className="flex items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                              <FileText className="size-4" />
                              Generar Folleto
                            </button>
                            <button
                              onClick={() => {
                                setSelectedCarForSale(car);
                                setSellModalOpen(true);
                              }}
                              className="flex items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                              <ShoppingCart className="size-4" />
                              Marcar como vendido
                            </button>
                            <button
                              onClick={() => handleReturnCar(car)}
                              className="flex items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                              <RotateCcw className="size-4" />
                              Devolver al propietario
                            </button>
                            <hr className="my-1 border-gray-200 dark:border-gray-700" />
                            <button
                              onClick={async () => {
                                if (!window.confirm("¿Está seguro de que desea eliminar este vehículo? Esta acción es reversible (soft-delete).")) return;
                                try {
                                  await carsApi.eliminarVehiculo(car.id_vehiculo);
                                } catch (error) {
                                  console.error("Error deleting vehicle via API:", error);
                                }
                                deleteCar(car.id_vehiculo);
                                setCarPopoverOpen(false);
                                loadData();
                              }}
                              className="flex items-center gap-2 rounded px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                            >
                              <Trash2 className="size-4" />
                              Eliminar vehículo
                            </button>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

      {(filter === "todos" || filter === "contactos") &&
        contacts.length > 0 && (
          <div className="mt-8">
            <div className="mb-4 flex items-center gap-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Contactos
              </h2>
              <Button
                variant="outline"
                size="sm"
                className="gap-2 border-gray-300 text-gray-600 hover:bg-gray-50"
                onClick={() => setSortFilterOpen(true)}
              >
                <ArrowUpDown className="size-4" />
                <span>Filtrar</span>
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {contacts.map((contact) => (
                <Card
                  key={contact.id_contacto || contact.id}
                  className="cursor-pointer p-4 hover:shadow-lg"
                  onClick={() => {
                    setSelectedContactForDetail(contact);
                    setContactDetailOpen(true);
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                      <span className="text-sm font-medium text-green-600">
                        {contact.nombre_completo.charAt(0)}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {contact.nombre_completo}
                        </p>
                        {contact.estado_contacto !== undefined && ESTADO_CONTACTO_LABELS[contact.estado_contacto as EstadoContacto] && (
                          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium leading-tight ${
                            ESTADO_CONTACTO_COLORS[contact.estado_contacto as EstadoContacto]
                          }`}>
                            {ESTADO_CONTACTO_LABELS[contact.estado_contacto as EstadoContacto]}
                          </span>
                        )}
                      </div>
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
                      onClick={(e) => {
                        e.stopPropagation();
                        openContactModal(contact);
                      }}
                      className="text-green-600"
                    >
                      Editar
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        openNoteModal(null, undefined, contact.id_contacto || contact.id);
                      }}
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

      <Dialog open={contactDetailOpen} onOpenChange={setContactDetailOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{selectedContactForDetail?.nombre_completo}</DialogTitle>
          </DialogHeader>
          {selectedContactForDetail && (
            <div className="space-y-6 py-4">
              <div className="rounded-lg border bg-gray-50 p-4">
                <h3 className="mb-2 text-sm font-semibold text-gray-500 uppercase tracking-wide">Información</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-400">Email</p>
                    <p className="font-medium">{selectedContactForDetail.email}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Teléfono</p>
                    <p className="font-medium">{selectedContactForDetail.telefono}</p>
                  </div>
                  {selectedContactForDetail.cuil && (
                    <div>
                      <p className="text-gray-400">CUIL</p>
                      <p className="font-medium">{selectedContactForDetail.cuil}</p>
                    </div>
                  )}
                  {selectedContactForDetail.fecha_nac && (
                    <div>
                      <p className="text-gray-400">Fecha de Nac.</p>
                      <p className="font-medium">
                        {new Date(selectedContactForDetail.fecha_nac).toLocaleDateString("es-AR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          timeZone: "UTC",
                        })}
                      </p>
                    </div>
                  )}
                  {selectedContactForDetail.intencion && selectedContactForDetail.intencion !== "ninguna" && (
                    <div>
                      <p className="text-gray-400">Intención</p>
                      <p className="font-medium capitalize">{selectedContactForDetail.intencion}</p>
                    </div>
                  )}

                  <div className="col-span-2">
                    <p className="mb-1 text-gray-400">Estado</p>
                    <div className="flex gap-2">
                      {([0, 1, 2] as EstadoContacto[]).map((val) => (
                        <button
                          key={val}
                          onClick={async () => {
                            const contactId = selectedContactForDetail.id_contacto || selectedContactForDetail.id;
                            const prevVal = selectedContactForDetail.estado_contacto;
                            updateContactEstado(contactId, val);
                            setSelectedContactForDetail({
                              ...selectedContactForDetail,
                              estado_contacto: val,
                            });
                            setContacts((prev) =>
                              prev.map((c) =>
                                (c.id_contacto || c.id) === contactId
                                  ? { ...c, estado_contacto: val }
                                  : c,
                              ),
                            );
                            try {
                              await contactsApi.updateEstadoContacto(contactId, val);
                            } catch {
                              toast.error("No se pudo actualizar el estado del contacto");
                              updateContactEstado(contactId, prevVal !== undefined ? prevVal : "");
                              setSelectedContactForDetail({
                                ...selectedContactForDetail,
                                estado_contacto: prevVal,
                              });
                              setContacts((prev) =>
                                prev.map((c) =>
                                  (c.id_contacto || c.id) === contactId
                                    ? { ...c, estado_contacto: prevVal }
                                    : c,
                                ),
                              );
                            }
                          }}
                          className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                            (selectedContactForDetail.estado_contacto ?? -1) === val
                              ? ESTADO_CONTACTO_COLORS[val]
                              : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                          }`}
                        >
                          {ESTADO_CONTACTO_LABELS[val]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-500 uppercase tracking-wide">
                  Vehículos vinculados
                </h3>
                {(() => {
                  const contactId = selectedContactForDetail.id_contacto || selectedContactForDetail.id;
                  const linkedCars = cars.filter((c) => c.id_contacto === contactId);
                  if (linkedCars.length === 0) {
                    return <p className="text-sm text-gray-400">Sin vehículos vinculados</p>;
                  }
                  return (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {linkedCars.map((car) => (
                        <div key={car.id_vehiculo} className="flex items-center justify-between rounded-md border p-3 gap-3">
                          {car.imagenes ? (
                            <div
                              className="h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-md border"
                              onClick={() => {
                                setSelectedCarForImages(car);
                                setPreviewImageIndex(0);
                                setImagePreviewOpen(true);
                              }}
                            >
                              <img
                                src={(() => {
                                  const url = Array.isArray(car.imagenes) ? car.imagenes[0] : car.imagenes;
                                  try {
                                    const parsed = new URL(url);
                                    return parsed.pathname + parsed.search;
                                  } catch { return url; }
                                })()}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            </div>
                          ) : (
                            <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-md bg-gray-100">
                              <CarIcon className="size-5 text-gray-400" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm">{car.fabricante} {car.modelo}</p>
                            <p className="text-xs text-gray-500">{car.patente} • {car.kilometros} km • {getCarYear(car)}</p>
                          </div>
                          <span className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${
                            car.activo === "S" || (car as any).activo === "s"
                              ? "bg-green-100 text-green-700"
                              : car.activo === "V" || (car as any).activo === "n"
                                ? "bg-red-100 text-red-700"
                                : "bg-orange-100 text-orange-700"
                          }`}
                            >
                              {car.activo === "S" || (car as any).activo === "s"
                                ? "Disponible"
                                : car.activo === "V" || (car as any).activo === "n"
                                  ? "Vendido"
                                  : "Devuelto"}
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-500 uppercase tracking-wide">
                  Notas
                </h3>
                {(() => {
                  const contactId = selectedContactForDetail.id_contacto || selectedContactForDetail.id;
                  const linkedNotes = notes.filter((n) => (n.id_contacto === contactId) && !n.oculta);
                  if (linkedNotes.length === 0) {
                    return <p className="text-sm text-gray-400">Sin notas</p>;
                  }
                  return (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {linkedNotes.map((note) => (
                        <div
                          key={note.id_nota || note.id}
                          className="cursor-pointer rounded-md border bg-gray-50 p-3 hover:bg-gray-100"
                          onClick={() => openNoteModal(note)}
                        >
                          <p className="text-sm text-gray-700">{(note.contenido_nota || note.contenido)}</p>
                          {note.notas_agregadas && note.notas_agregadas.length > 0 && (
                            <div className="mt-2 space-y-1 border-l-2 border-purple-200 pl-2">
                              {note.notas_agregadas.map((sub, idx) => {
                                const isEditing =
                                  editingSubNote?.noteId === (note.id_nota || note.id) &&
                                  editingSubNote?.subNoteId === sub.id_agregados;
                                return (
                                  <div key={idx} className="flex items-start gap-1">
                                    {isEditing ? (
                                      <div className="flex-1 space-y-1">
                                        <textarea
                                          value={subNoteEditContent}
                                          onChange={(e) => setSubNoteEditContent(e.target.value)}
                                          rows={2}
                                          className="w-full rounded border border-gray-300 px-2 py-1 text-xs outline-none focus:border-purple-500 dark:border-gray-600 dark:bg-dark-2 dark:text-white"
                                        />
                                        <div className="flex gap-1">
                                          <button onClick={handleSaveSubNoteEdit} className="rounded bg-purple-600 px-1.5 py-0.5 text-xs text-white hover:bg-purple-700">Guardar</button>
                                          <button onClick={() => setEditingSubNote(null)} className="rounded border border-gray-300 px-1.5 py-0.5 text-xs text-gray-600 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-400">Cancelar</button>
                                        </div>
                                      </div>
                                    ) : (
                                      <>
                                        <p className="flex-1 text-xs text-gray-500">{sub.contenido_nota}</p>
                                        <button
                                          onClick={() => {
                                            setEditingSubNote({ noteId: note.id_nota || note.id, subNoteId: sub.id_agregados });
                                            setSubNoteEditContent(sub.contenido_nota);
                                          }}
                                          className="shrink-0 rounded p-0.5 text-gray-400 hover:text-purple-600"
                                          title="Editar apéndice"
                                        >
                                          <svg className="size-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                          </svg>
                                        </button>
                                      </>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                          <p className="mt-1 text-xs text-gray-400">
                            {new Date(note.fecha_creacion).toLocaleString("es-AR", {
                              day: "2-digit", month: "2-digit", year: "numeric",
                              timeZone: "America/Argentina/Buenos_Aires",
                            })}
                          </p>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setContactDetailOpen(false);
                setSelectedContactForDetail(null);
              }}
            >
              Cerrar
            </Button>
            {selectedContactForDetail && (
              <Button
                onClick={() => {
                  setContactDetailOpen(false);
                  openNoteModal(null, undefined, selectedContactForDetail.id_contacto || selectedContactForDetail.id);
                }}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <FileText className="mr-1 size-4" />
                Agregar Nota
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={carDetailOpen} onOpenChange={(open) => {
        setCarDetailOpen(open);
        if (!open) {
          setPreviewImageIndex(0);
          setDetailImages([]);
        }
      }}>
        <DialogContent className="sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle>
              {selectedCarForDetail?.fabricante} {selectedCarForDetail?.modelo}
            </DialogTitle>
          </DialogHeader>
          {selectedCarForDetail && (
            <div className="py-4">
              {detailImages.length > 0 && (
                <div className="relative mb-4 -mx-6 -mt-2">
                  <img
                    src={detailImages[previewImageIndex]}
                    alt="Vehículo"
                    className="h-64 w-full object-cover"
                  />
                  {detailImages.length > 1 && (
                    <>
                      <button
                        onClick={() => setPreviewImageIndex(
                          (prev) => (prev - 1 + detailImages.length) % detailImages.length
                        )}
                        className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                      >
                        <svg className="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                      </button>
                      <button
                        onClick={() => setPreviewImageIndex(
                          (prev) => (prev + 1) % detailImages.length
                        )}
                        className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                      >
                        <svg className="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                      </button>
                      <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">
                        {previewImageIndex + 1}/{detailImages.length}
                      </span>
                    </>
                  )}
                </div>
              )}
              <div className="flex gap-6">
                <div className="w-64 shrink-0">
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-gray-400">Patente</span>
                      <span className="font-medium">{selectedCarForDetail.patente}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-gray-400">Año</span>
                      <span className="font-medium">{getCarYear(selectedCarForDetail)}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-gray-400">Color</span>
                      <span className="font-medium">{selectedCarForDetail.color}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-gray-400">Kilómetros</span>
                      <span className="font-medium">{selectedCarForDetail.kilometros} km</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-gray-400">Caja</span>
                      <span className="font-medium capitalize">{selectedCarForDetail.tipo_caja === "automatico" ? "Automático" : "Manual"}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-gray-400">Precio</span>
                      <span className="font-bold text-green-600">
                        {Number(selectedCarForDetail.tipos_precios ?? 1) === 0 ? "U$D" : "AR$"}{" "}
                        {Number(selectedCarForDetail.precio_vidriera || 0).toLocaleString("es-AR")}
                      </span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-gray-400">Titular</span>
                      <span
                        className="cursor-pointer font-medium text-blue-600 hover:text-blue-800 hover:underline"
                        onClick={() => {
                          const owner = contacts.find(
                            (c) =>
                              c.id_contacto === selectedCarForDetail.id_contacto ||
                              c.id === selectedCarForDetail.id_contacto,
                          );
                          if (owner) {
                            setCarDetailOpen(false);
                            setSelectedContactForDetail(owner);
                            setContactDetailOpen(true);
                          }
                        }}
                      >
                        {(() => {
                          const owner = contacts.find(
                            (c) =>
                              c.id_contacto === selectedCarForDetail.id_contacto ||
                              c.id === selectedCarForDetail.id_contacto,
                          );
                          return owner?.nombre_completo || "—";
                        })()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Notas</h3>
                    <button
                      onClick={() => {
                        setCarDetailOpen(false);
                        openNoteModal(null, selectedCarForDetail.id_vehiculo, undefined);
                      }}
                      className="text-xs font-medium text-purple-600 hover:text-purple-700"
                    >
                      + Agregar
                    </button>
                  </div>
                  <div className="h-72 space-y-3 overflow-y-auto pr-1">
                    {(() => {
                      const vehicleNotes = notes
                        .filter((n) => n.id_vehiculo === selectedCarForDetail.id_vehiculo && !n.oculta)
                        .sort((a, b) => new Date(b.fecha_creacion).getTime() - new Date(a.fecha_creacion).getTime());
                      if (vehicleNotes.length === 0) {
                        return <p className="text-sm text-gray-400">Sin notas</p>;
                      }
                      return vehicleNotes.map((note) => (
                        <div
                          key={note.id_nota || note.id}
                          className="cursor-pointer border-b border-gray-200 py-2 last:border-b-0 hover:bg-gray-50/50"
                          onClick={() => openNoteModal(note)}
                        >
                          <p className="text-sm text-gray-700">{note.contenido_nota || note.contenido}</p>
                          {note.notas_agregadas && note.notas_agregadas.length > 0 && (
                            <div className="mt-1 space-y-0.5 border-l-2 border-purple-200 pl-2">
                              {note.notas_agregadas.map((sub, idx) => {
                                const isEditing =
                                  editingSubNote?.noteId === (note.id_nota || note.id) &&
                                  editingSubNote?.subNoteId === sub.id_agregados;
                                return (
                                  <div key={idx} className="flex items-start gap-1">
                                    {isEditing ? (
                                      <div className="flex-1 space-y-1">
                                        <textarea
                                          value={subNoteEditContent}
                                          onChange={(e) => setSubNoteEditContent(e.target.value)}
                                          rows={2}
                                          className="w-full rounded border border-gray-300 px-2 py-1 text-xs outline-none focus:border-purple-500 dark:border-gray-600 dark:bg-dark-2 dark:text-white"
                                        />
                                        <div className="flex gap-1">
                                          <button onClick={handleSaveSubNoteEdit} className="rounded bg-purple-600 px-1.5 py-0.5 text-xs text-white hover:bg-purple-700">Guardar</button>
                                          <button onClick={() => setEditingSubNote(null)} className="rounded border border-gray-300 px-1.5 py-0.5 text-xs text-gray-600 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-400">Cancelar</button>
                                        </div>
                                      </div>
                                    ) : (
                                      <>
                                        <p className="flex-1 text-xs text-gray-500">{sub.contenido_nota}</p>
                                        <button
                                          onClick={() => {
                                            setEditingSubNote({ noteId: note.id_nota || note.id, subNoteId: sub.id_agregados });
                                            setSubNoteEditContent(sub.contenido_nota);
                                          }}
                                          className="shrink-0 rounded p-0.5 text-gray-400 hover:text-purple-600"
                                          title="Editar apéndice"
                                        >
                                          <svg className="size-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                          </svg>
                                        </button>
                                      </>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                          <p className="mt-0.5 text-xs text-gray-400">
                            {new Date(note.fecha_creacion).toLocaleString("es-AR", {
                              day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
                              timeZone: "America/Argentina/Buenos_Aires",
                            })}
                          </p>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setCarDetailOpen(false)}>
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {(filter === "todos" || filter === "vehiculos") && showVendidas && inactiveCars.length > 0 && (
          <div className="mt-8">
            <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
              Vehículos Vendidos y Devueltos ({inactiveCars.length})
            </h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {inactiveCars.map((car) => (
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
                      <div className="flex items-start justify-between gap-4">
                        <div
                          className="flex-1 min-w-0 cursor-pointer"
                          onClick={async () => {
                            setSelectedCarForDetail(car);
                            setCarDetailOpen(true);
                            setPreviewImageIndex(0);
                            try {
                              const token = localStorage.getItem("authToken");
                              const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://192.168.0.166:3400/api";
                              const res = await fetch(`${apiBase}/inv/vehiculo/${car.id_vehiculo}/imagenes`, {
                                headers: { ...(token && { Authorization: `Bearer ${token}` }) },
                              });
                              if (res.ok) {
                                const data = await res.json();
                                setDetailImages((data.imagenes || []).map((img: { url: string }) => img.url));
                              }
                            } catch (e) {
                              console.error("Error fetching detail images:", e);
                            }
                          }}
                        >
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
                              {Number(car.tipos_precios ?? 1) === 0 ? "U$D" : "AR$"}{" "}
                              {Number(car.precio_vidriera || 0).toLocaleString("es-AR")}
                            </span>
                            {getCarGastos(car.id_vehiculo) > 0 && (
                              <span className="text-grey-300 flex items-center gap-1 text-sm">
                                <Minus className="size-3" />
                                {formatMoney(
                                  getCarGastos(car.id_vehiculo).toString(),
                                )}
                              </span>
                            )}
                            <span className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${
                              (car as any).activo === "V" || (car as any).activo === "n" || car.estado === "vendido"
                                ? "bg-red-100 text-red-700"
                                : "bg-orange-100 text-orange-700"
                            }`}
                            >
                              {(car as any).activo === "V" || (car as any).activo === "n" || car.estado === "vendido"
                                ? "Vendido"
                                : "Devuelto"}
                            </span>
                          </div>
                        </div>
                        <div className="flex shrink-0 flex-col items-center gap-2">
                          {car.imagenes ? (
                            <div
                              className="h-16 w-24 shrink-0 overflow-hidden rounded-md border cursor-pointer"
                              onClick={() => {
                                setSelectedCarForImages(car);
                                setPreviewImageIndex(0);
                                setImagePreviewOpen(true);
                              }}
                            >
                              <img
                                src={(() => {
                                  const url = Array.isArray(car.imagenes) ? car.imagenes[0] : car.imagenes;
                                  try {
                                    const parsed = new URL(url);
                                    return parsed.pathname + parsed.search;
                                  } catch { return url; }
                                })()}
                                alt="Vista previa"
                                className="h-full w-full object-cover"
                              />
                            </div>
                          ) : (
                            <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-md bg-gray-100">
                              <CarIcon className="size-5 text-gray-400" />
                            </div>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCar(car);
                              setCarModalState({
                                isOpen: true,
                                car: car,
                              });
                            }}
                          >
                            <Edit className="size-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </PopoverTrigger>
                  <PopoverContent>
                    <div className="flex flex-col gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedCar(car);
                          setCarModalState({
                            isOpen: true,
                            car: car,
                          });
                        }}
                      >
                        <Edit className="size-4" />
                        Editar
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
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
                    key={note.id_nota || note.id}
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
                      {note.contenido_nota || note.contenido}
                    </p>

                    {note.notas_agregadas && note.notas_agregadas.length > 0 && (
                      <div className="ml-4 mt-3 space-y-2 border-l-2 border-purple-200 pl-3">
                        {note.notas_agregadas.map((sub, idx) => {
                          const isEditing =
                            editingSubNote?.noteId === (note.id_nota || note.id) &&
                            editingSubNote?.subNoteId === sub.id_agregados;
                          return (
                            <div key={idx} className="rounded-md bg-purple-50 p-2 dark:bg-purple-900/10">
                              {isEditing ? (
                                <div className="space-y-2">
                                  <textarea
                                    value={subNoteEditContent}
                                    onChange={(e) => setSubNoteEditContent(e.target.value)}
                                    rows={3}
                                    className="w-full rounded border border-gray-300 px-2 py-1 text-sm outline-none focus:border-purple-500 dark:border-gray-600 dark:bg-dark-2 dark:text-white"
                                  />
                                  <div className="flex gap-2">
                                    <button
                                      onClick={handleSaveSubNoteEdit}
                                      className="rounded bg-purple-600 px-2 py-1 text-xs text-white hover:bg-purple-700"
                                    >
                                      Guardar
                                    </button>
                                    <button
                                      onClick={() => setEditingSubNote(null)}
                                      className="rounded border border-gray-300 px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-400"
                                    >
                                      Cancelar
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex-1">
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                      {sub.contenido_nota}
                                    </p>
                                    <p className="mt-1 text-xs text-gray-400">
                                      {new Date(sub.fecha_creacion).toLocaleString("es-AR", {
                                        day: "2-digit",
                                        month: "2-digit",
                                        year: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                        timeZone: "America/Argentina/Buenos_Aires",
                                      })}
                                    </p>
                                  </div>
                                  <button
                                    onClick={() => {
                                      setEditingSubNote({
                                        noteId: note.id_nota || note.id,
                                        subNoteId: sub.id_agregados,
                                      });
                                      setSubNoteEditContent(sub.contenido_nota);
                                    }}
                                    className="shrink-0 rounded p-1 text-gray-400 hover:bg-purple-100 hover:text-purple-600"
                                    title="Editar apéndice"
                                  >
                                    <svg className="size-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="mt-2 flex items-center justify-between">
                      <p className="text-xs text-gray-400">
                        Creada:{" "}
                        {new Date(note.fecha_creacion).toLocaleString("es-AR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "America/Argentina/Buenos_Aires",
                        })}
                        {note.fecha_modificacion && note.fecha_modificacion !== note.fecha_creacion && (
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
                                timeZone: "America/Argentina/Buenos_Aires",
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
            onSaved={loadData}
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
                {filteredCars.map((car) => (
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
                            key={contact.id_contacto || contact.id}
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
                            key={contact.id_contacto || contact.id}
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

      <Dialog open={importDialogOpen} onOpenChange={handleImportClose}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSpreadsheet className="size-5" />
              Importar Datos
            </DialogTitle>
          </DialogHeader>

          <div className="w-full">
            <div className="inline-flex h-10 items-center justify-center rounded-md bg-gray-200 p-1 text-gray-600 dark:bg-dark-2 dark:text-gray-400 w-full">
              <button
                type="button"
                className={`inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium flex-1 transition-all ${
                  importTab === "vehiculos"
                    ? "bg-white text-gray-900 shadow-sm dark:bg-dark-3 dark:text-white"
                    : "hover:bg-gray-300/50 dark:hover:bg-dark-4/50"
                }`}
                onClick={() => setImportTab("vehiculos")}
              >
                Vehículos
              </button>
              <button
                type="button"
                className={`inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium flex-1 transition-all ${
                  importTab === "contactos"
                    ? "bg-white text-gray-900 shadow-sm dark:bg-dark-3 dark:text-white"
                    : "hover:bg-gray-300/50 dark:hover:bg-dark-4/50"
                }`}
                onClick={() => setImportTab("contactos")}
              >
                Contactos
              </button>
            </div>

            {importTab === "vehiculos" && (
              <div className="space-y-4 mt-4">
                <div className="flex items-center justify-between gap-2">
                  <a
                    href="/plantilla_vehiculos.csv"
                    download
                    className="text-sm text-primary hover:underline"
                  >
                    Descargar plantilla vehículos
                  </a>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={importSold}
                      onChange={(e) => setImportSold(e.target.checked)}
                      className="rounded border-gray-3"
                    />
                    Vehículos vendidos
                  </label>
                </div>

                <div className="relative block w-full rounded-xl border border-dashed border-gray-4 bg-gray-2 hover:border-primary dark:border-dark-3 dark:bg-dark-2">
                  <input
                    type="file"
                    id="csvFileImport"
                    accept=".csv,.xlsx"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full cursor-pointer opacity-0"
                  />

                  <label
                    htmlFor="csvFileImport"
                    className="flex cursor-pointer flex-col items-center justify-center p-6"
                  >
                    <Upload className="mb-2 size-8 text-gray-4" />
                    <p className="text-sm font-medium">
                      <span className="text-primary">hacé clic para subir</span> o arrastrá
                      y soltá
                    </p>
                    <p className="text-xs text-gray-4">CSV (máx. 5 MB)</p>
                  </label>
                </div>

                {fileName && (
                  <div className="rounded-lg bg-gray-2 p-3 dark:bg-dark-2">
                    <p className="text-sm font-medium">
                      Archivo: <span className="text-primary">{fileName}</span>
                    </p>
                    <p className="text-sm text-gray-5">
                      Vehículos detectados: {parsedVehicles.length}
                    </p>
                  </div>
                )}

                {parsedVehicles.length > 0 && (
                  <div className="max-h-40 overflow-auto rounded-lg border border-gray-3 text-sm dark:border-dark-3">
                    <table className="w-full">
                      <thead className="bg-gray-2 dark:bg-dark-2">
                        <tr>
                          <th className="px-2 py-1 text-left">Patente</th>
                          <th className="px-2 py-1 text-left">Fabricante</th>
                          <th className="px-2 py-1 text-left">Modelo</th>
                        </tr>
                      </thead>
                      <tbody>
                        {parsedVehicles.slice(0, 5).map((v, i) => (
                          <tr
                            key={i}
                            className="border-t border-gray-3 dark:border-dark-3"
                          >
                            <td className="px-2 py-1">{v.patente}</td>
                            <td className="px-2 py-1">{v.fabricante}</td>
                            <td className="px-2 py-1">{v.modelo}</td>
                          </tr>
                        ))}
                        {parsedVehicles.length > 5 && (
                          <tr>
                            <td
                              colSpan={3}
                              className="px-2 py-1 text-center text-gray-4"
                            >
                              ...y {parsedVehicles.length - 5} más
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {importError && (
                  <div className="rounded bg-red-1 p-3 text-sm text-red-2 dark:bg-red-dark-1">
                    {importError}
                  </div>
                )}

                {importSuccess && (
                  <div className="rounded bg-green-1 p-3 text-sm text-green-2 dark:bg-green-dark-1">
                    {importSuccess}
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  <Button variant="secondary" onClick={handleImportClose}>
                    Cerrar
                  </Button>
                  <Button
                    onClick={handleImport}
                    disabled={importLoading || parsedVehicles.length === 0}
                  >
                    {importLoading
                      ? "Importando..."
                      : `Importar ${parsedVehicles.length} vehículos`}
                  </Button>
                </div>
              </div>
            )}

            {importTab === "contactos" && (
              <div className="space-y-4 mt-4">
                <div className="flex items-center justify-between gap-2">
                  <a
                    href="/plantilla_contactos.csv"
                    download
                    className="text-sm text-primary hover:underline"
                  >
                    Descargar plantilla contactos
                  </a>
                </div>

                <div className="relative block w-full rounded-xl border border-dashed border-gray-4 bg-gray-2 hover:border-primary dark:border-dark-3 dark:bg-dark-2">
                  <input
                    type="file"
                    id="csvFileContactosImport"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleContactFileChange}
                    className="absolute inset-0 w-full cursor-pointer opacity-0"
                  />

                  <label
                    htmlFor="csvFileContactosImport"
                    className="flex cursor-pointer flex-col items-center justify-center p-6"
                  >
                    <Upload className="mb-2 size-8 text-gray-4" />
                    <p className="text-sm font-medium">
                      <span className="text-primary">hacé clic para subir</span> o arrastrá
                      y soltá
                    </p>
                    <p className="text-xs text-gray-4">CSV o Excel (.xlsx)</p>
                  </label>
                </div>

                {contactFileName && (
                  <div className="rounded-lg bg-gray-2 p-3 dark:bg-dark-2">
                    <p className="text-sm font-medium">
                      Archivo: <span className="text-primary">{contactFileName}</span>
                    </p>
                    <p className="text-sm text-gray-5">
                      Contactos detectados: {parsedContacts.length}
                    </p>
                  </div>
                )}

                {parsedContacts.length > 0 && (
                  <div className="max-h-40 overflow-auto rounded-lg border border-gray-3 text-sm dark:border-dark-3">
                    <table className="w-full">
                      <thead className="bg-gray-2 dark:bg-dark-2">
                        <tr>
                          <th className="px-2 py-1 text-left">Nombre</th>
                          <th className="px-2 py-1 text-left">Email</th>
                          <th className="px-2 py-1 text-left">Teléfono</th>
                        </tr>
                      </thead>
                      <tbody>
                        {parsedContacts.slice(0, 5).map((c, i) => (
                          <tr
                            key={i}
                            className="border-t border-gray-3 dark:border-dark-3"
                          >
                            <td className="px-2 py-1">{c.nombre_completo}</td>
                            <td className="px-2 py-1">{c.email}</td>
                            <td className="px-2 py-1">{c.telefono}</td>
                          </tr>
                        ))}
                        {parsedContacts.length > 5 && (
                          <tr>
                            <td
                              colSpan={3}
                              className="px-2 py-1 text-center text-gray-4"
                            >
                              ...y {parsedContacts.length - 5} más
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {contactImportError && (
                  <div className="rounded bg-red-1 p-3 text-sm text-red-2 dark:bg-red-dark-1">
                    {contactImportError}
                  </div>
                )}

                {contactImportSuccess && (
                  <div className="rounded bg-green-1 p-3 text-sm text-green-2 dark:bg-green-dark-1">
                    {contactImportSuccess}
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  <Button variant="secondary" onClick={handleImportClose}>
                    Cerrar
                  </Button>
                  <Button
                    onClick={handleContactImport}
                    disabled={contactImportLoading || parsedContacts.length === 0}
                  >
                    {contactImportLoading
                      ? "Importando..."
                      : `Importar ${parsedContacts.length} contactos`}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <ImageUploadModal
        open={imageModalOpen}
        onOpenChange={(open) => {
          setImageModalOpen(open);
          if (!open) setPreviewImageIndex(0);
        }}
        carId={selectedCarForImages?.id_vehiculo || ""}
        imagenes={(() => {
          const raw = selectedCarForImages?.imagenes;
          const urls = Array.isArray(raw) ? raw : raw ? [raw] : [];
          return urls.map((url: string) => {
            try {
              const parsed = new URL(url);
              return { url: parsed.pathname + parsed.search, id: url.split('/').pop() || url };
            } catch { return { url, id: url.split('/').pop() || url }; }
          });
        })()}
        onSave={(images) => {
          if (selectedCarForImages) {
            const urls = images.map((i) => i.url);
            updateCar(selectedCarForImages.id_vehiculo, { imagenes: urls });
            setCars((prev) =>
              prev.map((c) =>
                c.id_vehiculo === selectedCarForImages.id_vehiculo ? { ...c, imagenes: urls } : c,
              ),
            );
            setPreviewImageIndex(0);
          }
        }}
      />

      {selectedCarForImages && (
        <ImagePreviewModal
          open={imagePreviewOpen}
          onOpenChange={setImagePreviewOpen}
          imagenes={(() => {
            const raw = selectedCarForImages.imagenes;
            const urls = Array.isArray(raw) ? raw : raw ? [raw] : [];
            return urls.map((url: string) => {
              try {
                const parsed = new URL(url);
                return { url: parsed.pathname + parsed.search, id: url.split('/').pop() || url };
              } catch { return { url, id: url.split('/').pop() || url }; }
            });
          })()}
          currentIndex={previewImageIndex}
          onIndexChange={setPreviewImageIndex}
          carInfo={{
            fabricante: selectedCarForImages.fabricante,
            modelo: selectedCarForImages.modelo,
            anio: selectedCarForImages.anio || parseInt(selectedCarForImages.anio_fabricacion || "0") || 0,
            color: selectedCarForImages.color,
            kilometros: selectedCarForImages.kilometros,
            tipo_caja: selectedCarForImages.tipo_caja,
            precio_vidriera: selectedCarForImages.precio_vidriera,
          }}
        />
      )}

      <BrochureModal
        isOpen={brochureModalOpen}
        onClose={() => {
          setBrochureModalOpen(false);
          setSelectedCarForBrochure(null);
        }}
        car={selectedCarForBrochure}
        notes={notes}
        contacts={contacts}
      />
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
  const [anio, setAnio] = useState(car?.anio_fabricacion || car?.anio?.toString() || "");
  const [color, setColor] = useState(car?.color || "");
  const [kilometros, setKilometros] = useState(car?.kilometros || "");
  const [tipoCaja, setTipoCaja] = useState<"manual" | "automatico">(
    car?.tipo_caja === "1" || car?.tipo_caja === "automatico" ? "automatico" : "manual",
  );
  const [tipoConcesion, setTipoConcesion] = useState(
    (car as any)?.tipo_consecion || "compra",
  );
  const [idContacto, setIdContacto] = useState(car?.id_contacto || "");
  const [contactList, setContactList] = useState<Contact[]>([]);
  const placeholderContact = useMemo(
    () => contactList.find((c) => c.nombre_completo === "--- Sin Contacto ---"),
    [contactList],
  );
  const [tipoCombustible, setTipoCombustible] = useState<TipoCombustible>(
    (car?.tipo_combustible as TipoCombustible) || "nafta",
  );
  const [precioInfo, setPrecioInfo] = useState(car?.precio_info || "");
  const [precioCliente, setPrecioCliente] = useState(car?.precio_cliente || "");
  const [precioVidriera, setPrecioVidriera] = useState(
    car?.precio_vidriera || "",
  );
  const [moneda, setMoneda] = useState<0 | 1>(
    Number(car?.tipos_precios ?? 1) as 0 | 1,
  );
  const [fechaRecibido, setFechaRecibido] = useState(
    car?.fecha_recibido ||
      initialData?.fechaRecibido ||
      new Date().toISOString().split("T")[0],
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const allContacts = getContacts();
    setContactList(allContacts);
    if (!car?.id_contacto) {
      const placeholder = allContacts.find(
        (c) => c.nombre_completo === "--- Sin Contacto ---",
      );
      if (placeholder) {
        setIdContacto(placeholder.id_contacto || placeholder.id);
      }
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!patente.trim() || !fabricante.trim() || !modelo.trim() || !color.trim()) {
      toast.error("Completá todos los campos obligatorios (Patente, Fabricante, Modelo, Color).");
      return;
    }

    if (!precioVidriera.trim()) {
      toast.error("El precio vidriera es obligatorio.");
      return;
    }

    const placeholderUuid = placeholderContact
      ? (placeholderContact.id_contacto || placeholderContact.id)
      : null;
    if (!idContacto || idContacto === placeholderUuid) {
      toast.error("Seleccioná un titular (contacto) para el vehículo.");
      return;
    }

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
          id_contacto: idContacto,
          tipos_precios: moneda,
          tipo_consecion: tipoConcesion,
          anio_fabricacion: anio ? parseInt(anio) : undefined,
          fecha_recibido: fechaRecibido,
        });
        toast.success("Vehículo actualizado correctamente");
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
          id_contacto: idContacto,
          tipos_precios: moneda,
          tipo_consecion: tipoConcesion,
          anio_fabricacion: anio ? parseInt(anio) : new Date().getFullYear(),
        };
        await carsApi.registroVehiculo(payload);
        toast.success("Vehículo registrado correctamente");
      }
      onClose();
      window.location.reload();
    } catch (error) {
      console.error("Error guardando vehículo:", error);
      toast.error("Error al guardar el vehículo. Revisá los datos e intentá de nuevo.");
    } finally {
      setLoading(false);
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
            type="text"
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
          <Input
            id="precioVidriera"
            value={precioVidriera}
            onChange={(e) => setPrecioVidriera(e.target.value)}
            required
            placeholder="$28000"
          />
        </div>
      </div>
      <div className="flex items-end justify-between gap-4">
        <div className="flex-1 grid gap-2">
          <Label htmlFor="titular">Titular (Contacto)</Label>
          <select
            id="titular"
            value={idContacto}
            onChange={(e) => setIdContacto(e.target.value)}
            className="rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value={placeholderContact ? (placeholderContact.id_contacto || placeholderContact.id) : ""}>Sin titular</option>
            {contactList.map((c) => (
              <option key={c.id_contacto || c.id} value={c.id_contacto || c.id}>
                {c.nombre_completo}
              </option>
            ))}
          </select>
        </div>
        <select
          id="moneda"
          value={moneda}
          onChange={(e) => setMoneda(parseInt(e.target.value) as 0 | 1)}
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        >
          <option value={1}>AR$ - Pesos Argentinos</option>
          <option value={0}>U$D - Dólares</option>
        </select>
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

const formatDateForDisplay = (dateStr: string): string => {
  if (!dateStr) return "";
  const datePart = dateStr.split(" ")[0].split("T")[0];
  if (!datePart.includes("/")) {
    const [year, month, day] = datePart.split("-");
    if (year && month && day) {
      return `${day}/${month}/${year}`;
    }
  }
  return dateStr;
};

const formatDateForDB = (dateStr: string): string => {
  if (!dateStr) return "";
  if (dateStr.includes("-")) return dateStr;
  const [day, month, year] = dateStr.split("/");
  if (year) {
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }
  return dateStr;
};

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
    contact?.fecha_nacimiento
      ? formatDateForDisplay(contact.fecha_nacimiento)
      : "",
  );
  const [intencion, setIntencion] = useState<IntencionContacto>(
    contact?.intencion || "ninguna",
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;

    const fechaNacDB = formatDateForDB(fechaNacimiento);

    if (contact) {
      await contactsApi.updateContact(contact.id_contacto || contact.id, {
        nombre_completo: nombreCompleto,
        email,
        telefono,
        cuil: cuil,
        fecha_nac: fechaNacDB,
        intencion,
      });
      onClose();
    } else {
      const savedContactApi = await contactsApi.createContact({
        nombre_completo: nombreCompleto,
        email,
        telefono,
        cuil: cuil,
        fecha_nac: fechaNacDB,
        intencion,
      });

      saveContact({
        ...savedContactApi,
        id_usuario: user.id,
        nombre_completo: nombreCompleto,
        email,
        telefono,
        cuil: cuil,
        fecha_nacimiento: fechaNacDB,
        intencion: intencion,
      });

      if (intencion === "vender" && onVender) {
        onVender(savedContactApi);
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
            type="text"
            value={formatDateForDisplay(fechaNacimiento)}
            onChange={(e) => {
              let value = e.target.value.replace(/[^\d/]/g, "");
              if (value.length === 2 && !value.includes("/")) {
                value = value + "/";
              } else if (value.length === 5 && value.split("/").length === 2) {
                value = value + "/";
              } else if (value.length > 10) {
                value = value.slice(0, 10);
              }
              setFechaNacimiento(value);
            }}
            placeholder="dd/mm/aaaa"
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
  onSaved,
}: {
  note: Note | null;
  preselectedContactId?: string;
  preselectedCarId?: string;
  onClose: () => void;
  onSaved?: () => void;
}) {
  const [contenidoPrincipal, setContenidoPrincipal] = useState(
    note ? note.contenido_nota || note.contenido || "" : "",
  );
  const [contenidoAdicional, setContenidoAdicional] = useState("");
  const [idContacto, setIdContacto] = useState(
    note?.id_contacto || preselectedContactId || "",
  );
  const [idVehiculo, setIdVehiculo] = useState(
    note?.id_vehiculo || preselectedCarId || "",
  );
  const [vehiculos, setVehiculos] = useState<Car[]>([]);
  const [contactos, setContactos] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setVehiculos(getCars().filter((c) => c.activo === "S" || (c as any).activo === "s" || c.estado === "disponible"));
    setContactos(getContacts());
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;
    setLoading(true);

    try {
      if (note) {
        const noteId = note.id_nota || note.id;

        await notesApi.updateNote({
          id_nota: noteId,
          contenido_nota: contenidoPrincipal,
        });
        updateNote(noteId, { contenido: contenidoPrincipal });

        if (contenidoAdicional.trim()) {
          await notesApi.addNotaAgregada({
            id_nota: noteId,
            contenido_nota: contenidoAdicional,
          });
          const existingSubs = note.notas_agregadas || [];
          const updatedSubs = [
            ...existingSubs,
            {
              id_notas: noteId,
              id_agregados: generateUUID(),
              id_usuarios: user.id,
              contenido_nota: contenidoAdicional,
              fecha_creacion: new Date().toISOString(),
              fecha_modificacion: null,
            },
          ];
          updateNote(noteId, { notas_agregadas: updatedSubs });
        }
      } else {
        await notesApi.createNote({
          contenido_nota: contenidoPrincipal,
          id_contacto: idContacto || undefined,
          id_vehiculo: idVehiculo || undefined,
        });

        saveNote({
          id_usuario: user.id,
          contenido: contenidoPrincipal,
          id_contacto: idContacto || undefined,
          id_vehiculo: idVehiculo || undefined,
        });
      }
      onSaved?.();
      onClose();
    } catch (error) {
      console.error("Error saving note:", error);
      if (note) {
        updateNote(note.id, { contenido: contenidoPrincipal });
      } else {
        saveNote({
          id_usuario: user.id,
          contenido: contenidoPrincipal,
          id_contacto: idContacto || undefined,
          id_vehiculo: idVehiculo || undefined,
        });
      }
      onSaved?.();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 py-4">
      <div className="grid gap-2">
        <Label htmlFor="contenido">
          {note ? "Contenido de la nota" : "Contenido"}
        </Label>
        <Textarea
          id="contenido"
          value={contenidoPrincipal}
          onChange={(e) => setContenidoPrincipal(e.target.value)}
          required
          rows={5}
          placeholder="Escribe tu nota aquí..."
        />
      </div>
      {note && (
        <div className="grid gap-2">
          <Label htmlFor="contenidoAdicional" className="text-gray-500">
            Agregar apéndice (opcional)
          </Label>
          <Textarea
            id="contenidoAdicional"
            value={contenidoAdicional}
            onChange={(e) => setContenidoAdicional(e.target.value)}
            rows={3}
            placeholder="Escribe contenido adicional para agregar como apéndice..."
          />
        </div>
      )}
      {!note && (
        <>
          <div className="grid gap-2">
            <Label htmlFor="idVehiculo">Vehículo (opcional)</Label>
            <Select
              value={idVehiculo}
              onChange={(e) => setIdVehiculo(e.target.value)}
            >
              <option value="">Sin vehículo</option>
              {vehiculos.map((c) => (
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
              {contactos.map((c) => (
                <option key={c.id_contacto || c.id} value={c.id_contacto || c.id}>
                  {c.nombre_completo}
                </option>
              ))}
            </Select>
          </div>
        </>
      )}
      <DialogFooter className="mt-4">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button
          type="submit"
          className="bg-purple-600 hover:bg-purple-700"
          disabled={loading}
        >
          {loading ? "Guardando..." : note ? "Guardar cambios" : "Agregar"}
        </Button>
      </DialogFooter>
    </form>
  );
}

import { cn } from "@/lib/utils";



