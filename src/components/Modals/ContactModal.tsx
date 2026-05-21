"use client";

import { useState, useEffect } from "react";
import {
  saveContact,
  getCurrentUser,
  updateContact,
  saveCar,
  getAvailableCars,
  saveNote,
  updateCar,
} from "@/utils/storage";
import {
  Contact,
  IntencionContacto,
  TipoVenta,
  Car,
  TipoCombustible,
  TIPO_VENTA_OPCIONES,
  ESTADO_CONTACTO_LABELS,
  ESTADO_CONTACTO_COLORS,
  EstadoContacto,
} from "@/types";
import { contactsApi } from "@/services/api/contacts";

const formatPhoneDisplay = (value: string, showPlus: boolean = true): string => {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";

  const countryCode = "54";
  let formatted = showPlus ? "+" : "";

  if (digits.startsWith(countryCode)) {
    const rest = digits.slice(countryCode.length);
    if (rest.length <= 2) {
      formatted += rest;
    } else if (rest.length <= 5) {
      formatted += rest.slice(0, 2) + " " + rest.slice(2);
    } else {
      formatted += rest.slice(0, 2) + " " + rest.slice(2, 5) + " " + rest.slice(5);
    }
  } else if (digits.length > 0) {
    if (digits.length <= 2) {
      formatted += digits;
    } else if (digits.length <= 5) {
      formatted += digits.slice(0, 2) + " " + digits.slice(2);
    } else {
      formatted +=
        digits.slice(0, 2) + " " + digits.slice(2, 5) + " " + digits.slice(5);
    }
  }

  return formatted;
};

const formatPhoneForDB = (value: string): string => {
  return value.replace(/\D/g, "");
};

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

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  contact?: Contact | null;
  onContactCreated?: (contact: Contact) => void;
}

