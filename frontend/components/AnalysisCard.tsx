"use client";

import { FlaskConical, CheckCircle2, ChevronRight } from "lucide-react";
import type { Analysis } from "@/lib/api";
import Link from "next/link";

const GROUP_COLORS: Record<string, string> = {
  A: "bg-green-500/20 text-green-300 border-green-500/40",
  B: "bg-zinc-500/20 text-zinc-300 border-zinc-500/40",
  C: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  D: "bg-zinc-800/60 text-zinc-400 border-zinc-700",
  E: "bg-stone-200/10 text-stone-200 border-stone-400/30",
  UNKNOWN: "bg-red-500/10 text-red-400 border-red-500/30",
};

interface Props {
  analysis: Analysis;
}

export default function AnalysisCard({ analysis }: Props) {
  const cv = analysis.cv_result;
  const groupColor = GROUP_COLORS[cv.predicted_group] ?? GROUP_COLORS.UNKNOWN;
  const confirmed = !!analysis.lab_result;

  return (
    <div className="rounded-2xl border border-zinc-700/60 bg-zinc-900/80 backdrop-blur overflow-hidden hover:border-amber-500/40 transition-all duration-300 group">
      {/* Image thumbnail */}
      <div className="relative h-36 overflow-hidden bg-zinc-800">
        <img
          src={analysis.image_url}
          alt="Slag sample"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold border ${groupColor}`}
          >
            Grupo {cv.predicted_group}
          </span>
        </div>
        {confirmed && (
          <div className="absolute top-3 right-3">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              <CheckCircle2 className="w-3 h-3" /> Lab
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-full border-2 border-zinc-600 flex-shrink-0"
            style={{ backgroundColor: cv.dominant_color_hex }}
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-zinc-100 truncate">{cv.group_name}</p>
            <p className="text-xs text-zinc-500">
              HSV ({cv.dominant_color_hsv.join(", ")}) • {Math.round(cv.confidence * 100)}% conf.
            </p>
          </div>
        </div>

        <p className="text-xs text-zinc-400 line-clamp-2">{cv.description}</p>

        {/* Quick composition */}
        {Object.keys(cv.estimated_composition).length > 0 && (
          <div className="grid grid-cols-3 gap-1">
            {["SiO2", "CaO", "Al2O3"].map((key) => {
              const comp = cv.estimated_composition[key];
              if (!comp) return null;
              return (
                <div key={key} className="bg-zinc-800/50 rounded-lg px-2 py-1.5 text-center">
                  <p className="text-[10px] text-zinc-500">{key}</p>
                  <p className="text-xs font-mono text-zinc-200">
                    {comp.min}–{comp.max}%
                  </p>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex items-center justify-between pt-1">
          <span className="text-[10px] text-zinc-600">
            {new Date(analysis.created_at).toLocaleString("pt-BR")}
          </span>
          <Link
            href={`/analysis/${analysis.id}`}
            className="flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 transition-colors font-medium"
          >
            Detalhes <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
