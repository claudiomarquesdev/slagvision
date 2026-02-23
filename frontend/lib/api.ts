const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface ROI {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CompositionRange {
  min: number;
  max: number;
  unit: string;
}

export interface CVResult {
  dominant_color_hsv: number[];
  dominant_color_rgb: number[];
  dominant_color_hex: string;
  predicted_group: string;
  group_name: string;
  description: string;
  color_visual: string;
  confidence: number;
  estimated_composition: Record<string, CompositionRange>;
  basicity_range: { min: number; max: number };
}

export interface LabResult {
  confirmed_group: string;
  SiO2_pct?: number;
  CaO_pct?: number;
  Al2O3_pct?: number;
  MgO_pct?: number;
  FeO_pct?: number;
  MnO_pct?: number;
  S_pct?: number;
  basicity_index?: number;
  analysis_method?: string;
  lab_notes?: string;
  confirmed_at?: string;
}

export interface Analysis {
  id: string;
  created_at: string;
  session_date: string;
  image_url: string;
  image_original_name: string;
  roi: ROI;
  cv_result: CVResult;
  lab_result?: LabResult;
  notes: string;
}

export interface AnalysisListItem {
  id: string;
  created_at: string;
  session_date: string;
  image_url: string;
  predicted_group: string;
  group_name: string;
  confidence: number;
  confirmed: boolean;
}

export interface PaginatedAnalyses {
  total: number;
  page: number;
  page_size: number;
  items: AnalysisListItem[];
}

// ─── API calls ────────────────────────────────────────────────────────────────

export async function analyzeImage(
  file: File,
  roi: ROI,
  notes?: string
): Promise<Analysis> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("roi_x", String(roi.x));
  formData.append("roi_y", String(roi.y));
  formData.append("roi_width", String(roi.width));
  formData.append("roi_height", String(roi.height));
  if (notes) formData.append("notes", notes);

  const res = await fetch(`${API_BASE}/api/analyze`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export async function listAnalyses(
  sessionDate?: string,
  page = 1,
  pageSize = 20
): Promise<PaginatedAnalyses> {
  const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
  if (sessionDate) params.append("session_date", sessionDate);
  const res = await fetch(`${API_BASE}/api/analyses?${params}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function getAnalysis(id: string): Promise<Analysis> {
  const res = await fetch(`${API_BASE}/api/analyses/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function confirmResult(
  id: string,
  labResult: LabResult
): Promise<Analysis> {
  const res = await fetch(`${API_BASE}/api/analyses/${id}/confirm`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lab_result: labResult }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}
