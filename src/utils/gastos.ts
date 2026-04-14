const STORAGE_KEY = "gastos_vehiculos";

interface GastoVehiculo {
  id_gasto: string;
  id_vehiculo: string;
  id_usuario: string;
  monto: string;
  descripcion: string;
  fecha_creacion: string;
  fecha_modificacion: string;
}

function generateUUID(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getGastos(): GastoVehiculo[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function getGastosPorVehiculo(id_vehiculo: string): GastoVehiculo[] {
  return getGastos().filter((g) => g.id_vehiculo === id_vehiculo);
}

export function getTotalGastosPorVehiculo(id_vehiculo: string): number {
  return getGastosPorVehiculo(id_vehiculo).reduce(
    (sum, g) => sum + parseFloat(g.monto || "0"),
    0,
  );
}

export function saveGasto(data: {
  id_vehiculo: string;
  id_usuario: string;
  monto: string;
  descripcion: string;
}): GastoVehiculo {
  const now = new Date().toISOString();
  const gasto: GastoVehiculo = {
    ...data,
    id_gasto: generateUUID(),
    fecha_creacion: now,
    fecha_modificacion: now,
  };
  const all = getGastos();
  all.push(gasto);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  return gasto;
}

export function updateGasto(
  id_gasto: string,
  updates: Partial<GastoVehiculo>,
): GastoVehiculo | null {
  const gastos = getGastos();
  const index = gastos.findIndex((g) => g.id_gasto === id_gasto);
  if (index === -1) return null;

  gastos[index] = {
    ...gastos[index],
    ...updates,
    fecha_modificacion: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(gastos));
  return gastos[index];
}

export function deleteGasto(id_gasto: string): boolean {
  const gastos = getGastos();
  const filtered = gastos.filter((g) => g.id_gasto !== id_gasto);
  if (filtered.length === gastos.length) return false;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return true;
}
