"use client";

import { useState, useEffect } from "react";
import { getContacts, getCurrentUser, saveContact } from "@/utils/storage";
import { Contact, Car, TipoCombustible } from "@/types";
import { carsApi } from "@/services/api";

interface CarModalProps {
  isOpen: boolean;
  onClose: () => void;
  car?: Car | null;
  onContactCreated?: (contact: Contact) => void;
  initialData?: {
    fechaRecibido?: string;
  };
}

function Accordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between bg-gray-50 px-4 py-3 text-left transition-colors hover:bg-gray-100"
      >
        <span className="font-medium text-gray-900">{title}</span>
        <svg
          className={`h-5 w-5 text-gray-500 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      {isOpen && <div className="bg-white p-4">{children}</div>}
    </div>
  );
}

export function CarModal({
  isOpen,
  onClose,
  car,
  onContactCreated,
  initialData,
}: CarModalProps) {
  const [patente, setPatente] = useState("");
  const [showPatenteModal, setShowPatenteModal] = useState(false);
  const [fabricante, setFabricante] = useState("");
  const [modelo, setModelo] = useState("");
  const [anio, setAnio] = useState("");
  const [color, setColor] = useState("");
  const [kilometros, setKilometros] = useState("");
  const [tipoCaja, setTipoCaja] = useState<"manual" | "automatico">(
    "automatico",
  );
  const [tipoCombustible, setTipoCombustible] =
    useState<TipoCombustible>("nafta");
  const [precioInfo, setPrecioInfo] = useState("");
  const [precioCliente, setPrecioCliente] = useState("");
  const [precioVidriera, setPrecioVidriera] = useState("");
  const [idContacto, setIdContacto] = useState("");
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showContactSelector, setShowContactSelector] = useState(false);
  const [newContact, setNewContact] = useState({
    nombreCompleto: "",
    email: "",
    telefono: "",
  });
  const [fechaRecibido, setFechaRecibido] = useState("");
  const [tipoConsecion, setTipoConsecion] = useState("compra");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setContacts(getContacts());
      if (car) {
        setPatente(car.patente);
        setFabricante(car.fabricante);
        setModelo(car.modelo);
        setAnio(car.anio?.toString() || car.anio_fabricacion || "");
        setColor(car.color);
        setKilometros(car.kilometros);
        setTipoCaja(
          (car.tipo_caja === "1" || car.tipo_caja === "automatico"
            ? "automatico"
            : "manual") as "manual" | "automatico",
        );
        setTipoCombustible(
          (car.tipo_combustible as TipoCombustible) || "nafta",
        );
        setPrecioInfo(car.precio_info);
        setPrecioCliente(car.precio_cliente);
        setPrecioVidriera(car.precio_vidriera);
        setIdContacto(car.id_contacto || "");
        setFechaRecibido(
          car.fecha_recibido || car.fecha_ingreso?.split("T")[0] || "",
        );
        setTipoConsecion((car as any).tipo_consecion || "compra");
      } else {
        resetForm();
        if (initialData?.fechaRecibido) {
          setFechaRecibido(initialData.fechaRecibido);
        }
      }
    }
  }, [isOpen, car, initialData]);

  const resetForm = () => {
    setPatente("");
    setFabricante("");
    setModelo("");
    setAnio("");
    setColor("");
    setKilometros("");
    setTipoCaja("automatico");
    setTipoCombustible("nafta");
    setPrecioInfo("");
    setPrecioCliente("");
    setPrecioVidriera("");
    setIdContacto("");
    setFechaRecibido(new Date().toISOString().split("T")[0]);
    setTipoConsecion("compra");
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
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
          tipo_consecion: tipoConsecion,
          anio_fabricacion: anio ? parseInt(anio) : undefined,
          fecha_recibido: fechaRecibido,
        });
      } else {
        const anioFabricacion = anio
          ? parseInt(anio)
          : new Date().getFullYear();
        await carsApi.registroVehiculo({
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
          id_contacto: idContacto || undefined,
          tipo_consecion: tipoConsecion,
          anio_fabricacion: anioFabricacion,
        });
      }

      onClose();
      resetForm();
      if (typeof window !== "undefined") {
        window.location.reload();
      }
    } catch (err: any) {
      setError(err.message || "Error al guardar el vehículo");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContact = (e: React.FormEvent) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;

    const savedContact = saveContact({
      id_usuario: user.id,
      nombre_completo: newContact.nombreCompleto,
      email: newContact.email,
      telefono: newContact.telefono,
      cuil: "",
      fecha_nacimiento: "",
      intencion: "ninguna",
    });

    setContacts(getContacts());
    setIdContacto(savedContact.id);
    setNewContact({ nombreCompleto: "", email: "", telefono: "" });
    setShowContactModal(false);
    if (onContactCreated) {
      onContactCreated(savedContact);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            {car ? "Editar Vehículo" : "Agregar Vehículo"}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <svg
              className="size-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Patente
            </label>
            <button
              type="button"
              onClick={() => setShowPatenteModal(true)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-left text-gray-700 hover:bg-gray-50"
            >
              {patente || "Ingresar patente"}
            </button>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Fecha de Recibido
            </label>
            <input
              type="date"
              value={fechaRecibido}
              onChange={(e) => setFechaRecibido(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Tipo de Concesión
            </label>
            <select
              value={tipoConsecion}
              onChange={(e) => setTipoConsecion(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            >
              <option value="compra">Compra</option>
              <option value="consignacion">Consignación</option>
              <option value="calle">Calle</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Fabricante
              </label>
              <input
                type="text"
                value={fabricante}
                onChange={(e) => setFabricante(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                placeholder="Toyota"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Modelo
              </label>
              <input
                type="text"
                value={modelo}
                onChange={(e) => setModelo(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                placeholder="Corolla"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Año
              </label>
              <input
                type="number"
                value={anio}
                onChange={(e) => setAnio(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                placeholder="2023"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Color
              </label>
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                placeholder="Rojo"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Kilómetros
              </label>
              <input
                type="text"
                value={kilometros}
                onChange={(e) => setKilometros(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                placeholder="50000"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Tipo de Caja
              </label>
              <select
                value={tipoCaja}
                onChange={(e) =>
                  setTipoCaja(e.target.value as "manual" | "automatico")
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
              >
                <option value="automatico">Automático</option>
                <option value="manual">Manual</option>
              </select>
            </div>
          </div>

          <Accordion title="Tipo de Combustible">
            <div className="grid grid-cols-2 gap-3">
              {(
                ["nafta", "diesel", "gnc", "electrico"] as TipoCombustible[]
              ).map((tipo) => (
                <label
                  key={tipo}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 transition-colors ${
                    tipoCombustible === tipo
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="tipoCombustible"
                    value={tipo}
                    checked={tipoCombustible === tipo}
                    onChange={(e) =>
                      setTipoCombustible(e.target.value as TipoCombustible)
                    }
                    className="sr-only"
                  />
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                      tipoCombustible === tipo
                        ? "border-blue-500"
                        : "border-gray-300"
                    }`}
                  >
                    {tipoCombustible === tipo && (
                      <span className="h-2 w-2 rounded-full bg-blue-500" />
                    )}
                  </span>
                  <span className="capitalize text-gray-700">{tipo}</span>
                </label>
              ))}
            </div>
          </Accordion>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Precio Info
              </label>
              <input
                type="text"
                value={precioInfo}
                onChange={(e) => setPrecioInfo(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                placeholder="$25000"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Precio Cliente
              </label>
              <input
                type="text"
                value={precioCliente}
                onChange={(e) => setPrecioCliente(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                placeholder="$26000"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Precio Vidriera
              </label>
              <input
                type="text"
                value={precioVidriera}
                onChange={(e) => setPrecioVidriera(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                placeholder="$28000"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Propietario (Contacto)
            </label>
            <button
              type="button"
              onClick={() => setShowContactSelector(true)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-left text-gray-700 hover:bg-gray-50"
            >
              {idContacto
                ? contacts.find((c) => c.id === idContacto)?.nombre_completo ||
                  "Contacto seleccionado"
                : "Seleccionar contacto"}
            </button>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Guardando..." : car ? "Guardar" : "Agregar"}
            </button>
          </div>
        </form>
      </div>

      {showPatenteModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                Ingresar Patente
              </h3>
              <button
                onClick={() => setShowPatenteModal(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <svg
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <input
              type="text"
              value={patente}
              onChange={(e) => setPatente(e.target.value.toUpperCase())}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-center font-mono text-lg uppercase outline-none focus:border-blue-500"
              placeholder="ABC 123"
              maxLength={7}
            />
            <button
              onClick={() => setShowPatenteModal(false)}
              className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
            >
              Aceptar
            </button>
          </div>
        </div>
      )}

      {showContactSelector && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                Seleccionar Contacto
              </h3>
              <button
                onClick={() => setShowContactSelector(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <svg
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="mb-4 max-h-60 space-y-2 overflow-y-auto">
              <button
                type="button"
                onClick={() => setShowContactSelector(false)}
                className="w-full rounded-lg border border-gray-200 p-3 text-left text-gray-500 hover:bg-gray-50"
              >
                Sin contacto
              </button>
              {contacts.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setIdContacto(c.id);
                    setShowContactSelector(false);
                  }}
                  className={`w-full rounded-lg border p-3 text-left hover:bg-gray-50 ${
                    idContacto === c.id
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200"
                  }`}
                >
                  <p className="font-medium text-gray-900">
                    {c.nombre_completo}
                  </p>
                  <p className="text-sm text-gray-500">{c.telefono}</p>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setShowContactSelector(false);
                setShowContactModal(true);
              }}
              className="w-full rounded-lg border border-dashed border-gray-300 p-3 text-center text-blue-600 hover:bg-blue-50"
            >
              + Registrar nuevo contacto
            </button>
          </div>
        </div>
      )}

      {showContactModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                Registrar Contacto
              </h3>
              <button
                onClick={() => {
                  setShowContactModal(false);
                  setNewContact({
                    nombreCompleto: "",
                    email: "",
                    telefono: "",
                  });
                }}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <svg
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <form onSubmit={handleCreateContact} className="space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Nombre Completo
                </label>
                <input
                  type="text"
                  value={newContact.nombreCompleto}
                  onChange={(e) =>
                    setNewContact({
                      ...newContact,
                      nombreCompleto: e.target.value,
                    })
                  }
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                  placeholder="Juan Pérez"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  value={newContact.email}
                  onChange={(e) =>
                    setNewContact({ ...newContact, email: e.target.value })
                  }
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                  placeholder="juan@email.com"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Teléfono
                </label>
                <input
                  type="tel"
                  value={newContact.telefono}
                  onChange={(e) =>
                    setNewContact({ ...newContact, telefono: e.target.value })
                  }
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                  placeholder="+54 11 1234 5678"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowContactModal(false);
                    setNewContact({
                      nombreCompleto: "",
                      email: "",
                      telefono: "",
                    });
                  }}
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-green-600 px-4 py-2 font-medium text-white hover:bg-green-700"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
