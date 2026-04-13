"use client";

<<<<<<< Updated upstream
import { SearchIcon } from "@/assets/icons";
import Image from "next/image";
import Link from "next/link";
=======
import { useState, useEffect } from "react";
import { SearchIcon } from "@/assets/icons";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
>>>>>>> Stashed changes
import { useSidebarContext } from "../sidebar/sidebar-context";
import { MenuIcon } from "./icons";
import { Notification } from "./notification";
import { ThemeToggleSwitch } from "./theme-toggle";
import { UserInfo } from "./user-info";
<<<<<<< Updated upstream

export function Header() {
  const { toggleSidebar, isMobile } = useSidebarContext();
=======
import { getCurrentUser, clearCurrentUser, searchAll } from "@/utils/storage";

export function Header() {
  const { toggleSidebar, isMobile } = useSidebarContext();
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
>>>>>>> Stashed changes

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stroke bg-white px-4 py-5 shadow-1 dark:border-stroke-dark dark:bg-gray-dark md:px-5 2xl:px-10">
      <button
        onClick={toggleSidebar}
        className="rounded-lg border px-1.5 py-1 dark:border-stroke-dark dark:bg-[#020D1A] hover:dark:bg-[#FFFFFF1A] lg:hidden"
      >
        <MenuIcon />
        <span className="sr-only">Toggle Sidebar</span>
      </button>

      {isMobile && (
        <Link href={"/"} className="ml-2 max-[430px]:hidden min-[375px]:ml-4">
          <Image
            src={"/images/logo/logo-icon.svg"}
            width={32}
            height={32}
            alt=""
            role="presentation"
          />
        </Link>
      )}

      <div className="max-xl:hidden">
        <h1 className="mb-0.5 text-heading-5 font-bold text-dark dark:text-white">
          Dashboard
        </h1>
<<<<<<< Updated upstream
        <p className="font-medium">Next.js Admin Dashboard Solution</p>
=======
        <p className="font-medium">Concesionaria</p>
>>>>>>> Stashed changes
      </div>

      <div className="flex flex-1 items-center justify-end gap-2 min-[375px]:gap-4">
        <div className="relative w-full max-w-[300px]">
          <input
            type="search"
<<<<<<< Updated upstream
            placeholder="Search"
=======
            placeholder="Buscar autos, contactos, notas..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            onBlur={() => setTimeout(() => setShowResults(false), 200)}
>>>>>>> Stashed changes
            className="flex w-full items-center gap-3.5 rounded-full border bg-gray-2 py-3 pl-[53px] pr-5 outline-none transition-colors focus-visible:border-primary dark:border-dark-3 dark:bg-dark-2 dark:hover:border-dark-4 dark:hover:bg-dark-3 dark:hover:text-dark-6 dark:focus-visible:border-primary"
          />

          <SearchIcon className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 max-[1015px]:size-5" />
<<<<<<< Updated upstream
=======

          {showResults && searchResults && (
            <div className="absolute top-full mt-2 w-full rounded-lg border bg-white shadow-lg dark:border-gray-700 dark:bg-gray-dark">
              <div className="p-3">
                <p className="mb-2 text-sm font-medium text-gray-500">
                  Resultados:
                </p>
                <div className="space-y-1">
                  <div className="flex justify-between rounded bg-gray-50 px-3 py-2 dark:bg-gray-800">
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Vehículos
                    </span>
                    <span className="font-medium text-blue-600">
                      {searchResults.cars}
                    </span>
                  </div>
                  <div className="flex justify-between rounded bg-gray-50 px-3 py-2 dark:bg-gray-800">
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Contactos
                    </span>
                    <span className="font-medium text-green-600">
                      {searchResults.contacts}
                    </span>
                  </div>
                  <div className="flex justify-between rounded bg-gray-50 px-3 py-2 dark:bg-gray-800">
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Notas
                    </span>
                    <span className="font-medium text-purple-600">
                      {searchResults.notes}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
>>>>>>> Stashed changes
        </div>

        <ThemeToggleSwitch />

<<<<<<< Updated upstream
        <Notification />

        <div className="shrink-0">
          <UserInfo />
=======
        <div className="shrink-0">
          <UserInfo
            onLogout={handleLogout}
            userName={user?.name || "Usuario"}
          />
>>>>>>> Stashed changes
        </div>
      </div>
    </header>
  );
}
