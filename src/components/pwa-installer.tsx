"use client";

import { useServiceWorker } from "@/hooks/use-service-worker";

export function PWAInstaller() {
  useServiceWorker();
  return null;
}
