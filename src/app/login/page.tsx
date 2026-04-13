"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface User {
  id: string;
  email: string;
  name: string;
}

export default function LoginPage() {
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    setMounted(true);
    setEmail("admin@concesionaria.com");
    setPassword("admin123");
  }, []);

  const handleLogin = () => {
    setRedirecting(true);

    const user: User = {
      id: "user-001",
      email: email || "admin@concesionaria.com",
      name: "Admin",
    };

    localStorage.setItem("currentUser", JSON.stringify(user));

    // Force a hard redirect
    window.location.replace("/");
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

  if (redirecting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 px-4">
        <div className="text-center text-white">
          <div className="mb-4 text-2xl">Redirigiendo...</div>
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

          <button
            type="button"
            onClick={handleLogin}
            className="w-full rounded-lg bg-blue-600 py-3 font-medium text-white transition-colors hover:bg-blue-700"
          >
            Iniciar Sesión
          </button>

          <p className="text-center text-xs text-gray-400">
            Credenciales predefinidas - Solo presione iniciar sesión
          </p>
        </div>
      </div>
    </div>
  );
}
