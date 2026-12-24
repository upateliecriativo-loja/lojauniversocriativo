"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { ImageCropModal } from "./image-crop-modal";

export type ReadyModelItem = { url: string; alt: string };

export function ReadyModelUploader({
  maxImages,
  value,
  onChange,
  aspect = 1,
}: {
  maxImages: number;
  value: ReadyModelItem[];
  onChange: (items: ReadyModelItem[]) => void;
  aspect?: number;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cropQueue, setCropQueue] = useState<string[]>([]);

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    const remainingSlots = maxImages - value.length;
    const toCrop = Array.from(files)
      .slice(0, remainingSlots)
      .map((file) => URL.createObjectURL(file));
    setCropQueue((prev) => [...prev, ...toCrop]);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function uploadCroppedBlob(blob: Blob) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", blob, "foto.jpg");
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Falha ao enviar imagem.");
      onChange([...value, { url: data.url, alt: "" }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao enviar imagem.");
    } finally {
      setUploading(false);
    }
  }

  function handleCropConfirm(blob: Blob) {
    const [current, ...rest] = cropQueue;
    if (current) URL.revokeObjectURL(current);
    setCropQueue(rest);
    uploadCroppedBlob(blob);
  }

  function handleCropCancel() {
    const [current, ...rest] = cropQueue;
    if (current) URL.revokeObjectURL(current);
    setCropQueue(rest);
  }

  function removeAt(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  function updateAlt(index: number, alt: string) {
    onChange(value.map((item, i) => (i === index ? { ...item, alt } : item)));
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {value.map((item, index) => (
          <div key={item.url + index}>
            <div className="group relative aspect-square overflow-hidden rounded-xl border border-wine-900/15">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.url} alt={item.alt || `Modelo ${index + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removeAt(index)}
                className="absolute right-1.5 top-1.5 rounded-full bg-ink-900/70 p-1 text-sand-100 opacity-0 transition-opacity group-hover:opacity-100"
                aria-label="Remover imagem"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <input
              className="input mt-1.5 text-xs"
              placeholder="Nome do modelo"
              value={item.alt}
              onChange={(e) => updateAlt(index, e.target.value)}
            />
          </div>
        ))}

        {value.length < maxImages ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className={cn(
              "flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-wine-900/20 text-ink-900/50 transition-colors hover:border-wine-700 hover:text-wine-700",
              uploading && "pointer-events-none opacity-60",
            )}
          >
            {uploading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <ImagePlus className="h-6 w-6" />
            )}
            <span className="text-xs">
              {uploading ? "Enviando..." : "Enviar foto"}
            </span>
          </button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={maxImages > 1}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <p className="mt-2 text-xs text-ink-900/50">
        JPG, PNG ou WEBP, até 20MB por foto. Dê um nome a cada modelo — ele aparece abaixo da
        foto para o cliente na loja.
      </p>
      {error ? <p className="mt-1 text-xs text-wine-700">{error}</p> : null}

      {cropQueue[0] ? (
        <ImageCropModal
          imageSrc={cropQueue[0]}
          aspect={aspect}
          onConfirm={handleCropConfirm}
          onCancel={handleCropCancel}
        />
      ) : null}
    </div>
  );
}
