"use client";

import { ChevronUpIcon } from "@/assets/icons";
import {
  Dropdown,
  DropdownContent,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { LogOutIcon, SettingsIcon, UserIcon } from "./icons";

interface UserInfoProps {
  onLogout?: () => void;
  userName?: string;
}

export function UserInfo({ onLogout, userName }: UserInfoProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [displayName, setDisplayName] = useState("Usuario");

  useEffect(() => {
    setMounted(true);
    setDisplayName(userName || "Usuario");
  }, [userName]);

  const USER = {
    name: displayName,
    email: "admin@concesionaria.com",
    img: `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=5750F1&color=fff&size=128&bold=true`,
  };

  return (
    <Dropdown isOpen={isOpen} setIsOpen={setIsOpen}>
      <DropdownTrigger className="rounded align-middle outline-none ring-primary ring-offset-2 focus-visible:ring-1 dark:ring-offset-gray-dark">
        <span className="sr-only">Mi Cuenta</span>

        <figure className="flex items-center gap-3">
          {mounted ? (
            <Image
              src={USER.img}
              className="size-8 rounded-full"
              alt={`Avatar de ${USER.name}`}
              role="presentation"
              width={32}
              height={32}
              unoptimized
            />
          ) : (
            <div className="size-8 rounded-full bg-gray-300" />
          )}
          <figcaption className="hidden items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300 sm:flex">
            <span>{mounted ? USER.name : "..."}</span>

            <ChevronUpIcon
              aria-hidden
              className={cn(
                "rotate-180 transition-transform",
                isOpen && "rotate-0",
              )}
              strokeWidth={1.5}
            />
          </figcaption>
        </figure>
      </DropdownTrigger>

      <DropdownContent
        className="min-w-[200px] border border-gray-200 bg-white shadow-md dark:border-gray-700 dark:bg-gray-dark"
        align="end"
      >
        <h2 className="sr-only">Información del usuario</h2>

        <div className="flex items-center gap-3 px-4 py-3">
          {mounted ? (
            <Image
              src={USER.img}
              className="size-10 rounded-full"
              alt={`Avatar de ${USER.name}`}
              role="presentation"
              width={40}
              height={40}
              unoptimized
            />
          ) : (
            <div className="size-10 rounded-full bg-gray-300" />
          )}

          <div className="text-sm">
            <div className="font-medium text-gray-900 dark:text-white">
              {mounted ? USER.name : "..."}
            </div>
            <div className="text-gray-500 dark:text-gray-400">{USER.email}</div>
          </div>
        </div>

        <hr className="border-gray-200 dark:border-gray-700" />

        <div className="p-2">
          <button
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
            onClick={() => {
              setIsOpen(false);
              onLogout?.();
            }}
          >
            <LogOutIcon className="size-4" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </DropdownContent>
    </Dropdown>
  );
}
