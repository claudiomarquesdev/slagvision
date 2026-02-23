"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Microscope, Zap, BarChart2 } from "lucide-react";
import ImageUploader from "@/components/ImageUploader";
import ROICanvas from "@/components/ROICanvas";
import type { ROI } from "@/lib/api";
import { analyzeImage } from "@/lib/api";

export default function HomePage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [roi, setRoi] = useState<ROI | null>(null);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = (f: File, url: string) => {
    setFile(f);
    setPreviewUrl(url);
    setRoi(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setError(null);
    setLoading(true);
    const effectiveRoi: ROI = roi ?? { x: 0, y: 0, width: 99999, height: 99999 };
    try {
      const analysis = await analyzeImage(file, effectiveRoi, notes);
      router.push(`/analysis/${analysis.id}`);
    } catch (e: any) {
      setError(e.message || "Falha na análise. Verifique se o backend está rodando.");
      setLoading(false);
    }
  };

  const steps = [
    { n: "1", label: "Imagem", done: !!file },
    { n: "2", label: "ROI", done: !!roi },
    { n: "3", label: "Analisar", done: false },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-amber-500/15 border border-amber-500/25">
              <Microscope className="w-4 h-4 text-amber-400" />
            </div>
            <span className="font-bold text-zinc-100 tracking-tight">SlagVision</span>
          </div>
          <a
            href="/dashboard"
            className="flex items-center gap-2 text-sm text-zinc-400 hover:text-amber-400 transition-colors"
          >
            <BarChart2 className="w-4 h-4" />
            Sessão Diária
          </a>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-10">
        {/* Hero */}
        <div className="text-center mb-10 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-500/30 bg-amber-500/8 text-xs font-medium text-amber-400">
            <Zap className="w-3 h-3" />
            Visão Computacional · Alto-Forno
          </div>
          <h1 className="text-3xl font-bold text-white leading-tight">
            Análise de Escória
            <br />
            <span className="text-amber-400">de Ferro Gusa</span>
          </h1>
          <p className="text-zinc-400 text-sm max-w-sm mx-auto">
            Classifique automaticamente o grupo da escória e obtenha estimativas de composição química.
          </p>
        </div>

        {/* Progress steps */}
        <div className="flex items-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div key={s.n} className="flex items-center gap-2 flex-1">
              <div className={`flex items-center gap-2 flex-1 ${i < steps.length - 1 ? "" : ""}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                  s.done ? "bg-emerald-500 text-white" : "bg-zinc-800 border border-zinc-700 text-zinc-500"
                }`}>
                  {s.done ? "✓" : s.n}
                </div>
                <span className={`text-xs font-medium hidden sm:block ${s.done ? "text-zinc-300" : "text-zinc-600"}`}>{s.label}</span>
              </div>
              {i < steps.length - 1 && <div className="h-px flex-1 bg-zinc-800" />}
            </div>
          ))}
        </div>

        {/* Steps content */}
        <div className="space-y-4">
          {/* Step 1: Upload */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-[10px] font-bold text-amber-400">1</span>
              <h2 className="text-sm font-semibold text-zinc-300">Imagem da Escória</h2>
            </div>
            <ImageUploader onFileSelected={handleFileSelected} />
          </div>

          {/* Step 2: ROI */}
          {previewUrl && (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-[10px] font-bold text-amber-400">2</span>
                <h2 className="text-sm font-semibold text-zinc-300">Região de Interesse (ROI)</h2>
              </div>
              <ROICanvas imageUrl={previewUrl} onROIChange={setRoi} />
            </div>
          )}

          {/* Step 3: Notes */}
          {file && (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-[10px] font-bold text-amber-400">3</span>
                <h2 className="text-sm font-semibold text-zinc-300">Observações <span className="text-zinc-600 font-normal">(opcional)</span></h2>
              </div>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Corrida nº 47, forno 2, turno da tarde..."
                className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500/60 resize-none transition-colors"
              />
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/8 px-4 py-3 text-sm text-red-400">
              ⚠ {error}
            </div>
          )}

          {/* Analyze button */}
          <button
            onClick={handleAnalyze}
            disabled={!file || loading}
            className="w-full py-4 rounded-2xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-900 shadow-lg shadow-amber-500/20 disabled:opacity-35 disabled:cursor-not-allowed disabled:shadow-none"
          >
            {loading ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Analisando imagem...</>
            ) : (
              <><Microscope className="w-5 h-5" /> Analisar Escória</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
