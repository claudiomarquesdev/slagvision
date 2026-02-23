"use client";

import { useState } from "react";
import { X, FlaskConical, Loader2 } from "lucide-react";
import type { LabResult } from "@/lib/api";

const GROUPS = ["A", "B", "C", "D", "E"];
const METHODS = ["FRX (Fluorescência de Raios-X)", "ICP-OES", "Absorção Atômica", "Microscopia Óptica", "MEV/EDS", "Outro"];

interface Props {
  analysisId: string;
  onConfirm: (labResult: LabResult) => Promise<void>;
  onClose: () => void;
}

export default function ConfirmResultModal({ analysisId, onConfirm, onClose }: Props) {
  const [form, setForm] = useState<Partial<LabResult>>({ confirmed_group: "A" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (field: keyof LabResult, value: string | number) => {
    setForm((f) => ({ ...f, [field]: value }));
  };

  const submit = async () => {
    if (!form.confirmed_group) return;
    setLoading(true);
    setError(null);
    try {
      await onConfirm(form as LabResult);
      onClose();
    } catch (e: any) {
      setError(e.message || "Erro ao confirmar resultado.");
    } finally {
      setLoading(false);
    }
  };

  const numField = (label: string, field: keyof LabResult, placeholder = "ex: 35.2") => (
    <div>
      <label className="block text-xs text-zinc-400 mb-1">{label}</label>
      <input
        type="number"
        step="0.01"
        placeholder={placeholder}
        onChange={(e) => update(field, parseFloat(e.target.value))}
        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition-colors"
      />
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10">
              <FlaskConical className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-100">Confirmar Resultado Laboratorial</h2>
              <p className="text-xs text-zinc-500">Esses dados serão usados para treinar o modelo ML</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-zinc-800 transition-colors">
            <X className="w-5 h-5 text-zinc-400" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Group */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Grupo Confirmado *</label>
            <div className="flex gap-2 flex-wrap">
              {GROUPS.map((g) => (
                <button
                  key={g}
                  onClick={() => update("confirmed_group", g)}
                  className={`px-4 py-1.5 rounded-full text-sm font-bold border transition-all ${
                    form.confirmed_group === g
                      ? "bg-amber-500 text-zinc-900 border-amber-500"
                      : "bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-amber-500"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Method */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Método de Análise</label>
            <select
              onChange={(e) => update("analysis_method", e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
            >
              <option value="">Selecione...</option>
              {METHODS.map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>

          {/* Chemical composition */}
          <div>
            <p className="text-xs font-semibold text-zinc-300 mb-3">Composição Química Real (%)</p>
            <div className="grid grid-cols-2 gap-3">
              {numField("SiO₂ (%)", "SiO2_pct")}
              {numField("CaO (%)", "CaO_pct")}
              {numField("Al₂O₃ (%)", "Al2O3_pct")}
              {numField("MgO (%)", "MgO_pct")}
              {numField("FeO (%)", "FeO_pct")}
              {numField("MnO (%)", "MnO_pct")}
              {numField("S (%)", "S_pct")}
              {numField("Índice de Basicidade", "basicity_index", "ex: 1.17")}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Observações</label>
            <textarea
              rows={2}
              placeholder="Ex: Amostra da corrida das 14h30, forno 2..."
              onChange={(e) => update("lab_notes", e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500 resize-none"
            />
          </div>

          {error && <p className="text-sm text-red-400 bg-red-500/10 px-3 py-2 rounded-lg">{error}</p>}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-zinc-800 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={submit}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-900 text-sm font-semibold transition-all disabled:opacity-50"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Confirmar Resultado
          </button>
        </div>
      </div>
    </div>
  );
}