export function ContactModal({
  isOpen,
  onClose,
  contact,
  onContactCreated,
}: ContactModalProps) {
  const [nombreCompleto, setNombreCompleto] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [cuil, setCuil] = useState("");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [intencion, setIntencion] = useState<IntencionContacto>("ninguna");
  const [showVentaModal, setShowVentaModal] = useState(false);
  const [tipoVenta, setTipoVenta] = useState<TipoVenta>("directa");
  const [selectedVentaType, setSelectedVentaType] =
    useState<TipoVenta>("directa");
  const [showCompraModal, setShowCompraModal] = useState(false);
  const [vehiculosDisponibles, setVehiculosDisponibles] = useState<Car[]>([]);
  const [searchVehiculo, setSearchVehiculo] = useState("");
  const [vehiculoSeleccionado, setVehiculoSeleccionado] = useState<Car | null>(
    null,
  );
  const [showBusquedaModal, setShowBusquedaModal] = useState(false);
  const [busquedaDetalle, setBusquedaDetalle] = useState("");

  const [carPatente, setCarPatente] = useState("");
  const [carFabricante, setCarFabricante] = useState("");
  const [carModelo, setCarModelo] = useState("");
  const [carAnio, setCarAnio] = useState("");
  const [carColor, setCarColor] = useState("");
  const [carKilometros, setCarKilometros] = useState("");
  const [carTipoCaja, setCarTipoCaja] = useState<"manual" | "automatico">(
    "automatico",
  );
  const [carTipoCombustible, setCarTipoCombustible] =
    useState<TipoCombustible>("nafta");
  const [carPrecioInfo, setCarPrecioInfo] = useState("");
  const [carPrecioCliente, setCarPrecioCliente] = useState("");
  const [carPrecioVidriera, setCarPrecioVidriera] = useState("");
  const [carFechaRecibido, setCarFechaRecibido] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [showCarForm, setShowCarForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [estadoContacto, setEstadoContacto] = useState<EstadoContacto>(0);

  useEffect(() => {
    if (isOpen) {
      setVehiculosDisponibles(getAvailableCars());
      if (contact) {
        setNombreCompleto(contact.nombre_completo);
        setEmail(contact.email);
        setTelefono(contact.telefono ? formatPhoneDisplay(contact.telefono) : "");
        setCuil(contact.cuil || "");
        const birthDate = contact.fecha_nacimiento || contact.fecha_nac || "";
        setFechaNacimiento(birthDate ? formatDateForDisplay(birthDate) : "");
        setIntencion(contact.intencion || "ninguna");
        setEstadoContacto((contact.estado_contacto ?? 0) as EstadoContacto);
        setTipoVenta(contact.tipo_venta || "directa");
        setVehiculoSeleccionado(null);
      } else {
        resetForm();
      }
    }
  }, [isOpen, contact]);

  const resetForm = () => {
    setNombreCompleto("");
    setEmail("");
    setTelefono("");
    setCuil("");
    setFechaNacimiento("");
    setIntencion("ninguna");
    setEstadoContacto(0);
    setTipoVenta("directa");
    setVehiculoSeleccionado(null);
    setSearchVehiculo("");
    setBusquedaDetalle("");
    setShowCarForm(false);
    setCarPatente("");
    setCarFabricante("");
    setCarModelo("");
    setCarAnio("");
    setCarColor("");
    setCarKilometros("");
    setCarTipoCaja("automatico");
    setCarTipoCombustible("nafta");
    setCarPrecioInfo("");
    setCarPrecioCliente("");
    setCarPrecioVidriera("");
    setCarFechaRecibido(new Date().toISOString().split("T")[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;

    setIsSubmitting(true);

    const phoneForDB = formatPhoneForDB(telefono);
    const fechaNacDB = formatDateForDB(fechaNacimiento);

    try {
      if (contact) {
        await contactsApi.updateContact(contact.id_contacto || contact.id, {
          nombre_completo: nombreCompleto,
          email,
          telefono: phoneForDB,
          cuil: cuil,
          fecha_nac: fechaNacDB,
          intencion,
          estado_contacto: estadoContacto,
          tipo_venta: intencion === "vender" ? tipoVenta : undefined,
          id_vehiculo_interes:
            intencion === "comprar"
              ? vehiculoSeleccionado?.id_vehiculo
              : undefined,
        });
      } else {
        const savedContact = await contactsApi.createContact({
          nombre_completo: nombreCompleto,
          email,
          telefono: phoneForDB,
          cuil: cuil,
          fecha_nac: fechaNacDB,
          intencion,
          estado_contacto: estadoContacto,
          tipo_venta: intencion === "vender" ? tipoVenta : undefined,
          id_vehiculo_interes:
            intencion === "comprar"
              ? vehiculoSeleccionado?.id_vehiculo
              : undefined,
        });

        const savedContactWithId = {
          ...savedContact,
          id_contacto: savedContact.id_contacto,
        };

        saveContact({
          id_usuario: user.id,
          nombre_completo: nombreCompleto,
          email,
          telefono: phoneForDB,
          cuil: cuil,
          fecha_nacimiento: fechaNacDB,
          intencion,
          estado_contacto: estadoContacto,
          tipo_venta: intencion === "vender" ? tipoVenta : undefined,
          id_vehiculo_interes:
            intencion === "comprar"
              ? vehiculoSeleccionado?.id_vehiculo
              : undefined,
        });

        if (intencion === "vender" && showCarForm) {
          const savedCar = saveCar({
            id_usuario: user.id,
            patente: carPatente,
            fabricante: carFabricante,
            modelo: carModelo,
            anio: parseInt(carAnio) || new Date().getFullYear(),
            color: carColor,
            kilometros: carKilometros,
            tipo_caja: carTipoCaja,
            tipo_combustible: carTipoCombustible,
            precio_info: carPrecioInfo,
            precio_cliente: carPrecioCliente,
            precio_vidriera: carPrecioVidriera,
            fecha_recibido: carFechaRecibido,
            imagenes: [],
            id_contacto: savedContact.id_contacto,
          });

          updateCar(savedCar.id_vehiculo, { disponible: 2 });

          onClose();
          resetForm();
          setIsSubmitting(false);
          return;
        } else if (intencion === "vender") {
          setShowVentaModal(true);
          setIsSubmitting(false);
          return;
        } else if (intencion === "comprar" && vehiculoSeleccionado) {
          setShowCompraModal(true);
          setIsSubmitting(false);
          return;
        } else if (intencion === "buscando") {
          setShowBusquedaModal(true);
          setIsSubmitting(false);
          return;
        }

        if (onContactCreated) {
          onContactCreated(savedContactWithId);
        }
      }
    } catch (error) {
      console.error("Error creating contact:", error);
    }

    onClose();
    resetForm();
    setIsSubmitting(false);
  };

  const handleVentaComplete = () => {
    setShowVentaModal(false);
    onClose();
    resetForm();
  };

  const handleCompraComplete = () => {
    setShowCompraModal(false);
    onClose();
    resetForm();
  };

  const handleBusquedaComplete = () => {
    const user = getCurrentUser();
    if (!user) return;

    saveNote({
      id_usuario: user.id,
      contenido: `Búsqueda de vehículo - Contacto: ${nombreCompleto}\n\nDetalle: ${busquedaDetalle}\n\nTeléfono: ${telefono}\nEmail: ${email}`,
    });

    setShowBusquedaModal(false);
    onClose();
    resetForm();
  };

  const vehiculosFiltrados = vehiculosDisponibles.filter(
    (v) =>
      v.fabricante.toLowerCase().includes(searchVehiculo.toLowerCase()) ||
      v.modelo.toLowerCase().includes(searchVehiculo.toLowerCase()),
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            {contact ? "Editar Contacto" : "Agregar Contacto"}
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
              Nombre Completo
            </label>
            <input
              type="text"
              value={nombreCompleto}
              onChange={(e) => setNombreCompleto(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
              placeholder="Juan Pérez"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Correo electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                value={formatPhoneDisplay(telefono)}
                onChange={(e) => setTelefono(e.target.value.replace(/\D/g, ""))}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                placeholder="+54 11 1234 5678"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                CUIL
              </label>
              <input
                type="text"
                value={cuil}
                onChange={(e) => setCuil(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                placeholder="12345678"
                maxLength={10}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Fecha de Nacimiento
              </label>
              <input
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
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                placeholder="dd/mm/aaaa"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Estado
            </label>
            <div className="flex gap-2">
              {([0, 1, 2] as EstadoContacto[]).map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setEstadoContacto(val)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    estadoContacto === val
                      ? ESTADO_CONTACTO_COLORS[val]
                      : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                  }`}
                >
                  {ESTADO_CONTACTO_LABELS[val]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Intención del Contacto
            </label>
            <select
              value={intencion}
              onChange={(e) =>
                setIntencion(e.target.value as IntencionContacto)
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            >
              <option value="ninguna">Sin intención específica</option>
              <option value="vender">Quiere vender un vehículo</option>
              <option value="comprar">Quiere comprar un vehículo</option>
              <option value="buscando">Está buscando un vehículo</option>
            </select>
          </div>

          {intencion === "vender" && !showCarForm && (
            <button
              type="button"
              onClick={() => setShowCarForm(true)}
              className="w-full rounded-lg border border-blue-300 bg-blue-50 p-3 text-left hover:bg-blue-100"
            >
              <p className="font-medium text-blue-800">
                + Agregar vehículo a vender
              </p>
              <p className="text-sm text-blue-600">
                Complete los datos del vehículo a continuación
              </p>
            </button>
          )}

          {showCarForm && intencion === "vender" && (
            <div className="space-y-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
              <p className="font-medium text-blue-800">Datos del Vehículo</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700">
                    Patente
                  </label>
                  <input
                    type="text"
                    value={carPatente}
                    onChange={(e) => setCarPatente(e.target.value)}
                    placeholder="ABC-123"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700">
                    Año
                  </label>
                  <input
                    type="number"
                    value={carAnio}
                    onChange={(e) => setCarAnio(e.target.value)}
                    placeholder="2024"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Fabricante
                </label>
                <input
                  type="text"
                  value={carFabricante}
                  onChange={(e) => setCarFabricante(e.target.value)}
                  placeholder="Toyota, Ford, etc."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Modelo
                </label>
                <input
                  type="text"
                  value={carModelo}
                  onChange={(e) => setCarModelo(e.target.value)}
                  placeholder="Corolla, Focus, etc."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700">
                    Color
                  </label>
                  <input
                    type="text"
                    value={carColor}
                    onChange={(e) => setCarColor(e.target.value)}
                    placeholder="Negro, Blanco, etc."
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700">
                    Kilómetros
                  </label>
                  <input
                    type="text"
                    value={carKilometros}
                    onChange={(e) => setCarKilometros(e.target.value)}
                    placeholder="50000"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700">
                    Caja
                  </label>
                  <select
                    value={carTipoCaja}
                    onChange={(e) =>
                      setCarTipoCaja(e.target.value as "manual" | "automatico")
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="automatico">Automática</option>
                    <option value="manual">Manual</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700">
                    Combustible
                  </label>
                  <select
                    value={carTipoCombustible}
                    onChange={(e) =>
                      setCarTipoCombustible(e.target.value as TipoCombustible)
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="nafta">Nafta</option>
                    <option value="diesel">Diésel</option>
                    <option value="gnc">GNC</option>
                    <option value="electrico">Eléctrico</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700">
                    Precio Info
                  </label>
                  <input
                    type="text"
                    value={carPrecioInfo}
                    onChange={(e) => setCarPrecioInfo(e.target.value)}
                    placeholder="$"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700">
                    Precio Cliente
                  </label>
                  <input
                    type="text"
                    value={carPrecioCliente}
                    onChange={(e) => setCarPrecioCliente(e.target.value)}
                    placeholder="$"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700">
                    Precio Vidriera
                  </label>
                  <input
                    type="text"
                    value={carPrecioVidriera}
                    onChange={(e) => setCarPrecioVidriera(e.target.value)}
                    placeholder="$"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Fecha Recibido
                </label>
                <input
                  type="date"
                  value={carFechaRecibido}
                  onChange={(e) => setCarFechaRecibido(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowCarForm(false)}
                className="text-sm text-red-600 hover:underline"
              >
                - Quitar vehículo
              </button>
            </div>
          )}

          {intencion === "comprar" && (
            <div className="space-y-2">
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Vehículo de Interés (opcional)
              </label>
              <input
                type="text"
                value={searchVehiculo}
                onChange={(e) => setSearchVehiculo(e.target.value)}
                placeholder="Buscar por fabricante o modelo..."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
              />
              {searchVehiculo && (
                <div className="max-h-32 overflow-y-auto rounded-md border bg-white">
                  {vehiculosFiltrados.length === 0 ? (
                    <p className="p-2 text-sm text-gray-500">
                      No se encontraron vehículos
                    </p>
                  ) : (
                    vehiculosFiltrados.slice(0, 5).map((v) => (
                      <button
                        key={v.id_vehiculo}
                        type="button"
                        onClick={() => {
                          setVehiculoSeleccionado(v);
                          setSearchVehiculo(`${v.fabricante} ${v.modelo}`);
                        }}
                        className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-100 ${
                          vehiculoSeleccionado?.id_vehiculo === v.id_vehiculo
                            ? "bg-blue-50"
                            : ""
                        }`}
                      >
                        {v.fabricante} {v.modelo} ({v.anio})
                      </button>
                    ))
                  )}
                </div>
              )}
              {vehiculoSeleccionado && (
                <div className="flex items-center justify-between rounded-md bg-green-50 p-2">
                  <span className="text-sm text-green-800">
                    Seleccionado: {vehiculoSeleccionado.fabricante}{" "}
                    {vehiculoSeleccionado.modelo}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setVehiculoSeleccionado(null);
                      setSearchVehiculo("");
                    }}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Quitar
                  </button>
                </div>
              )}
            </div>
          )}

          {intencion === "buscando" && (
            <div className="rounded-lg border border-purple-200 bg-purple-50 p-3">
              <p className="mb-2 text-sm text-purple-800">
                Al guardar, se creará una nota automáticamente con los datos de
                búsqueda del cliente.
              </p>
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
              className="rounded-lg bg-green-600 px-4 py-2 font-medium text-white hover:bg-green-700"
            >
              {contact ? "Guardar" : "Agregar"}
            </button>
          </div>
        </form>
      </div>

      {showVentaModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                Registrar Vehículo a Vender
              </h3>
              <button
                onClick={handleVentaComplete}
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
            <p className="mb-4 text-sm text-gray-600">
              ¿Cómo desea vender el vehículo?
            </p>
            <div className="space-y-3">
              {(Object.keys(TIPO_VENTA_OPCIONES) as TipoVenta[]).map((key) => (
                <button
                  key={key}
                  onClick={() => {
                    setSelectedVentaType(key);
                    setTipoVenta(key);
                    handleVentaComplete();
                  }}
                  className={`w-full rounded-lg border p-4 text-left hover:bg-gray-50 ${
                    selectedVentaType === key
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200"
                  }`}
                >
                  <p className="font-medium text-gray-900">
                    {TIPO_VENTA_OPCIONES[key].label}
                  </p>
                  <p className="text-sm text-gray-500">
                    {TIPO_VENTA_OPCIONES[key].descripcion}
                  </p>
                </button>
              ))}
            </div>
            <button
              onClick={handleVentaComplete}
              className="mt-4 w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
            >
              Omitir y cerrar
            </button>
          </div>
        </div>
      )}

      {showCompraModal && vehiculoSeleccionado && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                Vehículo Seleccionado
              </h3>
              <button
                onClick={handleCompraComplete}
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
            <div className="rounded-lg border border-gray-200 p-4">
              <p className="font-medium text-gray-900">
                {vehiculoSeleccionado.fabricante} {vehiculoSeleccionado.modelo}
              </p>
              <p className="text-sm text-gray-500">
                {vehiculoSeleccionado.anio} • {vehiculoSeleccionado.color}
              </p>
              <p className="mt-2 font-bold text-green-600">
                {vehiculoSeleccionado.precio_vidriera}
              </p>
            </div>
            <p className="mt-4 text-sm text-gray-600">
              El contacto ha quedado registrado con interés en este vehículo.
            </p>
            <button
              onClick={handleCompraComplete}
              className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
            >
              Continuar
            </button>
          </div>
        </div>
      )}

      {showBusquedaModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                Detalle de Búsqueda
              </h3>
              <button
                onClick={handleBusquedaComplete}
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
            <p className="mb-4 text-sm text-gray-600">
              Ingrese los detalles del vehículo que está buscando este contacto.
            </p>
            <textarea
              value={busquedaDetalle}
              onChange={(e) => setBusquedaDetalle(e.target.value)}
              placeholder="Ej: Busco un Toyota Corolla 2020-2023, automático, hasta $30,000..."
              rows={5}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            />
            <button
              onClick={handleBusquedaComplete}
              className="mt-4 w-full rounded-lg bg-purple-600 px-4 py-2 font-medium text-white hover:bg-purple-700"
            >
              Crear Nota de Búsqueda
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
