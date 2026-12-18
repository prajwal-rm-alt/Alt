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
        err instanceof Error ? err.message : 'Unable to record WebM video.'
      );
    } finally {
      setIsRecording(false);
    }
  };

  const handleDownloadPng = () => {
    if (canvasRef.current) {
      exportPngSnapshot(canvasRef.current);
    }
  };

  const handleDownloadHtml = () => {
    if (grid) {
      exportHtmlFile(grid, config);
    }
  };

  const handleDownloadTxt = () => {
    if (grid) {
      exportTextFile(grid);
    }
  };

  const handleCopyAscii = async () => {
    if (!grid) return;
    try {
      await navigator.clipboard.writeText(gridToPlainText(grid));
      setCopiedText(true);
      window.setTimeout(() => setCopiedText(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isRecording) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-[#242B38] bg-[#131720] overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-[#242B38] flex items-center justify-between">
          <div>
            <h2
              id="export-modal-title"
              className="font-display text-lg font-semibold text-slate-100"
            >
              Export ASCII Artwork
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Save animated video, standalone web canvas, snapshot, or plain text
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isRecording}
            aria-label="Close export modal"
            className="p-2 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-[#1D2432] disabled:opacity-40 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* WebM Video Recording */}
          <div className="space-y-3 pb-5 border-b border-[#242B38]">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <Film className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-100">
                    Animated Video Loop (WebM)
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Captures the live canvas directly at 30 fps with your active colors and font size
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1 p-1 bg-[#0B0E14] rounded-lg border border-[#242B38]">
                {[3, 4, 6, 8].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    disabled={isRecording}
                    onClick={() => setDurationSec(sec)}
                    className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded-md transition-colors cursor-pointer ${
                      durationSec === sec
                        ? 'bg-[#1D2432] text-amber-400'
                        : 'text-slate-400 hover:text-slate-200'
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
                className="px-4 py-2 text-xs font-semibold bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-[#0B0E14] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                {isRecording
                  ? `Recording ${recordProgress}%`
                  : 'Record & Download WebM'}
              </button>
            </div>

            {isRecording && (
              <div className="w-full h-1.5 bg-[#0B0E14] rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all duration-100"
                  style={{ width: `${recordProgress}%` }}
                />
              </div>
            )}

            {recordError && (
              <p className="text-xs text-red-400">{recordError}</p>
            )}
          </div>

          {/* Standalone HTML + PNG + Text Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleDownloadHtml}
              disabled={!grid}
              className="flex items-center gap-3 p-3.5 rounded-lg border border-[#242B38] bg-[#0B0E14]/70 hover:border-slate-500 text-left transition-colors cursor-pointer"
            >
              <Code2 className="w-5 h-5 text-amber-400 shrink-0" aria-hidden="true" />
              <div>
                <span className="block text-xs font-semibold text-slate-100">
                  Interactive HTML
                </span>
                <span className="block text-[11px] text-slate-400">
                  Self-contained animated file
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={!grid}
              className="flex items-center gap-3 p-3.5 rounded-lg border border-[#242B38] bg-[#0B0E14]/70 hover:border-slate-500 text-left transition-colors cursor-pointer"
            >
              <ImageIcon className="w-5 h-5 text-amber-400 shrink-0" aria-hidden="true" />
              <div>
                <span className="block text-xs font-semibold text-slate-100">
                  PNG Snapshot
                </span>
                <span className="block text-[11px] text-slate-400">
                  High-DPI still image frame
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={handleDownloadTxt}
              disabled={!grid}
              className="flex items-center gap-3 p-3.5 rounded-lg border border-[#242B38] bg-[#0B0E14]/70 hover:border-slate-500 text-left transition-colors cursor-pointer"
            >
              <FileText className="w-5 h-5 text-slate-300 shrink-0" aria-hidden="true" />
              <div>
                <span className="block text-xs font-semibold text-slate-100">
                  Plain Text (.txt)
                </span>
                <span className="block text-[11px] text-slate-400">
                  Raw character matrix file
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={handleCopyAscii}
              disabled={!grid}
              className="flex items-center gap-3 p-3.5 rounded-lg border border-[#242B38] bg-[#0B0E14]/70 hover:border-slate-500 text-left transition-colors cursor-pointer"
            >
              {copiedText ? (
                <Check className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="w-5 h-5 text-slate-300 shrink-0" aria-hidden="true" />
              )}
              <div>
                <span className="block text-xs font-semibold text-slate-100">
                  {copiedText ? 'Copied to Clipboard' : 'Copy ASCII Text'}
                </span>
                <span className="block text-[11px] text-slate-400">
                  Paste directly into code or docs
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
