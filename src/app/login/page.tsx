"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi } from "@/services/api";
import { dolarApi } from "@/services/api/dolar";

interface User {
  id: string;
  email: string;
  name: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogin = async () => {
    setError("");

    if (!email || !password) {
      setError("Por favor, complete todos los campos");
      return;
    }

    setLoading(true);

    try {
      const result = await authApi.login({ email, clave: password });
      console.log("Login result:", result);
      console.log("Token saved:", localStorage.getItem("authToken"));
      console.log("User saved:", localStorage.getItem("currentUser"));

      try {
        await dolarApi.saveToStorage();
        console.log("Dolar values saved to localStorage");
      } catch (dolarError) {
        console.warn("Could not fetch dolar values:", dolarError);
      }

      router.push("/");
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err.message || "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setEmail("admin@concesionaria.com");
    setPassword("admin123");
  };

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
          <div className="mb-8 text-center">
            <h1 className="mb-2 text-3xl font-bold text-gray-900">
              Concesionaria
            </h1>
            <p className="text-gray-500">Ingrese a su cuenta</p>
          </div>
          <div className="space-y-6">
            <div className="h-10 animate-pulse rounded bg-gray-200"></div>
            <div className="h-10 animate-pulse rounded bg-gray-200"></div>
            <div className="h-10 animate-pulse rounded bg-gray-200"></div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 px-4">
        <div className="text-center text-white">
          <div className="mb-4 text-2xl">Conectando...</div>
          <div className="animate-pulse">Cargando dashboard</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">
            Concesionaria
          </h1>
          <p className="text-gray-500">Ingrese a su cuenta</p>
        </div>

        <div className="space-y-6">
          <div className="grid gap-2">
            <Label htmlFor="email">Correo Electrónico</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@concesionaria.com"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleLogin}
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 py-3 font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Iniciando..." : "Iniciar Sesión"}
          </button>

          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full rounded-lg border border-gray-300 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
          >
            Usar credenciales de prueba
          </button>
        </div>
      </div>
    </div>
  );
}
