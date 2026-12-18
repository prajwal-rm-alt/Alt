import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { ANIMATION_MODES } from '../constants/presets';
import type { AsciiConfig, AsciiGrid, PointerState } from '../types/ascii';
import { gridToPlainText, renderAsciiFrame } from '../utils/asciiEngine';

interface AsciiStageProps {
  grid: AsciiGrid | null;
  config: AsciiConfig;
  sourceUrl: string;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onRestartAnimation: () => void;
  restartSeed: number;
  showOriginalPeek: boolean;
  onToggleOriginalPeek: () => void;
  onUploadFile: (file: File) => void;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  isLoadingImage: boolean;
  imageError: string | null;
}

export function AsciiStage({
  grid,
  config,
  sourceUrl,
  isPlaying,
  onTogglePlay,
  onRestartAnimation,
  restartSeed,
  showOriginalPeek,
  onToggleOriginalPeek,
  onUploadFile,
  canvasRef,
  isLoadingImage,
  imageError,
}: AsciiStageProps) {
  const [fitToViewport, setFitToViewport] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [canvasDims, setCanvasDims] = useState({ width: 0, height: 0 });

  const pointerRef = useRef<PointerState>({ active: false, x: 0, y: 0 });
  const animTimeRef = useRef(0);
  const lastRafRef = useRef<number | null>(null);

  useEffect(() => {
    animTimeRef.current = 0;
  }, [restartSeed]);

  useEffect(() => {
    if (!grid) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;

    const drawOnce = (now: number) => {
      if (lastRafRef.current === null) {
        lastRafRef.current = now;
      }
      const dt = Math.min(0.05, (now - lastRafRef.current) / 1000);
      lastRafRef.current = now;

      if (isPlaying) {
        animTimeRef.current += dt;
      }

      const dims = renderAsciiFrame(
        ctx,
        grid,
        config,
        animTimeRef.current,
        pointerRef.current,
        dpr
      );

      setCanvasDims((prev) =>
        prev.width === dims.canvasWidth && prev.height === dims.canvasHeight
          ? prev
          : { width: dims.canvasWidth, height: dims.canvasHeight }
      );

      if (isPlaying || pointerRef.current.active) {
        rafId = requestAnimationFrame(drawOnce);
      }
    };

    lastRafRef.current = performance.now();
    // Draw immediate frame
    const initialDims = renderAsciiFrame(
      ctx,
      grid,
      config,
      animTimeRef.current,
      pointerRef.current,
      dpr
    );
    setCanvasDims({
      width: initialDims.canvasWidth,
      height: initialDims.canvasHeight,
    });

    if (isPlaying) {
      rafId = requestAnimationFrame(drawOnce);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [grid, config, isPlaying, restartSeed, canvasRef]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvasDims.width / Math.max(1, rect.width);
    const scaleY = canvasDims.height / Math.max(1, rect.height);
    pointerRef.current = {
      active: true,
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };

    // If paused, re-render single interactive frame on hover
    if (!isPlaying && grid) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        renderAsciiFrame(
          ctx,
          grid,
          config,
          animTimeRef.current,
          pointerRef.current,
          Math.min(window.devicePixelRatio || 1, 2)
        );
      }
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    if (!isPlaying && grid && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        renderAsciiFrame(
          ctx,
          grid,
          config,
          animTimeRef.current,
          pointerRef.current,
          Math.min(window.devicePixelRatio || 1, 2)
        );
      }
    }
  };

  const handleCopyText = async () => {
    if (!grid) return;
    try {
      await navigator.clipboard.writeText(gridToPlainText(grid));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const activeAnimationLabel =
    ANIMATION_MODES.find((m) => m.id === config.animationMode)?.label ?? 'Wave Ripple';

  return (
    <section
      aria-label="ASCII animation stage"
      className="flex-1 min-w-0 flex flex-col bg-[#0B0E14]"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingOver(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDraggingOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('image/')) {
          onUploadFile(file);
        }
      }}
    >
      {/* Stage Action & Readout Toolbar */}
      <div className="min-h-12 border-b border-[#242B38] px-4 py-2 flex flex-wrap items-center justify-between gap-4 bg-[#0E121A]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#181E2B] hover:bg-[#222A3B] text-slate-100 border border-[#242B38] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRestartAnimation}
            title="Restart animation cycle"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#181E2B] hover:bg-[#222A3B] text-slate-300 hover:text-slate-100 border border-[#242B38] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Restart</span>
          </button>

          <button
            type="button"
            onClick={onToggleOriginalPeek}
            aria-pressed={showOriginalPeek}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              showOriginalPeek
                ? 'bg-amber-500/15 border-amber-500/60 text-amber-300'
                : 'bg-[#181E2B] hover:bg-[#222A3B] text-slate-300 hover:text-slate-100 border-[#242B38]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Original</span>
          </button>
        </div>

        {/* Clean Unboxed Metadata Readout (Zero Pills) */}
        {grid && (
          <div className="hidden xl:flex items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
            <span>
              {grid.cols} × {grid.rows} glyphs
            </span>
            <span aria-hidden="true">·</span>
            <span>{config.fontSize}px</span>
            <span aria-hidden="true">·</span>
            <span className="font-sans text-slate-300">{activeAnimationLabel}</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFitToViewport((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#181E2B] hover:bg-[#222A3B] text-slate-300 hover:text-slate-100 border border-[#242B38] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            {fitToViewport ? (
              <>
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>1:1 Scale</span>
              </>
            ) : (
              <>
                <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Fit Stage</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopyText}
            disabled={!grid}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#181E2B] hover:bg-[#222A3B] disabled:opacity-40 text-slate-200 border border-[#242B38] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy Text</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Live Canvas Container */}
      <div className="relative flex-1 min-h-[520px] lg:min-h-[640px] flex items-center justify-center p-4 sm:p-6 overflow-auto">
        {isDraggingOver && (
          <div className="absolute inset-4 z-20 rounded-xl border-2 border-dashed border-amber-400 bg-[#0B0E14]/90 flex flex-col items-center justify-center gap-2 pointer-events-none">
            <Upload className="w-8 h-8 text-amber-400" aria-hidden="true" />
            <p className="text-sm font-semibold text-slate-100">
              Drop image to convert into ASCII
            </p>
          </div>
        )}

        {imageError ? (
          <div className="max-w-md text-center p-6 rounded-xl border border-red-500/30 bg-[#131720]">
            <p className="text-sm font-semibold text-red-300 mb-1">
              Unable to load image
            </p>
            <p className="text-xs text-slate-400">{imageError}</p>
          </div>
        ) : isLoadingImage ? (
          <div className="w-full max-w-2xl aspect-[4/3] rounded-xl border border-[#242B38] bg-[#11151E] animate-pulse flex items-center justify-center">
            <span className="text-xs text-slate-400">Sampling image grid...</span>
          </div>
        ) : (
          <div
            className={`relative flex flex-col lg:flex-row items-center justify-center gap-5 ${
              fitToViewport ? 'w-full h-full' : ''
            }`}
          >
            {showOriginalPeek && (
              <div className="shrink-0 w-full max-w-[260px] lg:max-w-[300px] rounded-lg border border-[#242B38] bg-[#11151E] overflow-hidden">
                <div className="px-3 py-2 border-b border-[#242B38] flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300">
                    Reference Image
                  </span>
                  <button
                    type="button"
                    onClick={onToggleOriginalPeek}
                    className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    Hide
                  </button>
                </div>
                <img
                  src={sourceUrl}
                  alt="Original uploaded source"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto max-h-[380px] object-contain bg-[#090C11]"
                />
              </div>
            )}

            <div
              className={`rounded-lg border border-[#242B38] overflow-hidden shadow-2xl ${
                fitToViewport
                  ? 'max-w-full max-h-[calc(100vh-170px)] flex items-center justify-center'
                  : 'inline-block'
              }`}
              style={{ backgroundColor: config.bgColor }}
            >
              <canvas
                ref={canvasRef}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                style={{
                  width: fitToViewport ? 'auto' : `${canvasDims.width}px`,
                  height: fitToViewport ? 'auto' : `${canvasDims.height}px`,
                  maxWidth: fitToViewport ? '100%' : 'none',
                  maxHeight: fitToViewport ? 'calc(100vh - 172px)' : 'none',
                }}
                className="block cursor-crosshair"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
