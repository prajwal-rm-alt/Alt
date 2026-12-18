/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AsciiStage } from './components/AsciiStage';
import { ControlSidebar, type SidebarTab } from './components/ControlSidebar';
import { ExportModal } from './components/ExportModal';
import { SampleGallerySection } from './components/SampleGallerySection';
import { ShortcutsModal } from './components/ShortcutsModal';
import { TopBar } from './components/TopBar';
import { DEFAULT_CONFIG, SAMPLE_ARTWORKS } from './constants/presets';
import type { AsciiConfig, SampleArtwork } from './types/ascii';
import { imageToAsciiGrid } from './utils/asciiEngine';

export default function App() {
  const initialSample = SAMPLE_ARTWORKS[0];

  const [config, setConfig] = useState<AsciiConfig>(() => ({
    ...DEFAULT_CONFIG,
    ...initialSample.defaults,
  }));

  const [activeTab, setActiveTab] = useState<SidebarTab>('typography');
  const [sourceUrl, setSourceUrl] = useState<string>(initialSample.src);
  const [sourceLabel, setSourceLabel] = useState<string>(initialSample.title);
  const [activeSampleId, setActiveSampleId] = useState<string | null>(initialSample.id);
  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);
  const [isLoadingImage, setIsLoadingImage] = useState<boolean>(true);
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

  // Load image whenever sourceUrl changes
  useEffect(() => {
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
      setImageError('Could not decode the selected image file. Try PNG, JPG, or WebP.');
      setIsLoadingImage(false);
    };
    img.src = sourceUrl;

    return () => {
      cancelled = true;
    };
  }, [sourceUrl]);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  // Recompute ASCII grid when image or sampling/typography parameters change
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
      setImageError('Please select a valid image file (PNG, JPG, WebP, SVG).');
      return;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setActiveSampleId(null);
    setSourceLabel(file.name);
    setSourceUrl(url);
    setRestartSeed((s) => s + 1);
  }, []);

  const handleSelectSample = useCallback((sample: SampleArtwork) => {
    setActiveSampleId(sample.id);
    setSourceLabel(sample.title);
    setSourceUrl(sample.src);
    if (sample.defaults) {
      setConfig((prev) => ({ ...prev, ...sample.defaults }));
    }
    setRestartSeed((s) => s + 1);
  }, []);

  // Clipboard image paste support (Ctrl/Cmd + V)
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

  // Global keyboard shortcuts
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
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div id="studio" className="min-h-screen flex flex-col bg-[#0B0E14] text-slate-100">
      <TopBar
        onNavigateStudio={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onNavigateEffects={() => {
          setActiveTab('motion');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateSamples={() => {
          document.getElementById('samples')?.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
      />

      <main className="flex-1 flex flex-col lg:flex-row min-h-[calc(100vh-4rem)]">
        <ControlSidebar
          config={config}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onUpdateConfig={handleUpdateConfig}
          onResetConfig={handleResetConfig}
          onUploadFile={handleUploadFile}
          onSelectSample={handleSelectSample}
          activeSampleId={activeSampleId}
          sourceLabel={sourceLabel}
        />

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

      <SampleGallerySection
        activeSampleId={activeSampleId}
        onSelectSample={handleSelectSample}
      />

      <footer className="border-t border-[#242B38] bg-[#0B0E14] px-6 py-5">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span>GlyphCraft · Client-side animated ASCII studio</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsShortcutsOpen(true)}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Shortcuts
            </button>
            <button
              type="button"
              onClick={() => setIsExportOpen(true)}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Export
            </button>
          </div>
        </div>
      </footer>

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
