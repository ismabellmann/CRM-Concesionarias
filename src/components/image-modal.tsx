"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { X, Upload, Image as ImageIcon, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://192.168.0.166:3400/api";

interface ImageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  carId: string;
  carImages?: string[];
  onSave: (images: { url: string; id: string }[], mainImage: string | null) => void;
}

export function ImageUploadModal({
  open,
  onOpenChange,
  carId,
  carImages,
  onSave,
}: ImageModalProps) {
  const [images, setImages] = useState<{ url: string; id: string; predeterminada: boolean }[]>([]);
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingAll, setDeletingAll] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const mapImages = (data: any) =>
    (data.imagenes || []).map((img: any, i: number) => {
      if (typeof img === "string") {
        return { url: img, id: img.split('/').pop() || String(i), predeterminada: i === 0 };
      }
      return { url: img.url, id: String(img.id_foto || img.id_imagen), predeterminada: img.predeterminada };
    });

  const fetchImages = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE}/inv/vehiculo/${carId}/imagenes`, {
        headers: { ...(token && { Authorization: `Bearer ${token}` }) },
      });
      if (response.ok) {
        const data = await response.json();
        const mapped = mapImages(data);
        setImages(mapped);
        setSelectedImage((prev) => (mapped.length > 0 ? (prev ?? 0) : null));
      }
    } catch (error) {
      console.error("Error fetching images:", error);
    }
  };

  useEffect(() => {
    if (open && carId) {
      setLoading(true);
      fetchImages().catch(() => {
        if (carImages && carImages.length > 0) {
          const mapped = carImages.map((url, i) => ({
            url,
            id: url.split('/').pop() || String(i),
            predeterminada: i === 0,
          }));
          setImages(mapped);
          setSelectedImage(mapped.length > 0 ? 0 : null);
        }
      }).finally(() => setLoading(false));
    }
  }, [open, carId]);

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
      setUploading(true);
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE}/inv/vehiculo/imagenes`, {
        method: "POST",
        body: formData,
        headers: { ...(token && { Authorization: `Bearer ${token}` }) },
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => "");
        console.error("Upload failed:", response.status, errText);
        throw new Error(`Error uploading (${response.status}): ${errText}`);
      }

      const res = await fetch(`${API_BASE}/inv/vehiculo/${carId}/imagenes`, {
        headers: { ...(token && { Authorization: `Bearer ${token}` }) },
      });
      if (res.ok) {
        const data = await res.json();
        setImages(mapImages(data));
      }
      setSelectedImage(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      console.error("Upload error:", error);
    } finally {
      setUploading(false);
    }
  };

  const handleMoveImage = (index: number, direction: "up" | "down") => {
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= images.length) return;
    const reordered = [...images];
    [reordered[index], reordered[newIndex]] = [reordered[newIndex], reordered[index]];
    setImages(reordered);
    if (selectedImage === index) setSelectedImage(newIndex);
    else if (selectedImage === newIndex) setSelectedImage(index);
  };

  const handleRemoveImage = async (index: number) => {
    const image = images[index];
    await fetch(`${API_BASE}/inv/vehiculo/${carId}/imagenes/${image.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
    });
    await fetchImages();
  };

  const handleDeleteAll = async () => {
    setDeletingAll(true);
    try {
      await fetch(`${API_BASE}/inv/vehiculo/${carId}/imagenes`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
      });
      setImages([]);
      setSelectedImage(null);
    } catch (error) {
      console.error("Error deleting all images:", error);
    } finally {
      setDeletingAll(false);
    }
  };

  const handleSetDefault = (index: number) => {
    setImages((prev) => prev.map((img, i) => ({ ...img, predeterminada: i === index })));
  };

  const handleSave = async () => {
    const defaultImg = images.find((img) => img.predeterminada) || images[0] || null;
    if (defaultImg) {
      try {
        const token = localStorage.getItem("authToken");
        await fetch(`${API_BASE}/inv/vehiculo/${carId}/imagenes/${defaultImg.id}/default`, {
          method: "PUT",
          headers: { ...(token && { Authorization: `Bearer ${token}` }) },
        });
      } catch (error) {
        console.error("Error setting default image:", error);
      }
    }
    const mainImage = defaultImg?.url || null;
    onSave(images, mainImage);
    onOpenChange(false);
  };

  const handleClose = () => {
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
              disabled={images.length >= 20 || uploading || loading}
              className="gap-2"
            >
              {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
              {loading ? "Cargando..." : uploading ? "Subiendo..." : `Subir imágenes (${images.length}/20)`}
            </Button>
          </div>

          {loading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="size-8 animate-spin text-gray-400" />
            </div>
          )}

          {!loading && selectedImage !== null && images.length > 0 && (
            <div className="relative overflow-hidden rounded-lg bg-black">
              <img
                src={images[selectedImage].url}
                alt={`Imagen ${selectedImage + 1}`}
                className="mx-auto h-64 w-full object-contain"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedImage(
                        (selectedImage - 1 + images.length) % images.length,
                      )
                    }
                    className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                  >
                    <ChevronLeft className="size-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedImage(
                        (selectedImage + 1) % images.length,
                      )
                    }
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                  >
                    <ChevronRight className="size-5" />
                  </button>
                </>
              )}
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">
                {selectedImage + 1} / {images.length}
              </div>
            </div>
          )}

          {!loading && images.length > 0 && (
            <div className="grid grid-cols-4 gap-2">
              {images.map((img, index) => (
                <div
                  key={img.id}
                  className={`relative aspect-square cursor-pointer overflow-hidden rounded-md border-2 ${
                    selectedImage === index
                      ? "border-blue-500 ring-2 ring-blue-200"
                      : img.predeterminada
                        ? "border-amber-400"
                        : "border-gray-200"
                  }`}
                  onClick={() => setSelectedImage(index)}
                >
                  <img
                    src={img.url}
                    alt={`Imagen ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                  {img.predeterminada ? (
                    <span className="absolute bottom-0 left-0 right-0 bg-amber-500 px-1 py-0.5 text-center text-xs font-semibold text-white">
                      Principal
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSetDefault(index);
                      }}
                      className="absolute bottom-0 left-0 right-0 bg-blue-500/80 px-1 py-0.5 text-center text-xs font-semibold text-white opacity-0 hover:opacity-100 transition-opacity"
                    >
                      Establecer como Principal
                    </button>
                  )}
                  <div className="absolute left-1 top-1 flex gap-1">
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveImage(index, "up");
                        }}
                        className="rounded-full bg-gray-800/60 p-1 text-white hover:bg-gray-800/80"
                      >
                        <ChevronUp className="size-3" />
                      </button>
                    )}
                    {index < images.length - 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveImage(index, "down");
                        }}
                        className="rounded-full bg-gray-800/60 p-1 text-white hover:bg-gray-800/80"
                      >
                        <ChevronDown className="size-3" />
                      </button>
                    )}
                  </div>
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

          {!loading && images.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-gray-500">
              <ImageIcon className="mb-2 size-12" />
              <p>No hay imágenes. Sube hasta 20 fotos del vehículo.</p>
            </div>
          )}
        </div>

        <DialogFooter>
          {images.length > 0 && (
            <Button
              variant="destructive"
              onClick={handleDeleteAll}
              disabled={deletingAll}
              className="mr-auto"
            >
              {deletingAll ? "Eliminando..." : "Eliminar todas"}
            </Button>
          )}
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
  carId: string;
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
  carId,
  carInfo,
  currentIndex,
  onIndexChange,
}: ImagePreviewModalProps) {
  const [imagenes, setImagenes] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && carId) {
      setLoading(true);
      (async () => {
        try {
          const token = localStorage.getItem("authToken");
          const response = await fetch(`${API_BASE}/inv/vehiculo/${carId}/imagenes`, {
            headers: { ...(token && { Authorization: `Bearer ${token}` }) },
          });
          if (response.ok) {
            const data = await response.json();
            setImagenes((data.imagenes || []).map((img: { url: string }) => img.url));
          }
        } catch (error) {
          console.error("Error fetching images:", error);
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [open, carId]);

  if (!open || loading || imagenes.length === 0) return null;

  const validIndex = currentIndex >= imagenes.length ? 0 : currentIndex;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-hidden p-0 sm:max-w-[90vw]">
        <div className="relative h-[90vh] bg-black">
          <img
            src={imagenes[validIndex]}
            alt={`Imagen ${validIndex + 1}`}
            className="h-full w-full object-cover"
          />

          {imagenes.length > 1 && (
            <>
              <button
                onClick={() =>
                  onIndexChange(
                    (validIndex - 1 + imagenes.length) % imagenes.length,
                  )
                }
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/20 p-3 text-white backdrop-blur-sm hover:bg-white/40"
              >
                <svg className="size-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              </button>
              <button
                onClick={() =>
                  onIndexChange((validIndex + 1) % imagenes.length)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/20 p-3 text-white backdrop-blur-sm hover:bg-white/40"
              >
                <svg className="size-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </button>
            </>
          )}

          <div className="absolute bottom-6 left-6 right-6 rounded-lg bg-gray-100/95 p-4">
            <div className="flex items-end justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {carInfo.fabricante} {carInfo.modelo}
                </h3>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
                  <span>{carInfo.anio}</span>
                  <span>{carInfo.color}</span>
                  <span>{carInfo.kilometros} km</span>
                  <span>{carInfo.tipo_caja === "automatico" ? "Automático" : "Manual"}</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-green-600">$ {carInfo.precio_vidriera}</p>
              </div>
            </div>
            {imagenes.length > 1 && (
              <div className="mt-3 flex items-center justify-center gap-1">
                {imagenes.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => onIndexChange(index)}
                    className={`h-1.5 rounded-full transition-all ${
                      index === validIndex
                        ? "w-6 bg-white"
                        : "w-1.5 bg-white/40 hover:bg-white/60"
                    }`}
                  />
                ))}
                <span className="ml-3 text-xs text-gray-500">
                  {validIndex + 1} / {imagenes.length}
                </span>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
