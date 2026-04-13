"use client";

import { useState, useEffect } from "react";
import {
  saveCar,
  getContacts,
  getCurrentUser,
  updateCar,
} from "@/utils/storage";
import { Contact, Car } from "@/types";

interface CarModalProps {
  isOpen: boolean;
  onClose: () => void;
  car?: Car | null;
}

export function CarModal({ isOpen, onClose, car }: CarModalProps) {
  const [fabricante, setFabricante] = useState("");
  const [modelo, setModelo] = useState("");
  const [anio, setAnio] = useState("");
  const [color, setColor] = useState("");
  const [kilometros, setKilometros] = useState("");
  const [tipoCaja, setTipoCaja] = useState<"manual" | "automatico">(
    "automatico",
  );
  const [precioRevista, setPrecioRevista] = useState("");
  const [precioVidriera, setPrecioVidriera] = useState("");
  const [idContacto, setIdContacto] = useState("");
  const [contacts, setContacts] = useState<Contact[]>([]);

  useEffect(() => {
    if (isOpen) {
      setContacts(getContacts());
      if (car) {
        setFabricante(car.fabricante);
        setModelo(car.modelo);
        setAnio(car.anio.toString());
        setColor(car.color);
        setKilometros(car.kilometros);
        setTipoCaja(car.tipo_caja);
        setPrecioRevista(car.precio_revista);
        setPrecioVidriera(car.precio_vidriera);
        setIdContacto(car.id_contacto || "");
      } else {
        resetForm();
      }
    }
  }, [isOpen, car]);

  const resetForm = () => {
    setFabricante("");
    setModelo("");
    setAnio("");
    setColor("");
    setKilometros("");
    setTipoCaja("automatico");
    setPrecioRevista("");
    setPrecioVidriera("");
    setIdContacto("");
  };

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
        tipo_caja: tipoCaja,
        precio_revista: precioRevista,
        precio_vidriera: precioVidriera,
        id_contacto: idContacto || undefined,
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
        id_contacto: idContacto || undefined,
        imagenes: [],
      });
    }

    onClose();
    resetForm();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Precio Revista
              </label>
              <input
                type="text"
                value={precioRevista}
                onChange={(e) => setPrecioRevista(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                placeholder="$25000"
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
            <select
              value={idContacto}
              onChange={(e) => setIdContacto(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            >
              <option value="">Sin contacto</option>
              {contacts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre_completo}
                </option>
              ))}
            </select>
          </div>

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
              className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
            >
              {car ? "Guardar" : "Agregar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
