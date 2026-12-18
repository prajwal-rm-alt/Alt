import React, { useState } from 'react';
import { Check, Code2, Copy, FileText, Film, Image as ImageIcon, X } from 'lucide-react';
import type { AsciiConfig, AsciiGrid } from '../types/ascii';
import { gridToPlainText } from '../utils/asciiEngine';
import {
  exportHtmlFile,
  exportPngSnapshot,
  exportTextFile,
  recordCanvasWebM,
} from '../utils/exporters';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  grid: AsciiGrid | null;
  config: AsciiConfig;
}

export function ExportModal({
  isOpen,
  onClose,
  canvasRef,
  grid,
  config,
}: ExportModalProps) {
  const [durationSec, setDurationSec] = useState<number>(4);
  const [isRecording, setIsRecording] = useState(false);
  const [recordProgress, setRecordProgress] = useState(0);
  const [recordError, setRecordError] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState(false);

  if (!isOpen) return null;

  const handleRecordWebM = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isRecording) return;
    setRecordError(null);
    setRecordProgress(0);
    setIsRecording(true);
    try {
      await recordCanvasWebM(canvas, durationSec * 1000, setRecordProgress);
    } catch (err) {
      setRecordError(
        err instanceof Error ? err.message : 'Unable to record video in this browser.'
      );
    } finally {
      setIsRecording(false);
    }
  };

  const handleCopyAscii = async () => {
    if (!grid) return;
    try {
      await navigator.clipboard.writeText(gridToPlainText(grid));
      setCopiedText(true);
      window.setTimeout(() => setCopiedText(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/50 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isRecording) onClose();
      }}
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-black/[0.08] dark:border-white/[0.14] bg-white/90 dark:bg-neutral-950/90 backdrop-blur-2xl overflow-hidden shadow-2xl pb-safe">
        {/* Mobile grab bar */}
        <div className="sm:hidden w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mt-3" />

        <div className="px-6 py-4 border-b border-black/[0.07] dark:border-white/[0.09] flex items-center justify-between">
          <div>
            <h2
              id="export-modal-title"
              className="font-display text-lg font-semibold text-neutral-950 dark:text-white"
            >
              Export Artwork
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Save video, interactive web page, image, or text
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isRecording}
            aria-label="Close export sheet"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-40 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Video Loop Recording */}
          <div className="rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.09] p-4 space-y-3">
            <div className="flex items-start gap-3">
              <Film
                className="w-5 h-5 text-neutral-900 dark:text-white shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
                  Animated Video (WebM)
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Captures the live canvas loop at 30 fps
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-black/[0.05] dark:bg-white/[0.08]">
                {[3, 4, 6, 8].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    disabled={isRecording}
                    onClick={() => setDurationSec(sec)}
                    className={`min-h-[36px] px-2.5 text-xs font-mono tabular-nums rounded-lg transition-colors cursor-pointer ${
                      durationSec === sec
                        ? 'bg-white text-neutral-950 shadow-sm'
                        : 'text-neutral-600 dark:text-neutral-300'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleRecordWebM}
                disabled={isRecording || !grid}
                className="min-h-[44px] px-4 py-2 text-xs font-semibold rounded-full bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                {isRecording ? `Saving ${recordProgress}%` : 'Save Video'}
              </button>
            </div>

            {isRecording && (
              <div className="w-full h-1.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-neutral-950 dark:bg-white transition-all duration-100"
                  style={{ width: `${recordProgress}%` }}
                />
              </div>
            )}

            {recordError && (
              <p className="text-xs text-red-500 dark:text-red-400">{recordError}</p>
            )}
          </div>

          {/* 4 Quick Format Tiles */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => grid && exportHtmlFile(grid, config)}
              disabled={!grid}
              className="min-h-[64px] flex items-center gap-3 p-3.5 rounded-2xl border border-black/[0.06] dark:border-white/[0.09] bg-black/[0.03] dark:bg-white/[0.05] hover:bg-black/[0.06] dark:hover:bg-white/[0.09] text-left transition-colors cursor-pointer"
            >
              <Code2 className="w-5 h-5 text-neutral-900 dark:text-white shrink-0" aria-hidden="true" />
              <div>
                <span className="block text-xs font-semibold text-neutral-950 dark:text-white">
                  Animated HTML
                </span>
                <span className="block text-[11px] text-neutral-500 dark:text-neutral-400">
                  Interactive file
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => canvasRef.current && exportPngSnapshot(canvasRef.current)}
              disabled={!grid}
              className="min-h-[64px] flex items-center gap-3 p-3.5 rounded-2xl border border-black/[0.06] dark:border-white/[0.09] bg-black/[0.03] dark:bg-white/[0.05] hover:bg-black/[0.06] dark:hover:bg-white/[0.09] text-left transition-colors cursor-pointer"
            >
              <ImageIcon className="w-5 h-5 text-neutral-900 dark:text-white shrink-0" aria-hidden="true" />
              <div>
                <span className="block text-xs font-semibold text-neutral-950 dark:text-white">
                  PNG Image
                </span>
                <span className="block text-[11px] text-neutral-500 dark:text-neutral-400">
                  Still snapshot
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => grid && exportTextFile(grid)}
              disabled={!grid}
              className="min-h-[64px] flex items-center gap-3 p-3.5 rounded-2xl border border-black/[0.06] dark:border-white/[0.09] bg-black/[0.03] dark:bg-white/[0.05] hover:bg-black/[0.06] dark:hover:bg-white/[0.09] text-left transition-colors cursor-pointer"
            >
              <FileText className="w-5 h-5 text-neutral-900 dark:text-white shrink-0" aria-hidden="true" />
              <div>
                <span className="block text-xs font-semibold text-neutral-950 dark:text-white">
                  Text (.txt)
                </span>
                <span className="block text-[11px] text-neutral-500 dark:text-neutral-400">
                  Raw characters
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={handleCopyAscii}
              disabled={!grid}
              className="min-h-[64px] flex items-center gap-3 p-3.5 rounded-2xl border border-black/[0.06] dark:border-white/[0.09] bg-black/[0.03] dark:bg-white/[0.05] hover:bg-black/[0.06] dark:hover:bg-white/[0.09] text-left transition-colors cursor-pointer"
            >
              {copiedText ? (
                <Check className="w-5 h-5 text-emerald-500 shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="w-5 h-5 text-neutral-900 dark:text-white shrink-0" aria-hidden="true" />
              )}
              <div>
                <span className="block text-xs font-semibold text-neutral-950 dark:text-white">
                  {copiedText ? 'Copied' : 'Copy Text'}
                </span>
                <span className="block text-[11px] text-neutral-500 dark:text-neutral-400">
                  To clipboard
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
