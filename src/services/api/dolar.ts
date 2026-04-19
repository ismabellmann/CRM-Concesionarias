const DOLAR_API_URL = "https://dolarapi.com/v1/dolares";

export interface DolarValues {
  fechaActualizacion: string;
  compra: number;
  venta: number;
  casa: string;
}

export interface StoredDolarData {
  values: DolarValues[];
  updatedAt: string;
}

export const dolarApi = {
  getDolares: async (): Promise<DolarValues[]> => {
    const response = await fetch(DOLAR_API_URL);
    if (!response.ok) {
      throw new Error("Error fetching dolar values");
    }
    return response.json();
  },

  getStoredValues: (): StoredDolarData | null => {
    if (typeof window === "undefined") return null;
    const stored = localStorage.getItem("dolarValues");
    return stored ? JSON.parse(stored) : null;
  },

  saveToStorage: async (): Promise<StoredDolarData> => {
    const values = await dolarApi.getDolares();
    const data: StoredDolarData = {
      values,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem("dolarValues", JSON.stringify(data));
    return data;
  },

  getValueByCasa: (casa: string): number | null => {
    const stored = dolarApi.getStoredValues();
    if (!stored) return null;
    const found = stored.values.find((v) => v.casa === casa);
    return found ? found.venta : null;
  },

  getBlueDolar: (): number => {
    const stored = dolarApi.getStoredValues();
    if (!stored) return 0;
    const found = stored.values.find((v) => v.casa === "blue");
    return found ? found.venta : 0;
  },
};