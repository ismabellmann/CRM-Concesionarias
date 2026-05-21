"use client";

import { useState, useMemo } from "react";
import { Car, Contact, Note } from "@/types";
import { formatMoney } from "@/lib/format-number";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileText, CheckSquare, Square } from "lucide-react";

interface FieldOption {
  key: string;
  label: string;
  getValue: (car: Car) => string;
}

const FIELD_OPTIONS: FieldOption[] = [
  { key: "fabricante", label: "Fabricante", getValue: (c) => c.fabricante },
  { key: "modelo", label: "Modelo", getValue: (c) => c.modelo },
  { key: "patente", label: "Patente", getValue: (c) => c.patente },
  {
    key: "anio",
    label: "Año",
    getValue: (c) =>
      String(c.anio || parseInt(c.anio_fabricacion || "0") || 0),
  },
  { key: "color", label: "Color", getValue: (c) => c.color },
  { key: "kilometros", label: "Kilómetros", getValue: (c) => `${c.kilometros} km` },
  {
    key: "tipo_caja",
    label: "Transmisión",
    getValue: (c) =>
      c.tipo_caja === "automatico" || c.tipo_caja === "1"
        ? "Automático"
        : "Manual",
  },
  {
    key: "tipo_combustible",
    label: "Combustible",
    getValue: (c) => c.tipo_combustible,
  },
  {
    key: "precio",
    label: "Precio",
    getValue: (c) => {
      const num = parseFloat(String(c.precio_vidriera || "0").replace(/[^\d.-]/g, ""));
      if (isNaN(num)) return "";
      const formatted = num.toLocaleString("es-AR", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      });
      const currency = Number(c.tipos_precios ?? 1);
      const prefix = currency === 0 ? "U$D" : "AR$";
      return `${prefix} ${formatted}`;
    },
  },
];

interface BrochureModalProps {
  isOpen: boolean;
  onClose: () => void;
  car: Car | null;
  notes: Note[];
  contacts: Contact[];
}

