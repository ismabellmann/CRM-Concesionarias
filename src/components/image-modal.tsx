"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { X, Upload, Image as ImageIcon } from "lucide-react";

interface ImageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  carId: string;
  imagenes: { url: string; id: string }[];
  onSave: (images: { url: string; id: string }[]) => void;
  uploading?: boolean;
}

export function ImageUploadModal({
  open,
  onOpenChange,
  carId,
  imagenes,
  onSave,
  uploading = false,
}: ImageModalProps) {
  const [images, setImages] = useState<{ url: string; id: string }[]>(imagenes);
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remainingSlots = 20 - images.length;
    const filesToProcess = Array.from(files).slice(0, remainingSlots);

    const formData = new FormData();
    filesToProcess.forEach((file) => {
      formData.append("imagenes", file);
    });
    formData.append("id_vehiculo", carId);

    try {
      uploading = true;
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://192.168.0.166:3400/api"}/inv/vehiculo/imagenes`,
        {
          method: "POST",
          body: formData,
          headers: {
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        },
      );

      if (!response.ok) throw new Error("Error uploading");

      const data = await response.json();
      const newImages = data.imagenes.map((url: string, i: number) => ({
        url,
        id: data.ids?.[i] || url.split('/').pop(),
      }));
      setImages((prev) => [...prev, ...newImages]);
      setUploadProgress(0);
    } catch (error) {
      console.error("Upload error:", error);
    } finally {
      uploading = false;
    }
  };

  const handleRemoveImage = async (index: number) => {
    const image = images[index];

    try {
      const token = localStorage.getItem("authToken");
      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://192.168.0.166:3400/api"}/inv/vehiculo/imagenes/${image.id}?id_vehiculo=${carId}`,
        {
          method: "DELETE",
          headers: {
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        },
      );
    } catch (error) {
      console.error("Error deleting image:", error);
    }

    setImages((prev) => prev.filter((_, i) => i !== index));
    if (selectedImage === index) setSelectedImage(null);
    if (selectedImage !== null && selectedImage > index) {
      setSelectedImage(selectedImage - 1);
    }
  };

  const handleSave = () => {
    onSave(images);
    onOpenChange(false);
  };

  const handleClose = () => {
    setImages(imagenes);
    setSelectedImage(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Imágenes del Vehículo</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="flex items-center justify-center">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={images.length >= 20 || uploading}
              className="gap-2"
            >
              <Upload className="size-4" />
              {uploading ? "Subiendo..." : `Subir imágenes (${images.length}/20)`}
            </Button>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-4 gap-2">
              {images.map((img, index) => (
                <div
                  key={img.id}
                  className={`relative aspect-square cursor-pointer overflow-hidden rounded-md border-2 ${
                    index === 0
                      ? "border-blue-500 ring-2 ring-blue-200"
                      : "border-gray-200"
                  }`}
                  onClick={() => setSelectedImage(index)}
                >
                  <img
                    src={img.url}
                    alt={`Imagen ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                  {index === 0 && (
                    <span className="absolute bottom-0 left-0 right-0 bg-blue-500 px-1 py-0.5 text-center text-xs text-white">
                      Principal
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveImage(index);
                    }}
                    className="absolute right-1 top-1 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {images.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-gray-500">
              <ImageIcon className="mb-2 size-12" />
              <p>No hay imágenes. Sube hasta 20 fotos del vehículo.</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Guardar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface ImagePreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imagenes: { url: string; id: string }[];
  carInfo: {
    fabricante: string;
    modelo: string;
    anio: number;
    color: string;
    kilometros: string;
    tipo_caja: string;
    precio_vidriera: string;
  };
  currentIndex: number;
  onIndexChange: (index: number) => void;
}

export function ImagePreviewModal({
  open,
  onOpenChange,
  imagenes,
  carInfo,
  currentIndex,
  onIndexChange,
}: ImagePreviewModalProps) {
  if (!imagenes || imagenes.length === 0) return null;

  const validIndex = currentIndex >= imagenes.length ? 0 : currentIndex;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-hidden p-0 sm:max-w-[800px]">
        <div className="flex flex-col md:flex-row">
          <div className="relative flex-1 bg-black">
            <img
              src={imagenes[validIndex].url}
              alt={`Imagen ${validIndex + 1}`}
              className="h-full w-full object-contain"
              style={{ maxHeight: "60vh" }}
            />
            {imagenes.length > 1 && (
              <>
                <button
                  onClick={() =>
                    onIndexChange(
                      (validIndex - 1 + imagenes.length) % imagenes.length,
                    )
                  }
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 hover:bg-white"
                >
                  ←
                </button>
                <button
                  onClick={() =>
                    onIndexChange((validIndex + 1) % imagenes.length)
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 hover:bg-white"
                >
                  →
                </button>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-white">
                  {validIndex + 1} / {imagenes.length}
                </div>
              </>
            )}
          </div>
          <div className="w-full border-t p-4 md:w-64 md:border-l md:border-t-0">
            <h3 className="mb-2 text-lg font-bold">
              {carInfo.fabricante} {carInfo.modelo}
            </h3>
            <div className="space-y-1 text-sm text-gray-600">
              <p>
                <strong>Año:</strong> {carInfo.anio}
              </p>
              <p>
                <strong>Color:</strong> {carInfo.color}
              </p>
              <p>
                <strong>Kilómetros:</strong> {carInfo.kilometros}
              </p>
              <p>
                <strong>Caja:</strong>{" "}
                {carInfo.tipo_caja === "automatico" ? "Automático" : "Manual"}
              </p>
              <p className="text-lg font-bold text-green-600">
                {carInfo.precio_vidriera}
              </p>
            </div>
            {imagenes.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-1">
                {imagenes.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => onIndexChange(index)}
                    className={`aspect-square overflow-hidden rounded border ${
                      index === currentIndex
                        ? "border-blue-500"
                        : "border-gray-300"
                    }`}
                  >
                    <img
                      src={img.url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
