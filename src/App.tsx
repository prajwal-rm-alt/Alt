/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AsciiStage } from './components/AsciiStage';
import { ExportModal } from './components/ExportModal';
import { ShortcutsModal } from './components/ShortcutsModal';
import {
  StudioControls,
  TABS,
  type ControlTab,
} from './components/StudioControls';
import { TopBar } from './components/TopBar';
import { DEFAULT_CONFIG } from './constants/presets';
import type { AsciiConfig } from './types/ascii';
import { imageToAsciiGrid } from './utils/asciiEngine';

export default function App() {
  const [config, setConfig] = useState<AsciiConfig>(DEFAULT_CONFIG);

  const [uiTheme, setUiTheme] = useState<'dark' | 'light'>('dark');
  const [activeTab, setActiveTab] = useState<ControlTab>('photo');
  const [mobileSheetOpen, setMobileSheetOpen] = useState<boolean>(false);

  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [sourceLabel, setSourceLabel] = useState<string | null>(null);
  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);
  const [isLoadingImage, setIsLoadingImage] = useState<boolean>(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return true;
  });
  const [restartSeed, setRestartSeed] = useState<number>(0);
  const [showOriginalPeek, setShowOriginalPeek] = useState<boolean>(false);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', uiTheme === 'dark');
  }, [uiTheme]);

  // Load uploaded image when sourceUrl changes
  useEffect(() => {
    if (!sourceUrl) {
      setLoadedImage(null);
      setIsLoadingImage(false);
      return;
    }

    let cancelled = false;
    setIsLoadingImage(true);
    setImageError(null);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      setLoadedImage(img);
      setIsLoadingImage(false);
    };
    img.onerror = () => {
      if (cancelled) return;
      setImageError(
        'Could not decode that image. Try a standard PNG, JPG, or WebP.'
      );
      setIsLoadingImage(false);
    };
    img.src = sourceUrl;

    return () => {
      cancelled = true;
    };
  }, [sourceUrl]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const grid = useMemo(() => {
    if (!loadedImage) return null;
    return imageToAsciiGrid(loadedImage, config);
  }, [
    loadedImage,
    config.columns,
    config.fontSize,
    config.lineHeight,
    config.letterSpacing,
    config.fontWeight,
    config.charsetPreset,
    config.customCharset,
    config.brightness,
    config.contrast,
    config.invert,
    config.dithering,
  ]);

  const handleUpdateConfig = useCallback((patch: Partial<AsciiConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetConfig = useCallback(() => {
    setConfig(DEFAULT_CONFIG);
  }, []);

  const handleUploadFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setImageError('Please choose a valid image file (PNG, JPG, WebP, SVG).');
      return;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setSourceLabel(file.name);
    setSourceUrl(url);
    setRestartSeed((s) => s + 1);
  }, []);

  const handleMobileTabTap = (tab: ControlTab) => {
    if (mobileSheetOpen && activeTab === tab) {
      setMobileSheetOpen(false);
    } else {
      setActiveTab(tab);
      setMobileSheetOpen(true);
    }
  };

  // Clipboard image paste support
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            handleUploadFile(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleUploadFile]);

  // Desktop keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === 'o' || e.key === 'O') {
        setShowOriginalPeek((v) => !v);
      } else if (e.key === 'i' || e.key === 'I') {
        setConfig((prev) => ({ ...prev, invert: !prev.invert }));
      } else if (e.key === 'e' || e.key === 'E') {
        setIsExportOpen(true);
      } else if (e.key === 'Escape') {
        setIsExportOpen(false);
        setIsShortcutsOpen(false);
        setMobileSheetOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeTabLabel =
    TABS.find((t) => t.id === activeTab)?.label ?? 'Controls';

  return (
    <div
      id="top"
      className="relative min-h-screen flex flex-col bg-[#F4F5F8] dark:bg-[#050507] text-neutral-950 dark:text-white overflow-x-hidden"
    >
      {/* Colorful Minimalist Ambient Gradient Backdrop behind Frosted Glass */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-28 -left-24 w-[380px] h-[380px] lg:w-[560px] lg:h-[560px] rounded-full bg-gradient-to-br from-sky-400/25 via-indigo-400/15 to-transparent dark:from-sky-500/20 dark:via-indigo-500/10 blur-3xl" />
        <div className="absolute top-1/3 -right-28 w-[340px] h-[340px] lg:w-[520px] lg:h-[520px] rounded-full bg-gradient-to-tl from-rose-400/25 via-amber-300/15 to-transparent dark:from-rose-500/18 dark:via-fuchsia-500/10 blur-3xl" />
        <div className="absolute -bottom-32 left-1/4 w-[360px] h-[360px] lg:w-[500px] lg:h-[500px] rounded-full bg-gradient-to-tr from-emerald-400/20 via-cyan-300/15 to-transparent dark:from-emerald-500/14 dark:via-cyan-500/10 blur-3xl" />
      </div>

      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
      />

      {/* Responsive Studio Workspace: Phone-First Stack -> Desktop Glass Split */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-8 pt-3 pb-20 lg:py-6 flex flex-col lg:flex-row gap-5">
        {/* Desktop Floating Frosted Glass Sidebar */}
        <aside className="hidden lg:flex w-[360px] shrink-0 flex-col rounded-3xl backdrop-blur-2xl bg-white/75 dark:bg-white/[0.06] border border-black/[0.08] dark:border-white/[0.12] shadow-[0_16px_48px_rgba(0,0,0,0.06)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.45)] overflow-hidden max-h-[calc(100vh-112px)]">
          <StudioControls
            config={config}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onUpdateConfig={handleUpdateConfig}
            onResetConfig={handleResetConfig}
            onUploadFile={handleUploadFile}
            sourceLabel={sourceLabel}
            uiTheme={uiTheme}
            onToggleUiTheme={setUiTheme}
          />
        </aside>

        {/* Primary ASCII Canvas Stage */}
        <AsciiStage
          grid={grid}
          config={config}
          sourceUrl={sourceUrl}
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onRestartAnimation={() => {
            setRestartSeed((s) => s + 1);
            setIsPlaying(true);
          }}
          restartSeed={restartSeed}
          showOriginalPeek={showOriginalPeek}
          onToggleOriginalPeek={() => setShowOriginalPeek((v) => !v)}
          onUploadFile={handleUploadFile}
          canvasRef={canvasRef}
          isLoadingImage={isLoadingImage}
          imageError={imageError}
        />
      </main>

      {/* Mobile Frosted Glass Bottom Sheet Drawer (Leaves Canvas Visible Above) */}
      {mobileSheetOpen && (
        <div
          role="dialog"
          aria-label={`${activeTabLabel} controls`}
          className="lg:hidden fixed inset-x-0 bottom-[56px] z-30 max-h-[46vh] flex flex-col rounded-t-3xl border-t border-x border-black/[0.08] dark:border-white/[0.14] bg-white/85 dark:bg-neutral-950/85 backdrop-blur-2xl shadow-[0_-12px_40px_rgba(0,0,0,0.18)]"
        >
          <div className="px-5 pt-2.5 pb-2 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
            <span className="text-xs font-semibold text-neutral-950 dark:text-white">
              {activeTabLabel}
            </span>
            <div className="w-9 h-1 rounded-full bg-black/15 dark:bg-white/20" />
            <button
              type="button"
              onClick={() => setMobileSheetOpen(false)}
              className="min-h-[36px] inline-flex items-center gap-1 px-2.5 text-xs font-semibold text-neutral-700 dark:text-neutral-200 rounded-full hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <span>Done</span>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            <StudioControls
              config={config}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              onUpdateConfig={handleUpdateConfig}
              onResetConfig={handleResetConfig}
              onUploadFile={handleUploadFile}
              sourceLabel={sourceLabel}
              uiTheme={uiTheme}
              onToggleUiTheme={setUiTheme}
            />
          </div>
        </div>
      )}

      {/* Mobile Fixed iOS Thumb-Zone Bottom Tab Bar */}
      <nav
        aria-label="Mobile studio controls"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 pb-safe bg-white/80 dark:bg-black/75 backdrop-blur-2xl border-t border-black/[0.08] dark:border-white/[0.12]"
      >
        <div className="grid grid-cols-4 h-full max-w-lg mx-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = mobileSheetOpen && activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleMobileTabTap(tab.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-neutral-950 dark:text-white'
                    : 'text-neutral-500 dark:text-neutral-400'
                }`}
              >
                <Icon
                  className={`w-5 h-5 transition-transform duration-150 ${
                    active ? 'scale-110' : ''
                  }`}
                  aria-hidden="true"
                />
                <span className="text-[10px] font-semibold tracking-tight">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        canvasRef={canvasRef}
        grid={grid}
        config={config}
      />

      <ShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />
    </div>
  );
}
