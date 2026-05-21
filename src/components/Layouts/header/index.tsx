"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import {
  getCurrentUser,
  clearCurrentUser,
  searchAll,
  getTransacciones,
  getCars,
  getContacts,
  getNotes,
  setCurrentUser,
} from "@/utils/storage";
import { authApi } from "@/services/api";
import { UserInfo } from "./user-info";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Search,
  History,
  Settings,
  Building,
  Eye,
  EyeOff,
  Lock,
  Check,
  X,
} from "lucide-react";
import type { User } from "@/types";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatMoney } from "@/lib/format-number";
import { Logo } from "@/components/logo";
import { ThemeToggleSwitch } from "./theme-toggle";

export function Header() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{
    cars: any[];
    contacts: any[];
    notes: any[];
    transacciones: any[];
  } | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editDealershipName, setEditDealershipName] = useState("");
  const [editDealershipLogo, setEditDealershipLogo] = useState<string | null>(
    null,
  );
  const [editTelefono, setEditTelefono] = useState("");
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsError, setSettingsError] = useState("");
  const [pwCurrent, setPwCurrent] = useState("");
  const [pwNew, setPwNew] = useState("");
  const [pwConfirm, setPwConfirm] = useState("");
  const [pwShow, setPwShow] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const router = useRouter();
  const pathname = usePathname();
  const user = getCurrentUser();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const data: any = await authApi.getCurrentUser();
        const userObj = data.user || data;
        setUserData(userObj);
        setCurrentUser(userObj);
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };
    fetchUserData();
  }, []);

  useEffect(() => {
    setSearchQuery("");
    setSearchResults(null);
    setShowResults(false);
  }, [pathname]);

  useEffect(() => {
    if (settingsOpen) {
      const currentUser = userData || getCurrentUser();
      if (currentUser) {
        setEditName(currentUser.nombre_completo || currentUser.name || "");
        setEditEmail(currentUser.email || "");
        setEditDealershipName(
          currentUser.nombre_concesionaria || currentUser.dealershipName || "",
        );
        setEditDealershipLogo(currentUser.dealershipLogo || null);
        setEditTelefono(currentUser.telefono || "");
      }
    }
  }, [settingsOpen, userData]);

  const isHistoric = pathname === "/historico";

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length > 0 && !isHistoric) {
      const results = searchAll(query);
      setSearchResults({
        cars: results.cars,
        contacts: results.contacts,
        notes: results.notes,
        transacciones: [],
      });
      setShowResults(true);
    } else if (query.length > 0 && isHistoric) {
      const transacciones = getTransacciones();
      const cars = getCars();
      const notas = getNotes().filter((n) => n.tipo_nota === "gasto");

      const queryLower = query.toLowerCase();
      const filteredTransacciones = transacciones.filter((t) => {
        const car = cars.find((c) => c.id_vehiculo === t.id_vehiculo);
        const carName = car
          ? `${car.fabricante} ${car.modelo}`.toLowerCase()
          : "";
        const contact = getContacts().find((c) => c.id === t.id_contacto);
        const contactName = contact?.nombre_completo?.toLowerCase() || "";
        return (
          carName.includes(queryLower) ||
          contactName.includes(queryLower) ||
          t.notas?.toLowerCase().includes(queryLower)
        );
      });

      const filteredGastos = notas.filter(
        (n) =>
          n.contenido.toLowerCase().includes(queryLower) ||
          (n.id_vehiculo &&
            cars.find(
              (c) =>
                c.id_vehiculo === n.id_vehiculo &&
                `${c.fabricante} ${c.modelo}`
                  .toLowerCase()
                  .includes(queryLower),
            )),
      );

      setSearchResults({
        cars: [],
        contacts: [],
        notes: [],
        transacciones: [...filteredTransacciones, ...filteredGastos],
      });
      setShowResults(true);
    } else {
      setSearchResults(null);
      setShowResults(false);
    }
  };

  const handleLogout = () => {
    clearCurrentUser();
    router.push("/login");
  };

  const handleSaveSettings = async () => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      setSettingsError("No hay usuario conectado. Por favor, inicia sesión.");
      return;
    }

    setSettingsLoading(true);
    setSettingsError("");

    try {
      const updatedUser = await authApi.updateUser({
        nombre_completo: editName,
        telefono: editTelefono,
        nombre_concesionaria: editDealershipName,
      });

      setCurrentUser({
        ...currentUser,
        ...updatedUser,
        name: updatedUser.nombre_completo || updatedUser.name || editName,
        dealershipName:
          updatedUser.nombre_concesionaria ||
          updatedUser.dealershipName ||
          editDealershipName,
      });

      setSettingsOpen(false);
      window.location.reload();
    } catch (err: any) {
      setSettingsError(err.message || "Error al guardar los cambios");
    } finally {
      setSettingsLoading(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxSize = 500 * 1024;
    if (file.size > maxSize) {
      alert("La imagen es muy grande. Máximo 500KB permitidos.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setEditDealershipLogo(result);
    };
    reader.onerror = () => {
      alert("Error al leer el archivo.");
    };
    reader.readAsDataURL(file);
  };

  const handleChangePassword = async () => {
    setPwError("");
    setPwSuccess(false);

    if (!pwCurrent || !pwNew || !pwConfirm) {
      setPwError("Todos los campos son obligatorios");
      return;
    }
    if (pwNew.length < 6) {
      setPwError("La nueva contraseña debe tener al menos 6 caracteres");
      return;
    }
    if (pwNew !== pwConfirm) {
      setPwError("Las contraseñas nuevas no coinciden");
      return;
    }

    setPwLoading(true);
    try {
      await authApi.changePassword(pwCurrent, pwNew);
      setPwSuccess(true);
      setPwCurrent("");
      setPwNew("");
      setPwConfirm("");
    } catch (err: any) {
      setPwError(err.message || "Error al cambiar la contraseña");
    } finally {
      setPwLoading(false);
    }
  };

  const getCarInfo = (id_vehiculo: string) => {
    const cars = getCars();
    const car = cars.find((c) => c.id_vehiculo === id_vehiculo);
    return car
      ? `${car.fabricante} ${car.modelo} (${car.anio})`
      : "Vehículo no encontrado";
  };

  const displayUser = userData || user;

  return (
    <header className="flex items-center justify-between bg-transparent px-4 py-3">
      <button
        onClick={() => router.push("/")}
        className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white p-2 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
      >
        <div className="relative h-8 w-8 overflow-hidden rounded">
          {displayUser?.dealershipLogo ? (
            <img
              src={displayUser.dealershipLogo}
              alt="Logo"
              className="h-full w-full object-contain"
            />
          ) : (
            <Logo />
          )}
        </div>
        <span className="text-lg font-semibold text-gray-900 transition-colors hover:text-blue-600 dark:text-white dark:hover:text-blue-400">
          {displayUser?.nombre_concesionaria ||
            displayUser?.dealershipName ||
            "Panel de Control"}
        </span>
      </button>

      <div className="flex items-center gap-2">
        <Popover open={searchOpen} onOpenChange={setSearchOpen}>
          <PopoverTrigger asChild>
            <button className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300">
              <Search className="size-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0" align="end">
            <div className="relative">
              <input
                type="search"
                placeholder={
                  isHistoric
                    ? "Buscar en movimientos..."
                    : "Buscar en vehículos, contactos, notas..."
                }
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full rounded-md border-0 border-b border-gray-200 bg-transparent px-4 py-3 text-sm outline-none focus:border-b-2 focus:border-blue-500 dark:border-gray-700"
              />
            </div>
            {showResults && searchResults && !isHistoric && (
              <div className="max-h-80 overflow-auto p-2">
                {searchResults.cars.length === 0 &&
                searchResults.contacts.length === 0 &&
                searchResults.notes.length === 0 ? (
                  <p className="p-2 text-sm text-gray-500">Sin resultados</p>
                ) : (
                  <>
                    {searchResults.cars.length > 0 && (
                      <div className="mb-2">
                        <p className="px-2 py-1 text-xs font-medium text-gray-500">
                          Vehículos
                        </p>
                        {searchResults.cars.slice(0, 5).map((car) => (
                          <button
                            key={car.id_vehiculo}
                            onClick={() => {
                              setSearchOpen(false);
                              setSearchQuery("");
                              window.dispatchEvent(
                                new CustomEvent("search-select", {
                                  detail: { type: "car", id: car.id_vehiculo },
                                }),
                              );
                            }}
                            className="w-full rounded px-2 py-1.5 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                          >
                            <span className="font-medium">
                              {car.fabricante} {car.modelo}
                            </span>
                            <span className="ml-2 text-gray-500">
                              ({car.anio})
                            </span>
                          </button>
                        ))}
                        {searchResults.cars.length > 5 && (
                          <p className="px-2 py-1 text-xs text-gray-400">
                            +{searchResults.cars.length - 5} más
                          </p>
                        )}
                      </div>
                    )}
                    {searchResults.contacts.length > 0 && (
                      <div className="mb-2">
                        <p className="px-2 py-1 text-xs font-medium text-gray-500">
                          Contactos
                        </p>
                        {searchResults.contacts.slice(0, 5).map((contact) => (
                          <button
                            key={contact.id}
                            onClick={() => {
                              setSearchOpen(false);
                              setSearchQuery("");
                              window.dispatchEvent(
                                new CustomEvent("search-select", {
                                  detail: { type: "contact", id: contact.id_contacto || contact.id },
                                }),
                              );
                            }}
                            className="w-full rounded px-2 py-1.5 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                          >
                            {contact.nombre_completo}
                          </button>
                        ))}
                        {searchResults.contacts.length > 5 && (
                          <p className="px-2 py-1 text-xs text-gray-400">
                            +{searchResults.contacts.length - 5} más
                          </p>
                        )}
                      </div>
                    )}
                    {searchResults.notes.length > 0 && (
                      <div>
                        <p className="px-2 py-1 text-xs font-medium text-gray-500">
                          Notas
                        </p>
                        {searchResults.notes.slice(0, 5).map((note) => (
                          <button
                            key={note.id}
                            onClick={() => {
                              setSearchOpen(false);
                              setSearchQuery("");
                              window.dispatchEvent(
                                new CustomEvent("search-select", {
                                  detail: { type: "note", id: note.id_nota || note.id },
                                }),
                              );
                            }}
                            className="w-full rounded px-2 py-1.5 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                          >
                            <span className="line-clamp-1">
                              {note.contenido}
                            </span>
                          </button>
                        ))}
                        {searchResults.notes.length > 5 && (
                          <p className="px-2 py-1 text-xs text-gray-400">
                            +{searchResults.notes.length - 5} más
                          </p>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
            {showResults && searchResults && isHistoric && (
              <div className="max-h-80 overflow-auto p-2">
                {searchResults.transacciones.length === 0 ? (
                  <p className="p-2 text-sm text-gray-500">Sin resultados</p>
                ) : (
                  <div className="space-y-2">
                    {searchResults.transacciones.slice(0, 10).map((t, idx) => {
                      const isGasto = t.tipo_nota === "gasto";
                      return (
                        <Card key={t.id || idx} className="p-3">
                          <div className="flex items-center justify-between">
                            <span
                              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                                isGasto
                                  ? "bg-red-100 text-red-700"
                                  : t.tipo === "venta"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-orange-100 text-orange-700"
                              }`}
                            >
                              {isGasto
                                ? "Gasto"
                                : t.tipo === "venta"
                                  ? "Venta"
                                  : "Devolución"}
                            </span>
                            {t.monto && (
                              <span className="text-sm font-medium text-red-600">
                                {formatMoney(t.monto)}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-sm font-medium">
                            {t.id_vehiculo
                              ? getCarInfo(t.id_vehiculo)
                              : "Sin vehículo"}
                          </p>
                          <p className="line-clamp-2 text-xs text-gray-500">
                            {t.contenido || t.notas}
                          </p>
                        </Card>
                      );
                    })}
                    {searchResults.transacciones.length > 10 && (
                      <p className="px-2 py-1 text-xs text-gray-400">
                        +{searchResults.transacciones.length - 10} más
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </PopoverContent>
        </Popover>

        <ThemeToggleSwitch />

        <Popover open={userOpen} onOpenChange={setUserOpen}>
          <PopoverTrigger asChild>
            <button className="flex h-9 items-center gap-2 rounded-full border border-gray-300 bg-white px-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300">
              <span>
                {displayUser?.nombre_completo || displayUser?.name || "Usuario"}
              </span>
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-40 p-2" align="end">
            <button
              onClick={() => {
                setUserOpen(false);
                setSettingsOpen(true);
              }}
              className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <Settings className="size-4" />
              Configurar
            </button>
            <button
              onClick={() => {
                setUserOpen(false);
                router.push("/historico");
              }}
              className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <History className="size-4" />
              Historial
            </button>
            <button
              onClick={() => {
                setUserOpen(false);
                handleLogout();
              }}
              className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              Cerrar sesión
            </button>
          </PopoverContent>
        </Popover>
      </div>

      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Configurar Usuario</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Logo de la Concesionaria</Label>
              <div className="flex items-center gap-4">
                <div className="relative h-16 w-16 overflow-hidden rounded-lg border">
                  {editDealershipLogo || getCurrentUser()?.dealershipLogo ? (
                    <img
                      src={
                        editDealershipLogo ||
                        getCurrentUser()?.dealershipLogo ||
                        ""
                      }
                      alt="Logo"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <Logo />
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="logoUpload"
                    className="cursor-pointer rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
                  >
                    Subir imagen
                  </label>
                  <input
                    id="logoUpload"
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  {(editDealershipLogo || user?.dealershipLogo) && (
                    <button
                      type="button"
                      onClick={() => setEditDealershipLogo(null)}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Eliminar
                    </button>
                  )}
                </div>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="editName">Nombre</Label>
              <Input
                id="editName"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Tu nombre"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="editEmail">Correo electrónico</Label>
              <Input
                id="editEmail"
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                placeholder="tu@email.com"
              />
            </div>
            <div className="grid gap-2">
              <Label>Contraseña</Label>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPasswordModalOpen(true)}
                className="flex items-center gap-2 text-gray-600"
              >
                <Lock className="size-4" />
                Cambiar Contraseña
              </Button>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="editTelefono">Teléfono</Label>
              <Input
                id="editTelefono"
                type="tel"
                value={editTelefono}
                onChange={(e) => setEditTelefono(e.target.value)}
                placeholder="+54 11 1234 5678"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="editDealershipName">
                Nombre de la Concesionaria
              </Label>
              <Input
                id="editDealershipName"
                value={editDealershipName}
                onChange={(e) => setEditDealershipName(e.target.value)}
                placeholder="Mi Concesionaria"
              />
            </div>
            {settingsError && (
              <div className="text-sm text-red-600">{settingsError}</div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setSettingsOpen(false)}
              disabled={settingsLoading}
            >
              Cancelar
            </Button>
            <Button onClick={handleSaveSettings} disabled={settingsLoading}>
              {settingsLoading ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={passwordModalOpen} onOpenChange={setPasswordModalOpen}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="size-5" />
              Cambiar Contraseña
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-5 py-4">
            <div className="grid gap-2">
              <Label htmlFor="pwCurrent">Contraseña Actual</Label>
              <div className="relative">
                <Input
                  id="pwCurrent"
                  type={pwShow ? "text" : "password"}
                  value={pwCurrent}
                  onChange={(e) => { setPwCurrent(e.target.value); setPwSuccess(false); }}
                  placeholder="Ingrese su contraseña actual"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="pwNew">Nueva Contraseña</Label>
              <div className="relative">
                <Input
                  id="pwNew"
                  type={pwShow ? "text" : "password"}
                  value={pwNew}
                  onChange={(e) => { setPwNew(e.target.value); setPwSuccess(false); }}
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="pwConfirm">Confirmar Nueva Contraseña</Label>
              <div className="relative">
                <Input
                  id="pwConfirm"
                  type={pwShow ? "text" : "password"}
                  value={pwConfirm}
                  onChange={(e) => { setPwConfirm(e.target.value); setPwSuccess(false); }}
                  placeholder="Repita la nueva contraseña"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPwShow(!pwShow)}
              className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700"
            >
              {pwShow ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              {pwShow ? "Ocultar" : "Mostrar"} contraseñas
            </button>

            {pwError && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                <X className="size-4 shrink-0" />
                {pwError}
              </div>
            )}

            {pwSuccess && (
              <div className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
                <Check className="size-4 shrink-0" />
                Contraseña actualizada exitosamente
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setPasswordModalOpen(false);
                setPwCurrent("");
                setPwNew("");
                setPwConfirm("");
                setPwError("");
                setPwSuccess(false);
              }}
              disabled={pwLoading}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleChangePassword}
              disabled={pwLoading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {pwLoading ? "Cambiando..." : "Cambiar Contraseña"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}
