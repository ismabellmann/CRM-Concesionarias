"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser, clearCurrentUser, searchAll } from "@/utils/storage";
import { UserInfo } from "./user-info";

export function Header() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{
    cars: number;
    contacts: number;
    notes: number;
  } | null>(null);
  const [showResults, setShowResults] = useState(false);
  const router = useRouter();

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length > 0) {
      const results = searchAll(query);
      setSearchResults({
        cars: results.cars.length,
        contacts: results.contacts.length,
        notes: results.notes.length,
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

  const user = getCurrentUser();

  return (
    <header className="flex h-12 items-center justify-between border-b border-gray-200 bg-white px-4 dark:border-gray-700 dark:bg-gray-dark">
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
          Panel de Control
        </h1>
      </div>

      <div className="flex flex-1 items-center justify-end gap-3">
        <div className="relative w-64">
          <input
            type="search"
            placeholder="Buscar..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            onBlur={() => setTimeout(() => setShowResults(false), 200)}
            className="h-8 w-full rounded-md border border-gray-300 bg-gray-50 px-3 text-sm outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-gray-800"
          />

          {showResults && searchResults && (
            <div className="absolute right-0 top-full mt-1 w-48 rounded-md border bg-white py-2 shadow-lg dark:border-gray-700 dark:bg-gray-dark">
              <div className="px-3 py-1 text-xs font-medium text-gray-500">
                Resultados:
              </div>
              <div className="flex justify-between px-3 py-1 text-sm">
                <span className="text-gray-600 dark:text-gray-300">
                  Vehículos
                </span>
                <span className="font-medium text-blue-600">
                  {searchResults.cars}
                </span>
              </div>
              <div className="flex justify-between px-3 py-1 text-sm">
                <span className="text-gray-600 dark:text-gray-300">
                  Contactos
                </span>
                <span className="font-medium text-green-600">
                  {searchResults.contacts}
                </span>
              </div>
              <div className="flex justify-between px-3 py-1 text-sm">
                <span className="text-gray-600 dark:text-gray-300">Notas</span>
                <span className="font-medium text-purple-600">
                  {searchResults.notes}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0">
          <UserInfo
            onLogout={handleLogout}
            userName={user?.name || "Usuario"}
          />
        </div>
      </div>
    </header>
  );
}
