"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Crop, RotateCcw, Maximize2, X } from "lucide-react";
import type { ROI } from "@/lib/api";

interface Props {
  imageUrl: string;
  onROIChange: (roi: ROI) => void;
}

function buildCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  maxW: number,
  maxH: number,
): { scaleX: number; scaleY: number } {
  const aspect = img.naturalWidth / img.naturalHeight;
  let w = maxW;
  let h = w / aspect;
  if (h > maxH) {
    h = maxH;
    w = h * aspect;
  }
  canvas.width = Math.round(w);
  canvas.height = Math.round(h);
  return {
    scaleX: img.naturalWidth / canvas.width,
    scaleY: img.naturalHeight / canvas.height,
  };
}

function drawOnCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  roi: ROI | null,
  scaleX: number,
  scaleY: number,
) {
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  if (roi && roi.width > 0) {
    const cx = roi.x / scaleX;
    const cy = roi.y / scaleY;
    const cw = roi.width / scaleX;
    const ch = roi.height / scaleY;
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 3]);
    ctx.strokeRect(cx, cy, cw, ch);
    ctx.fillStyle = "rgba(245, 158, 11, 0.10)";
    ctx.fillRect(cx, cy, cw, ch);
    ctx.setLineDash([]);
  }
}

interface CanvasLayerProps {
  imgRef: React.MutableRefObject<HTMLImageElement | null>;
  roi: ROI | null;
  onRoiCommit: (roi: ROI) => void;
  maxW: number;
  maxH: number;
}

function CanvasLayer({ imgRef, roi, onRoiCommit, maxW, maxH }: CanvasLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scaleRef = useRef({ scaleX: 1, scaleY: 1 });
  const drawing = useRef(false);
  const startPos = useRef({ x: 0, y: 0 });
  const liveRoi = useRef<ROI | null>(null);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    drawOnCanvas(canvas, img, liveRoi.current, scaleRef.current.scaleX, scaleRef.current.scaleY);
  }, [imgRef]);

  useEffect(() => {
    liveRoi.current = roi;
    redraw();
  }, [roi, redraw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    scaleRef.current = buildCanvas(canvas, img, maxW, maxH);
    redraw();
  }, [imgRef, maxW, maxH, redraw]);

  const getPos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    // Compensate if CSS display size differs from canvas internal resolution
    const cssScaleX = canvas.width / rect.width;
    const cssScaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * cssScaleX,
      y: (e.clientY - rect.top) * cssScaleY,
    };
  };

  const onMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const p = getPos(e);
    startPos.current = p;
    drawing.current = true;
    liveRoi.current = null;
  };

  const onMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const p = getPos(e);
    const canvas = canvasRef.current!;
    const img = imgRef.current!;
    const preview: ROI = {
      x: Math.min(startPos.current.x, p.x),
      y: Math.min(startPos.current.y, p.y),
      width: Math.abs(p.x - startPos.current.x),
      height: Math.abs(p.y - startPos.current.y),
    };
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 3]);
    ctx.strokeRect(preview.x, preview.y, preview.width, preview.height);
    ctx.fillStyle = "rgba(245, 158, 11, 0.10)";
    ctx.fillRect(preview.x, preview.y, preview.width, preview.height);
    ctx.setLineDash([]);
  };

  const onMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    drawing.current = false;
    const p = getPos(e);
    const sx = scaleRef.current.scaleX;
    const sy = scaleRef.current.scaleY;
    const cx = Math.min(startPos.current.x, p.x);
    const cy = Math.min(startPos.current.y, p.y);
    const cw = Math.abs(p.x - startPos.current.x);
    const ch = Math.abs(p.y - startPos.current.y);
    if (cw > 5 && ch > 5) {
      const committed: ROI = {
        x: Math.round(cx * sx),
        y: Math.round(cy * sy),
        width: Math.round(cw * sx),
        height: Math.round(ch * sy),
      };
      liveRoi.current = committed;
      onRoiCommit(committed);
      redraw();
    } else {
      redraw();
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      className="cursor-crosshair block"
    />
  );
}

export default function ROICanvas({ imageUrl, onROIChange }: Props) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [roi, setRoi] = useState<ROI | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerW, setContainerW] = useState(600);
  const [viewportW, setViewportW] = useState(0);
  const [viewportH, setViewportH] = useState(0);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgRef.current = img;
      setImgLoaded(true);
    };
    img.src = imageUrl;
  }, [imageUrl]);

  useEffect(() => {
    if (!containerRef.current) return;
    const obs = new ResizeObserver((entries) => {
      setContainerW(entries[0].contentRect.width || 600);
    });
    obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const update = () => {
      setViewportW(window.innerWidth);
      setViewportH(window.innerHeight);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const handleRoiCommit = (r: ROI) => {
    setRoi(r);
    onROIChange(r);
  };

  const reset = () => {
    setRoi(null);
    onROIChange({ x: 0, y: 0, width: 0, height: 0 });
  };

  return (
    <div className="w-full space-y-2">
      {/* Status bar */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Crop className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-sm text-zinc-400">
            {roi && roi.width > 0
              ? <span className="text-amber-300 font-medium">{roi.width}×{roi.height}px em ({roi.x}, {roi.y})</span>
              : "Arraste sobre a imagem para definir o ROI"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {roi && roi.width > 0 && (
            <button
              onClick={reset}
              className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-red-400 transition-colors"
            >
              <RotateCcw className="w-3 h-3" /> Limpar
            </button>
          )}
          {imgLoaded && (
            <button
              onClick={() => setZoomed(true)}
              className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-amber-400 transition-colors border border-zinc-700 hover:border-amber-500/50 px-2 py-1 rounded-lg"
            >
              <Maximize2 className="w-3 h-3" /> Ampliar
            </button>
          )}
        </div>
      </div>

      {/* Main canvas */}
      <div ref={containerRef} className="rounded-xl overflow-hidden border border-zinc-700 bg-zinc-900">
        {imgLoaded && containerW > 0 && (
          <CanvasLayer
            imgRef={imgRef}
            roi={roi}
            onRoiCommit={handleRoiCommit}
            maxW={containerW}
            maxH={340}
          />
        )}
      </div>

      {(!roi || roi.width === 0) && (
        <p className="text-xs text-zinc-600 text-center">
          Se não selecionar, a imagem inteira será analisada
        </p>
      )}

      {/* Zoom overlay */}
      {zoomed && imgLoaded && viewportW > 0 && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex flex-col">
          <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 shrink-0">
            <div className="flex items-center gap-2">
              <Crop className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-semibold text-zinc-200">Definir ROI — Visão Ampliada</span>
              {roi && roi.width > 0 && (
                <span className="text-xs text-amber-300 ml-2">
                  {roi.width}×{roi.height}px em ({roi.x}, {roi.y})
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              {roi && roi.width > 0 && (
                <button
                  onClick={reset}
                  className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-red-400 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" /> Limpar ROI
                </button>
              )}
              <button
                onClick={() => setZoomed(false)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-900 text-xs font-bold transition-all"
              >
                <X className="w-3.5 h-3.5" /> Confirmar e Fechar
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto flex items-center justify-center p-6">
            <CanvasLayer
              imgRef={imgRef}
              roi={roi}
              onRoiCommit={handleRoiCommit}
              maxW={viewportW - 80}
              maxH={viewportH - 160}
            />
          </div>
          <p className="text-xs text-zinc-600 text-center pb-4 shrink-0">
            Arraste para selecionar a região de interesse. O ROI será aplicado na análise.
          </p>
        </div>
      )}
    </div>
  );
}