export default function BrochureModal({
  isOpen,
  onClose,
  car,
  notes,
  contacts,
}: BrochureModalProps) {
  const [selectedFields, setSelectedFields] = useState<Set<string>>(
    new Set(FIELD_OPTIONS.map((f) => f.key)),
  );
  const [selectedNotes, setSelectedNotes] = useState<Set<string>>(new Set());
  const [generating, setGenerating] = useState(false);
  const [contactFilter, setContactFilter] = useState<string>("");

  const vehicleNotes = useMemo(
    () =>
      notes.filter(
        (n) => n.id_vehiculo === car?.id_vehiculo && !n.oculta,
      ),
    [notes, car],
  );

  const relatedContacts = useMemo(() => {
    const contactIds = new Set(
      vehicleNotes.map((n) => n.id_contacto).filter(Boolean) as string[],
    );
    return contacts.filter((c) =>
      contactIds.has(c.id_contacto || c.id),
    );
  }, [vehicleNotes, contacts]);

  const filteredNotes = useMemo(() => {
    if (!contactFilter) return vehicleNotes;
    if (contactFilter === "__none__") {
      return vehicleNotes.filter((n) => !n.id_contacto);
    }
    return vehicleNotes.filter(
      (n) => (n.id_contacto || "") === contactFilter,
    );
  }, [vehicleNotes, contactFilter]);

  const getContactName = (contactId?: string) => {
    if (!contactId) return null;
    const contact = contacts.find(
      (c) => (c.id_contacto || c.id) === contactId,
    );
    return contact?.nombre_completo || null;
  };

  if (!car) return null;

  const toggleField = (key: string) => {
    setSelectedFields((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleNote = (id: string) => {
    setSelectedNotes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleGeneratePdf = async () => {
    setGenerating(true);
    try {
      const jsPDF = (await import("jspdf")).default;

      const pdf = new jsPDF("p", "mm", "a4");
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 15;
      const contentW = pageW - margin * 2;
      let y = margin;

      const visibleFields = FIELD_OPTIONS.filter((f) =>
        selectedFields.has(f.key),
      );

      const imgUrl = Array.isArray(car.imagenes) ? car.imagenes[0] : car.imagenes;
      if (imgUrl) {
        try {
          const imgSrc = (() => { try { const p = new URL(imgUrl); return p.pathname + p.search; } catch { return imgUrl; } })();
          const res = await fetch(imgSrc);
          const blob = await res.blob();
          const reader = new FileReader();
          const dataUrl = await new Promise<string>((resolve, reject) => {
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
          const img = new Image();
          await new Promise<void>((resolve, reject) => {
            img.onload = () => resolve();
            img.onerror = reject;
            img.src = dataUrl;
          });
          const format = imgUrl.match(/\.(png|jpe?g|webp)/i)?.[1]?.replace("jpg", "jpeg") || "JPEG";
          const imgW = contentW;
          const imgH = (img.height / img.width) * imgW;
          pdf.addImage(dataUrl, format.toUpperCase(), margin, y, imgW, Math.min(imgH, 100));
          y += Math.min(imgH, 100) + 8;
        } catch {
          // image unavailable — skip
        }
      }

      pdf.setFontSize(22);
      pdf.setFont("Helvetica", "bold");
      const titleParts: string[] = [];
      if (selectedFields.has("fabricante")) titleParts.push(car.fabricante);
      if (selectedFields.has("modelo")) titleParts.push(car.modelo);
      y = drawText(
        pdf,
        titleParts.join(" "),
        margin,
        y,
        contentW,
        22,
        "bold",
      );

      y += 3;
      const lineY = y;
      pdf.setDrawColor(200, 200, 200);
      pdf.line(margin, lineY, pageW - margin, lineY);
      y += 6;

      pdf.setFontSize(11);
      pdf.setFont("Helvetica", "normal");

      for (const field of visibleFields) {
        if (field.key === "fabricante" || field.key === "modelo") continue;
        const label = field.label;
        const value = field.getValue(car);
        pdf.setFont("Helvetica", "normal");
        pdf.setTextColor(120, 120, 120);
        pdf.text(label, margin, y);
        const labelW =
          (pdf.getStringUnitWidth(label) * 11) / pdf.internal.scaleFactor;
        pdf.setFont("Helvetica", "bold");
        pdf.setTextColor(30, 30, 30);
        pdf.text(value, margin + labelW + 4, y);
        y += 7;

        pdf.setDrawColor(240, 240, 240);
        pdf.line(margin, y - 2, pageW - margin, y - 2);
      }

      const visibleNotesList = filteredNotes.filter((n) =>
        selectedNotes.has(n.id_nota || n.id),
      );

      if (visibleNotesList.length > 0) {
        if (y > pageH - 60) {
          pdf.addPage();
          y = margin;
        }
        y += 4;
        pdf.setDrawColor(200, 200, 200);
        pdf.line(margin, y, pageW - margin, y);
        y += 6;
        pdf.setFontSize(10);
        pdf.setFont("Helvetica", "bold");
        pdf.setTextColor(80, 80, 80);
        y = drawText(pdf, "Notas", margin, y, contentW, 10, "bold");
        y += 3;
        pdf.setFont("Helvetica", "normal");
        pdf.setTextColor(60, 60, 60);
        pdf.setFontSize(9);
        for (const note of visibleNotesList) {
          const contactName = getContactName(note.id_contacto);
          const prefix = contactName ? `[${contactName}] ` : "";
          const text = note.contenido_nota || note.contenido;
          y = drawText(pdf, `• ${prefix}${text}`, margin, y, contentW, 9, "normal");
          y += 2;
          if (note.notas_agregadas?.length) {
            for (const ap of note.notas_agregadas) {
              y = drawText(pdf, `  · ${ap.contenido_nota}`, margin, y, contentW, 8, "normal");
              y += 1;
            }
          }
        }
      }

      pdf.save(`folleto-${car.fabricante}-${car.modelo}.pdf`);
    } catch (err) {
      console.error("Error generating PDF:", err);
    } finally {
      setGenerating(false);
    }
  };

  function drawText(
    pdf: any,
    text: string,
    x: number,
    y: number,
    maxW: number,
    fontSize: number,
    fontStyle: string,
  ) {
    pdf.setFontSize(fontSize);
    pdf.setFont("Helvetica", fontStyle);
    const lines = pdf.splitTextToSize(text, maxW);
    for (const line of lines) {
      if (y > 280) {
        pdf.addPage();
        y = 15;
      }
      pdf.text(line, x, y);
      y += fontSize * 0.4;
    }
    return y;
  }

  const visibleFields = FIELD_OPTIONS.filter((f) => selectedFields.has(f.key));
  const visibleNotes = filteredNotes.filter((n) =>
    selectedNotes.has(n.id_nota || n.id),
  );

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="size-5" />
            Generar Folleto - {car.fabricante} {car.modelo}
          </DialogTitle>
        </DialogHeader>

        <div className="flex gap-6">
          <div className="w-56 shrink-0 space-y-5">
            <div>
              <h4 className="mb-2 text-sm font-semibold text-gray-500 uppercase tracking-wide">
                Información del vehículo
              </h4>
              <div className="space-y-1">
                {FIELD_OPTIONS.map((field) => (
                  <button
                    key={field.key}
                    onClick={() => toggleField(field.key)}
                    className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    {selectedFields.has(field.key) ? (
                      <CheckSquare className="size-4 shrink-0 text-blue-600" />
                    ) : (
                      <Square className="size-4 shrink-0 text-gray-400" />
                    )}
                    <span>{field.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {vehicleNotes.length > 0 && (
              <div>
                <h4 className="mb-2 text-sm font-semibold text-gray-500 uppercase tracking-wide">
                  Notas ({filteredNotes.length})
                </h4>
                <p className="mb-2 text-xs text-gray-400">
                  Ninguna seleccionada por defecto
                </p>

                {relatedContacts.length > 0 && (
                  <div className="mb-3">
                    <label className="mb-1 block text-xs font-medium text-gray-400">
                      Filtrar por contacto
                    </label>
                    <select
                      value={contactFilter}
                      onChange={(e) => setContactFilter(e.target.value)}
                      className="w-full rounded border border-gray-300 px-2 py-1.5 text-xs outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-dark-2 dark:text-white"
                    >
                      <option value="">Todos los contactos</option>
                      <option value="__none__">Sin contacto</option>
                      {relatedContacts.map((c) => (
                        <option key={c.id_contacto || c.id} value={c.id_contacto || c.id}>
                          {c.nombre_completo}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="max-h-48 space-y-1 overflow-y-auto">
                  {filteredNotes.map((note) => {
                    const noteId = note.id_nota || note.id;
                    const contactName = getContactName(note.id_contacto);
                    return (
                      <button
                        key={noteId}
                        onClick={() => toggleNote(noteId)}
                        className="flex w-full items-start gap-2 rounded px-2 py-1.5 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                      >
                        {selectedNotes.has(noteId) ? (
                          <CheckSquare className="size-4 mt-0.5 shrink-0 text-purple-600" />
                        ) : (
                          <Square className="size-4 mt-0.5 shrink-0 text-gray-400" />
                        )}
                        <span className="line-clamp-2">
                          {contactName && (
                            <span className="text-xs text-blue-500">[{contactName}] </span>
                          )}
                          {note.contenido_nota || note.contenido}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {contactFilter && (
                  <button
                    onClick={() => setContactFilter("")}
                    className="mt-2 text-xs text-blue-500 hover:text-blue-700"
                  >
                    Limpiar filtro
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex-1">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs text-gray-400">
                Vista previa A4
              </span>
              <span className="text-xs text-gray-400">
                {visibleFields.length} campo{visibleFields.length !== 1 ? "s" : ""}
                {visibleNotes.length > 0 &&
                  ` · ${visibleNotes.length} nota${visibleNotes.length !== 1 ? "s" : ""}`}
              </span>
            </div>
            <div
              className="mx-auto overflow-hidden bg-white shadow-lg"
              style={{
                width: "100%",
                maxWidth: "496px",
                aspectRatio: "1 / 1.414",
              }}
            >
              <div className="flex h-full flex-col p-6">
                {car.imagenes && (Array.isArray(car.imagenes) ? car.imagenes.length > 0 : true) && (
                  <div className="mb-4 overflow-hidden rounded-lg">
                    <img
                      src={(() => {
                        const url = Array.isArray(car.imagenes) ? car.imagenes[0] : car.imagenes;
                        try { const p = new URL(url); return p.pathname + p.search; } catch { return url; }
                      })()}
                      alt={`${car.fabricante} ${car.modelo}`}
                      className="h-48 w-full object-cover"
                    />
                  </div>
                )}

                <div className="mb-4 border-b pb-3">
                  <h2 className="text-xl font-bold text-gray-900">
                    {selectedFields.has("fabricante") && car.fabricante}{" "}
                    {selectedFields.has("modelo") && car.modelo}
                  </h2>
                </div>

                <div className="flex-1 space-y-2">
                  {visibleFields
                    .filter((f) => f.key !== "fabricante" && f.key !== "modelo")
                    .map((field) => (
                      <div
                        key={field.key}
                        className="flex justify-between border-b border-gray-100 pb-1.5 text-sm"
                      >
                        <span className="text-gray-500">{field.label}</span>
                        <span className="font-medium text-gray-900">
                          {field.getValue(car)}
                        </span>
                      </div>
                    ))}
                </div>

                {visibleNotes.length > 0 && (
                  <div className="mt-4 border-t pt-3">
                    <h4 className="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Notas
                    </h4>
                    <div className="space-y-1">
                      {visibleNotes.map((note) => {
                        const contactName = getContactName(note.id_contacto);
                        return (
                          <div key={note.id_nota || note.id}>
                            <p className="text-xs text-gray-700">
                              {contactName && (
                                <span className="text-blue-500">[{contactName}] </span>
                              )}
                              {note.contenido_nota || note.contenido}
                            </p>
                            {note.notas_agregadas?.map((ap) => (
                              <p
                                key={ap.id_agregados}
                                className="ml-3 text-xs text-gray-500"
                              >
                                · {ap.contenido_nota}
                              </p>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            onClick={handleGeneratePdf}
            disabled={generating || visibleFields.length === 0}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <FileText className="mr-1 size-4" />
            {generating ? "Generando..." : "Generar PDF"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
