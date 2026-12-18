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
  sourceUrl: string | null;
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

  const quickUploadRef = useRef<HTMLInputElement>(null);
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
      // Clipboard blocked
    }
  };

  const activeAnimationLabel =
    ANIMATION_MODES.find((m) => m.id === config.animationMode)?.label ?? 'Wave';

  return (
    <section
      aria-label="Live ASCII art canvas"
      className="flex-1 min-w-0 flex flex-col rounded-3xl backdrop-blur-2xl bg-white/75 dark:bg-white/[0.06] border border-black/[0.08] dark:border-white/[0.12] shadow-[0_16px_48px_rgba(0,0,0,0.06)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.45)] overflow-hidden"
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
      <input
        ref={quickUploadRef}
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUploadFile(file);
          e.target.value = '';
        }}
        className="hidden"
        aria-label="Upload photo from stage"
      />

      {/* Live Canvas Stage */}
      <div className="relative flex-1 min-h-[290px] sm:min-h-[380px] lg:min-h-[540px] flex items-center justify-center p-3 sm:p-5 overflow-auto">
        {isDraggingOver && (
          <div className="absolute inset-3 z-20 rounded-2xl border-2 border-dashed border-neutral-900 dark:border-white bg-white/85 dark:bg-black/85 backdrop-blur-xl flex flex-col items-center justify-center gap-2 pointer-events-none">
            <Upload className="w-7 h-7 text-neutral-950 dark:text-white" aria-hidden="true" />
            <p className="text-sm font-semibold text-neutral-950 dark:text-white">
              Drop photo to transform
            </p>
          </div>
        )}

        {imageError ? (
          <div className="max-w-sm text-center p-6 rounded-2xl border border-red-500/30 bg-white/80 dark:bg-black/60 backdrop-blur-xl">
            <p className="text-sm font-semibold text-red-600 dark:text-red-400 mb-1">
              Unable to load photo
            </p>
            <p className="text-xs text-neutral-600 dark:text-neutral-300">
              {imageError}
            </p>
          </div>
        ) : isLoadingImage ? (
          <div className="w-full max-w-xl aspect-[4/3] rounded-2xl bg-black/[0.04] dark:bg-white/[0.05] animate-pulse flex items-center justify-center">
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              Rendering ASCII grid...
            </span>
          </div>
        ) : !grid || !sourceUrl ? (
          <div className="max-w-sm w-full text-center px-6 py-10 rounded-3xl border border-dashed border-black/15 dark:border-white/20 bg-white/40 dark:bg-white/[0.03] backdrop-blur-xl flex flex-col items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-black/[0.06] dark:bg-white/[0.1] flex items-center justify-center">
              <Upload className="w-6 h-6 text-neutral-900 dark:text-white" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-base font-semibold text-neutral-950 dark:text-white">
                Upload a photo to animate
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Drop an image here, paste from clipboard, or choose a file
              </p>
            </div>
            <button
              type="button"
              onClick={() => quickUploadRef.current?.click()}
              className="min-h-[48px] px-6 py-2.5 rounded-full text-xs font-semibold bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 active:scale-[0.97] transition-all cursor-pointer"
            >
              Choose Photo
            </button>
          </div>
        ) : (
          <div
            className={`relative flex flex-col sm:flex-row items-center justify-center gap-4 ${
              fitToViewport ? 'w-full h-full' : ''
            }`}
          >
            {showOriginalPeek && sourceUrl && (
              <div className="shrink-0 w-full max-w-[200px] sm:max-w-[240px] rounded-2xl border border-black/[0.08] dark:border-white/[0.12] bg-white/80 dark:bg-black/50 backdrop-blur-xl overflow-hidden">
                <img
                  src={sourceUrl}
                  alt="Original reference photo"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto max-h-[260px] object-contain"
                />
              </div>
            )}

            <div
              className={`rounded-2xl border border-black/[0.08] dark:border-white/[0.12] overflow-hidden shadow-lg ${
                fitToViewport
                  ? 'max-w-full max-h-[48vh] lg:max-h-[calc(100vh-195px)] flex items-center justify-center'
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
                  maxHeight: fitToViewport
                    ? 'min(48vh, calc(100vh - 195px))'
                    : 'none',
                }}
                className="block cursor-crosshair touch-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Stage Action Bar — Touch-Friendly 44px Hitboxes */}
      <div className="border-t border-black/[0.07] dark:border-white/[0.09] px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 bg-white/40 dark:bg-black/30">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => quickUploadRef.current?.click()}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-full text-xs font-semibold bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Photo</span>
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            disabled={!grid}
            aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-full text-xs font-medium bg-black/[0.05] hover:bg-black/[0.1] disabled:opacity-40 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-neutral-900 dark:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Play</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRestartAnimation}
            disabled={!grid}
            aria-label="Restart animation"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full bg-black/[0.05] hover:bg-black/[0.1] disabled:opacity-40 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-neutral-800 dark:text-neutral-200 transition-colors shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggleOriginalPeek}
            disabled={!grid}
            aria-pressed={showOriginalPeek}
            aria-label="Toggle original photo comparison"
            className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 ${
              showOriginalPeek
                ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                : 'bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-neutral-800 dark:text-neutral-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Original</span>
          </button>
        </div>

        {/* Clean Unboxed Readout (Desktop) */}
        {grid && (
          <div className="hidden xl:flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 font-mono tabular-nums">
            <span>
              {grid.cols}×{grid.rows}
            </span>
            <span aria-hidden="true">·</span>
            <span>{config.fontSize}px</span>
            <span aria-hidden="true">·</span>
            <span className="font-sans">{activeAnimationLabel}</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setFitToViewport((v) => !v)}
            aria-label={fitToViewport ? 'Switch to 1:1 scale' : 'Fit to screen'}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-neutral-800 dark:text-neutral-200 transition-colors cursor-pointer"
          >
            {fitToViewport ? (
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handleCopyText}
            disabled={!grid}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-full text-xs font-medium bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.08] dark:hover:bg-white/[0.14] disabled:opacity-40 text-neutral-900 dark:text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
