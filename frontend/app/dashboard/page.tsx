"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays, CheckCircle2, Clock, Microscope,
  Plus, RefreshCw, BarChart2, TrendingUp,
} from "lucide-react";
import type { AnalysisListItem, PaginatedAnalyses } from "@/lib/api";
import { listAnalyses } from "@/lib/api";

function today() {
  return new Date().toISOString().split("T")[0];
}

const GROUP_COLORS: Record<string, string> = {
  A: "bg-emerald-500",
  B: "bg-sky-400",
  C: "bg-amber-400",
  D: "bg-zinc-500",
  E: "bg-stone-300",
  UNKNOWN: "bg-red-400",
};

const GROUP_BADGES: Record<string, string> = {
  A: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  B: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  C: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  D: "bg-zinc-700/60 text-zinc-300 border-zinc-600",
  E: "bg-stone-300/10 text-stone-200 border-stone-400/30",
  UNKNOWN: "bg-red-500/10 text-red-400 border-red-500/30",
};

export default function DashboardPage() {
  const router = useRouter();
  const [date, setDate] = useState(today());
  const [data, setData] = useState<PaginatedAnalyses | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async (d: string) => {
    setLoading(true);
    try {
      const result = await listAnalyses(d);
      setData(result);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(date); }, [date]);

  const confirmed = data?.items.filter((a) => a.confirmed).length ?? 0;
  const pending = (data?.items.length ?? 0) - confirmed;
  const confirmRate = data?.items.length ? Math.round((confirmed / data.items.length) * 100) : 0;

  const groupCounts: Record<string, number> = {};
  data?.items.forEach((a) => {
    groupCounts[a.predicted_group] = (groupCounts[a.predicted_group] ?? 0) + 1;
  });

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-amber-500/15 border border-amber-500/25">
              <Microscope className="w-4 h-4 text-amber-400" />
            </div>
            <span className="font-bold tracking-tight">SlagVision</span>
            <span className="text-zinc-700 mx-1">/</span>
            <div className="flex items-center gap-1.5 text-zinc-400 text-sm">
              <BarChart2 className="w-3.5 h-3.5" />
              Sessao Diária
            </div>
          </div>
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-900 text-sm font-bold transition-all shadow-md shadow-amber-500/20"
          >
            <Plus className="w-4 h-4" /> Nova Analise
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* Date selector */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-zinc-800 border border-zinc-700">
              <CalendarDays className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <p className="text-xs text-zinc-500 mb-1">Sessao do dia</p>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-transparent text-base font-semibold text-zinc-100 focus:outline-none cursor-pointer"
              />
            </div>
            <button
              onClick={() => load(date)}
              className="p-2 rounded-xl hover:bg-zinc-800 text-zinc-500 hover:text-amber-400 transition-all border border-transparent hover:border-zinc-700"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>

          {/* Quick stats */}
          {data && data.items.length > 0 && (
            <div className="flex items-center gap-3">
              {[
                { label: "Total", value: data.total, color: "text-zinc-100" },
                { label: "Confirmadas", value: confirmed, color: "text-emerald-400" },
                { label: "Pendentes", value: pending, color: "text-amber-400" },
              ].map((s) => (
                <div key={s.label} className="text-center px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800">
                  <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-[10px] text-zinc-500 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Group distribution */}
        {Object.keys(groupCounts).length > 0 && (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-amber-400" />
              <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Distribuicao por Grupo</h2>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {Object.entries(groupCounts).map(([grp, count]) => (
                <div key={grp} className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold ${GROUP_BADGES[grp] ?? GROUP_BADGES.UNKNOWN}`}>
                  <div className={`w-2 h-2 rounded-full ${GROUP_COLORS[grp] ?? "bg-zinc-400"}`} />
                  Grupo {grp}
                  <span className="opacity-60">({count})</span>
                </div>
              ))}
              {data && data.items.length > 0 && (
                <div className="ml-auto flex items-center gap-1.5 text-xs text-zinc-500">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  {confirmRate}% confirmadas
                </div>
              )}
            </div>
          </div>
        )}

        {/* Analysis list */}
        {loading ? (
          <div className="flex flex-col items-center gap-3 py-24 text-zinc-600">
            <RefreshCw className="w-6 h-6 text-amber-400" />
            <p className="text-sm">Carregando analises...</p>
          </div>
        ) : data && data.items.length > 0 ? (
          <div className="space-y-2">
            {data.items.map((item) => (
              <AnalysisRow
                key={item.id}
                item={item}
                onClick={() => router.push(`/analysis/${item.id}`)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-5 py-24 text-center">
            <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800">
              <CalendarDays className="w-10 h-10 text-zinc-700" />
            </div>
            <div>
              <p className="font-semibold text-zinc-400">Nenhuma analise para essa data</p>
              <p className="text-sm text-zinc-600 mt-1">
                Tente outra data ou crie uma nova analise.
              </p>
            </div>
            <button
              onClick={() => router.push("/")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-900 text-sm font-bold transition-all"
            >
              <Plus className="w-4 h-4" /> Nova Analise
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function AnalysisRow({ item, onClick }: { item: AnalysisListItem; onClick: () => void }) {
  const badge = GROUP_BADGES[item.predicted_group] ?? GROUP_BADGES.UNKNOWN;
  const dot = GROUP_COLORS[item.predicted_group] ?? "bg-zinc-400";
  const pct = Math.round(item.confidence * 100);

  return (
    <div
      onClick={onClick}
      className="group flex items-center gap-4 bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-2xl px-5 py-4 cursor-pointer transition-all duration-150"
    >
      <div className="w-14 h-14 rounded-xl overflow-hidden border border-zinc-800 shrink-0 bg-zinc-800">
        <img src={item.image_url} alt="" className="w-full h-full object-cover" />
      </div>

      <div className={`px-2.5 py-1 rounded-full text-xs font-bold border shrink-0 ${badge}`}>
        <div className="flex items-center gap-1.5">
          <div className={`w-1.5 h-1.5 rounded-full ${dot}`} />
          Grupo {item.predicted_group}
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-zinc-200 truncate">{item.group_name}</p>
        <p className="text-xs text-zinc-500 mt-0.5">
          {new Date(item.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
          {" - "}
          <span className={pct >= 85 ? "text-emerald-400" : pct >= 60 ? "text-amber-400" : "text-red-400"}>
            {pct}% confianca
          </span>
        </p>
      </div>

      <div className="shrink-0">
        {item.confirmed ? (
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
            <CheckCircle2 className="w-3 h-3" /> Confirmada
          </span>
        ) : (
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-zinc-800 text-zinc-400 border border-zinc-700">
            <Clock className="w-3 h-3" /> Pendente
          </span>
        )}
      </div>

      <span className="text-zinc-700 group-hover:text-amber-400 transition-colors text-sm">→</span>
    </div>
  );
}