"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft, FlaskConical, CheckCircle2, Loader2,
  Microscope, AlertTriangle, Zap,
} from "lucide-react";
import type { Analysis, LabResult } from "@/lib/api";
import { getAnalysis, confirmResult } from "@/lib/api";
import ConfirmResultModal from "@/components/ConfirmResultModal";

const GROUP_CONFIG: Record<string, { badge: string; glow: string; label: string }> = {
  A: { badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40", glow: "shadow-emerald-500/10", label: "Grupo A" },
  B: { badge: "bg-sky-500/15 text-sky-300 border-sky-500/40", glow: "shadow-sky-500/10", label: "Grupo B" },
  C: { badge: "bg-amber-500/15 text-amber-300 border-amber-500/40", glow: "shadow-amber-500/10", label: "Grupo C" },
  D: { badge: "bg-zinc-700/60 text-zinc-300 border-zinc-600", glow: "shadow-zinc-600/10", label: "Grupo D" },
  E: { badge: "bg-stone-300/10 text-stone-200 border-stone-400/30", glow: "shadow-stone-300/10", label: "Grupo E" },
  UNKNOWN: { badge: "bg-red-500/10 text-red-400 border-red-500/30", glow: "shadow-red-500/10", label: "Não Classificado" },
};

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color = pct >= 85 ? "bg-emerald-500" : pct >= 60 ? "bg-amber-500" : "bg-red-400";
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-zinc-500">Confiança</span>
        <span className="font-mono font-bold text-zinc-300">{pct}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-zinc-800">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function AnalysisPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    getAnalysis(id)
      .then(setAnalysis)
      .finally(() => setLoading(false));
  }, [id]);

  const handleConfirm = async (labResult: LabResult) => {
    const updated = await confirmResult(id, labResult);
    setAnalysis(updated);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
          <p className="text-sm text-zinc-500">Carregando análise...</p>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center gap-4">
        <AlertTriangle className="w-10 h-10 text-red-400" />
        <p className="text-zinc-400">Análise não encontrada.</p>
        <button onClick={() => router.push("/")} className="text-sm text-amber-400 hover:underline">
          Voltar ao início
        </button>
      </div>
    );
  }

  const cv = analysis.cv_result;
  const grp = GROUP_CONFIG[cv.predicted_group] ?? GROUP_CONFIG.UNKNOWN;
  const confirmed = !!analysis.lab_result;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Microscope className="w-4 h-4 text-amber-400" />
            <span className="font-bold text-sm">SlagVision</span>
          </div>
          <span className="text-zinc-700">/</span>
          <span className="text-zinc-400 text-sm">Resultado da Análise</span>
          <div className="ml-auto flex items-center gap-2">
            {confirmed && (
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                <CheckCircle2 className="w-3 h-3" /> Confirmado via Lab
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Hero banner */}
      <div className="border-b border-zinc-800/60" style={{ background: `linear-gradient(135deg, ${cv.dominant_color_hex}12 0%, transparent 60%)` }}>
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div
              className="w-20 h-20 rounded-2xl shadow-xl shrink-0 border-2 border-white/10"
              style={{ backgroundColor: cv.dominant_color_hex }}
            />
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${grp.badge}`}>
                  {grp.label}
                </span>
                <span className="px-2.5 py-1 rounded-full text-xs bg-zinc-800 border border-zinc-700 text-zinc-400 font-mono">
                  HSV ({cv.dominant_color_hsv.join(", ")}) · {cv.dominant_color_hex}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-white">{cv.group_name}</h1>
              <p className="text-sm text-zinc-400 leading-relaxed max-w-xl">{cv.description}</p>
            </div>
            <div className="w-48 shrink-0">
              <ConfidenceBar value={cv.confidence} />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left: image + metadata */}
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 shadow-xl">
              <img
                src={analysis.image_url}
                alt="Slag sample"
                className="w-full object-cover"
                style={{ maxHeight: "280px" }}
              />
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-2.5 text-sm">
              <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-3">Metadados</h3>
              {([
                ["Arquivo", analysis.image_original_name],
                ["Data", new Date(analysis.created_at).toLocaleString("pt-BR")],
                ["ROI", `${analysis.roi.width}×${analysis.roi.height}px em (${analysis.roi.x}, ${analysis.roi.y})`],
                ...(analysis.notes ? [["Observações", analysis.notes]] : []),
              ] as [string, string][]).map(([label, val]) => (
                <div key={label} className="flex justify-between gap-3">
                  <span className="text-zinc-500 shrink-0">{label}</span>
                  <span className="text-zinc-300 text-right truncate">{val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Composition */}
          <div className="lg:col-span-3 space-y-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-4 h-4 text-amber-400" />
                <h2 className="text-sm font-semibold text-zinc-300">Composição Estimada</h2>
                <span className="ml-auto text-xs text-zinc-600">Referência técnica da literatura</span>
              </div>

              {Object.keys(cv.estimated_composition).length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {Object.entries(cv.estimated_composition).map(([key, val]) => (
                    <div
                      key={key}
                      className="rounded-xl border border-zinc-700/60 bg-zinc-800/40 p-3 text-center"
                    >
                      <p className="text-[11px] text-zinc-500 mb-1">{key}</p>
                      <p className="text-sm font-bold font-mono text-zinc-100">
                        {val.min}–{val.max}
                        <span className="text-zinc-500 font-normal text-[10px] ml-0.5">%</span>
                      </p>
                    </div>
                  ))}
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-center col-span-2 sm:col-span-1">
                    <p className="text-[11px] text-zinc-500 mb-1">Basicidade CaO/SiO₂</p>
                    <p className="text-sm font-bold font-mono text-amber-300">
                      {cv.basicity_range.min}–{cv.basicity_range.max}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-zinc-600 text-center py-6">Sem composição estimada para este grupo.</p>
              )}
            </div>

            {/* Lab result */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
              {confirmed ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-emerald-500/10">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    </div>
                    <h3 className="font-semibold text-emerald-300 text-sm">Resultado Laboratorial Confirmado</h3>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {([
                      ["Grupo Real", analysis.lab_result!.confirmed_group],
                      ["SiO₂", analysis.lab_result!.SiO2_pct != null ? `${analysis.lab_result!.SiO2_pct}%` : "—"],
                      ["CaO", analysis.lab_result!.CaO_pct != null ? `${analysis.lab_result!.CaO_pct}%` : "—"],
                      ["Al₂O₃", analysis.lab_result!.Al2O3_pct != null ? `${analysis.lab_result!.Al2O3_pct}%` : "—"],
                      ["MgO", analysis.lab_result!.MgO_pct != null ? `${analysis.lab_result!.MgO_pct}%` : "—"],
                      ["FeO", analysis.lab_result!.FeO_pct != null ? `${analysis.lab_result!.FeO_pct}%` : "—"],
                      ["MnO", analysis.lab_result!.MnO_pct != null ? `${analysis.lab_result!.MnO_pct}%` : "—"],
                      ["Basicidade", analysis.lab_result!.basicity_index != null ? String(analysis.lab_result!.basicity_index) : "—"],
                    ] as [string, string][]).map(([label, val]) => (
                      <div key={label} className="bg-zinc-800/60 rounded-xl px-3 py-2.5">
                        <p className="text-[10px] text-zinc-500">{label}</p>
                        <p className="text-sm font-mono font-bold text-emerald-200 mt-0.5">{val}</p>
                      </div>
                    ))}
                  </div>
                  {analysis.lab_result!.analysis_method && (
                    <p className="text-xs text-zinc-500">Método: {analysis.lab_result!.analysis_method}</p>
                  )}
                  {analysis.lab_result!.lab_notes && (
                    <p className="text-xs text-zinc-400 italic border-l-2 border-zinc-700 pl-3">
                      {analysis.lab_result!.lab_notes}
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-center gap-5 py-2">
                  <div className="p-4 rounded-2xl bg-zinc-800/60 shrink-0">
                    <FlaskConical className="w-8 h-8 text-zinc-500" />
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <p className="font-semibold text-zinc-300">Resultado Laboratorial Pendente</p>
                    <p className="text-sm text-zinc-500 mt-1">
                      Após a análise real, registre os dados do laboratório para aprimorar o modelo.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-zinc-900 text-sm font-bold transition-all shadow-lg shadow-amber-500/20 shrink-0"
                  >
                    <FlaskConical className="w-4 h-4" />
                    Confirmar Resultado Real
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <ConfirmResultModal
          analysisId={id}
          onConfirm={handleConfirm}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}