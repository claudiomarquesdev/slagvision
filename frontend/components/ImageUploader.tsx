"use client";

import { useCallback, useRef, useState } from "react";
import { Upload, ImageIcon, X, CheckCircle2 } from "lucide-react";

interface Props {
  onFileSelected: (file: File, previewUrl: string) => void;
}

export default function ImageUploader({ onFileSelected }: Props) {
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      const url = URL.createObjectURL(file);
      setPreview(url);
      setFileName(file.name);
      setFileSize((file.size / 1024 / 1024).toFixed(1) + " MB");
      onFileSelected(file, url);
    },
    [onFileSelected]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const clear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreview(null);
    setFileName(null);
    setFileSize(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  if (preview && fileName) {
    return (
      <div className="rounded-2xl border border-zinc-700 bg-zinc-900 overflow-hidden">
        <div className="relative h-56">
          <img
            src={preview}
            alt="Preview"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          <button
            onClick={clear}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-black/50 hover:bg-red-500/80 text-white transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center gap-3 px-4 py-3 border-t border-zinc-800">
          <div className="p-1.5 rounded-lg bg-emerald-500/10">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-zinc-200 truncate">{fileName}</p>
            <p className="text-xs text-zinc-500">{fileSize} · Pronto para análise</p>
          </div>
          <button
            onClick={() => inputRef.current?.click()}
            className="text-xs text-amber-400 hover:text-amber-300 font-medium shrink-0 transition-colors"
          >
            Trocar
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={`
        flex flex-col items-center justify-center gap-4 cursor-pointer
        rounded-2xl border-2 border-dashed py-14 px-6 text-center
        transition-all duration-200
        ${dragging
          ? "border-amber-400 bg-amber-500/5"
          : "border-zinc-700 bg-zinc-900/50 hover:border-zinc-500 hover:bg-zinc-800/50"
        }
      `}
    >
      <div className={`p-4 rounded-2xl transition-colors ${
        dragging ? "bg-amber-500/15" : "bg-zinc-800"
      }`}>
        <Upload className={`w-8 h-8 ${dragging ? "text-amber-400" : "text-zinc-400"}`} />
      </div>
      <div>
        <p className="text-base font-semibold text-zinc-200">
          {dragging ? "Solte aqui" : "Arraste ou clique para selecionar"}
        </p>
        <p className="text-sm text-zinc-500 mt-1">JPG, PNG, WEBP — até 20 MB</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
    </div>
  );
}
