"use client";

import { useState, useEffect } from "react";

type ViewMode = "cards" | "table";
type SortField = string;
type SortDirection = "asc" | "desc";

interface SortOption {
  value: SortField;
  label: string;
}

interface SortFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: "vehiculos" | "contactos" | "notas";
  currentView?: ViewMode;
  currentSort?: SortField;
  currentDirection?: SortDirection;
  onViewChange: (view: ViewMode) => void;
  onSortChange: (sort: SortField, direction: SortDirection) => void;
  showVendidas?: boolean;
  onShowVendidasChange?: (show: boolean) => void;
}

const SORT_OPTIONS: Record<string, SortOption[]> = {
  vehiculos: [
    { value: "fabricante", label: "Marca" },
    { value: "modelo", label: "Modelo" },
    { value: "color", label: "Color" },
    { value: "tipo_caja", label: "Cambio" },
    { value: "kilometros", label: "Kilometraje" },
    { value: "precio_vidriera", label: "Precio" },
    { value: "anio", label: "Año" },
  ],
  contactos: [
    { value: "nombre_completo", label: "Nombre" },
    { value: "email", label: "Email" },
    { value: "telefono", label: "Teléfono" },
    { value: "fecha_creacion", label: "Fecha de creación" },
  ],
  notas: [
    { value: "fecha_creacion", label: "Fecha" },
    { value: "tipo_nota", label: "Tipo" },
    { value: "contenido", label: "Contenido" },
  ],
};

export function SortFilterModal({
  isOpen,
  onClose,
  type,
  currentView = "cards",
  currentSort,
  currentDirection = "asc",
  onViewChange,
  onSortChange,
  showVendidas,
  onShowVendidasChange,
}: SortFilterModalProps) {
  const [view, setView] = useState<ViewMode>(currentView);
  const [sortField, setSortField] = useState<SortField>(currentSort || "");
  const [direction, setDirection] = useState<SortDirection>(currentDirection);

  useEffect(() => {
    setView(currentView);
    setSortField(currentSort || "");
    setDirection(currentDirection);
  }, [isOpen, currentView, currentSort, currentDirection]);

  const handleApply = () => {
    onViewChange(view);
    if (sortField) {
      onSortChange(sortField, direction);
    }
    onClose();
  };

  if (!isOpen) return null;

  const sortOptions = SORT_OPTIONS[type] || [];

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Filtrar y Ordenar</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <svg className="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-6">
          {type === "vehiculos" && (
            <>


              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Rango de Precio
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Mín"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                  />
                  <input
                    type="number"
                    placeholder="Máx"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Rango de Kilómetros
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Mín"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                  />
                  <input
                    type="number"
                    placeholder="Máx"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              
            </>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Ordenar por
            </label>
            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            >
              <option value="">Seleccionar...</option>
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

                        <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="showVendidas"
                  checked={showVendidas || false}
                  onChange={(e) => onShowVendidasChange?.(e.target.checked)}
                  className="rounded border-gray-3"
                />
                <label htmlFor="showVendidas" className="text-sm font-medium text-gray-700 cursor-pointer">
                  Mostrar vendidos y devueltos
                </label>
              </div>

          {sortField && (
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Dirección
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDirection("asc")}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    direction === "asc"
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  A-Z / 0-9
                </button>
                <button
                  type="button"
                  onClick={() => setDirection("desc")}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    direction === "desc"
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Z-A / 9-0
                </button>
              </div>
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
              type="button"
              onClick={handleApply}
              className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
            >
              Aplicar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}