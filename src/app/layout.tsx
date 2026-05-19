import type { Metadata, Viewport } from "next";
import "@/css/satoshi.css";
import "@/css/style.css";

import "flatpickr/dist/flatpickr.min.css";
import "jsvectormap/dist/jsvectormap.css";

import type { PropsWithChildren } from "react";
import { Providers } from "./providers";
import { PWAInstaller } from "@/components/pwa-installer";
import { DevConnectionModal } from "@/components/DevConnectionModal";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#5750F1",
};

export const metadata: Metadata = {
  title: {
    template: "%s | Concesionaria Dashboard",
    default: "Concesionaria Dashboard",
  },
  description: "Panel de gestión para concesionaria de vehículos",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Concesionaria",
  },
  icons: {
    apple: [
      { url: "/icons/icon-192x192.png", sizes: "192x192" },
      { url: "/icons/icon-512x512.png", sizes: "512x512" },
    ],
  },
};

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body>
        <Providers>
          <PWAInstaller />
          <DevConnectionModal />
          {children}
        </Providers>
      </body>
    </html>
  );
}
