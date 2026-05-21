"use client";

import { useState, useEffect } from "react";
import { Settings, X, Wifi, WifiOff, RefreshCw } from "lucide-react";

const STORAGE_KEY = "devApiUrl";

function getCurrentApiUrl(): string {
  if (typeof window === "undefined") return "";
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) return stored;
  if (process.env.NODE_ENV === "development") {
    return process.env.NEXT_PUBLIC_TESTING_API_URL || "http://localhost:3400/api";
  }
  return process.env.NEXT_PUBLIC_API_URL || "http://localhost:3400/api";
}

export function DevConnectionModal() {
  const [open, setOpen] = useState(false);
  const [apiUrl, setApiUrl] = useState("");
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<"ok" | "fail" | null>(null);

  useEffect(() => {
    if (open) {
      setApiUrl(getCurrentApiUrl());
      setTestResult(null);
    }
  }, [open]);

  if (process.env.NODE_ENV !== "development") return null;

  const presets = [
    { label: "Localhost", url: "http://localhost:3400/api" },
    ...(process.env.NEXT_PUBLIC_TESTING_API_URL
      ? [{ label: "Testing", url: process.env.NEXT_PUBLIC_TESTING_API_URL }]
      : []),
  ];

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch(`${apiUrl.replace(/\/+$/, "")}/auth/user`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      setTestResult(res.ok ? "ok" : "fail");
    } catch {
      setTestResult("fail");
    } finally {
      setTesting(false);
    }
  };

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, apiUrl);
    window.location.reload();
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-50 flex size-10 items-center justify-center rounded-full bg-gray-800 text-white shadow-lg hover:bg-gray-700"
        title="Configurar conexión API (desarrollo)"
      >
        <Settings className="size-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-dark">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Conexión API
              </h2>
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-dark-3"
              >
                <X className="size-5" />
              </button>
            </div>

            <p className="mb-1 text-xs text-gray-400">
              Entorno: <span className="font-medium text-gray-600">development</span>
            </p>

            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                URL de la API
              </label>
              <input
                type="text"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-dark-2 dark:text-white"
                placeholder="http://localhost:3400/api"
              />
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
              {presets
                .filter((p) => p.url)
                .map((preset) => (
                  <button
                    key={preset.url}
                    onClick={() => setApiUrl(preset.url)}
                    className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-dark-3"
                  >
                    {preset.label}
                  </button>
                ))}
            </div>

            {testResult && (
              <div
                className={`mb-4 flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                  testResult === "ok"
                    ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                    : "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400"
                }`}
              >
                {testResult === "ok" ? (
                  <Wifi className="size-4" />
                ) : (
                  <WifiOff className="size-4" />
                )}
                {testResult === "ok"
                  ? "Conexión exitosa"
                  : "No se pudo conectar"}
              </div>
            )}

            <div className="flex justify-end gap-3">
              <button
                onClick={handleTest}
                disabled={testing || !apiUrl}
                className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-dark-3"
              >
                {testing ? (
                  <RefreshCw className="size-4 animate-spin" />
                ) : (
                  <Wifi className="size-4" />
                )}
                Probar
              </button>
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-dark-3"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Guardar y recargar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
