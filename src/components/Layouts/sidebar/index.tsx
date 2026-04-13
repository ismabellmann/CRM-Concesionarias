"use client";

import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebarContext } from "./sidebar-context";
import { HomeIcon } from "./icons";
import { History, ChevronLeft, ChevronRight } from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();
  const { isMobile, isOpen, setIsOpen, toggleSidebar } = useSidebarContext();
  const isCollapsed = !isOpen && !isMobile;

  return (
    <>
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={cn(
          "h-screen border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-dark",
          isMobile
            ? "fixed bottom-0 top-0 z-50 w-64"
            : isCollapsed
              ? "w-16 shrink-0"
              : "w-56 shrink-0",
        )}
      >
        <div className="flex h-full flex-col items-center py-4">
          <Link href="/" className="mb-6 p-2">
            <Logo />
          </Link>

          <nav className="flex w-full flex-col gap-2 px-2">
            <Link
              href="/"
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                pathname === "/"
                  ? "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
                  : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800",
                isCollapsed && "justify-center",
              )}
            >
              <HomeIcon className="size-5 shrink-0" />
              {!isCollapsed && <span className="whitespace-nowrap">Panel</span>}
            </Link>

            <Link
              href="/historico"
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                pathname === "/historico"
                  ? "bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400"
                  : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800",
                isCollapsed && "justify-center",
              )}
            >
              <History className="size-5 shrink-0" />
              {!isCollapsed && (
                <span className="whitespace-nowrap">Histórico</span>
              )}
            </Link>
          </nav>

          <button
            onClick={toggleSidebar}
            className={cn(
              "mt-auto rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800",
              isCollapsed && "w-full justify-center",
            )}
          >
            {isCollapsed ? (
              <ChevronRight className="size-5 text-gray-600 dark:text-gray-400" />
            ) : (
              <ChevronLeft className="size-5 text-gray-600 dark:text-gray-400" />
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
