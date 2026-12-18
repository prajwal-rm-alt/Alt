import { Download } from 'lucide-react';

interface TopBarProps {
  onNavigateStudio: () => void;
  onNavigateSamples: () => void;
  onNavigateEffects: () => void;
  onOpenShortcuts: () => void;
  onOpenExport: () => void;
}

export function TopBar({
  onNavigateStudio,
  onNavigateSamples,
  onNavigateEffects,
  onOpenShortcuts,
  onOpenExport,
}: TopBarProps) {
  return (
    <header className="h-16 border-b border-[#242B38] bg-[#0B0E14]/95 backdrop-blur-sm sticky top-0 z-30 px-6 flex items-center justify-between gap-8">
      {/* Zone 1: Single text element Brand Wordmark */}
      <a
        href="#studio"
        onClick={(e) => {
          e.preventDefault();
          onNavigateStudio();
        }}
        className="font-display text-xl font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
      >
        GlyphCraft
      </a>

      {/* Zone 2: 4 concise single-line nav links */}
      <nav
        aria-label="Primary navigation"
        className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-400"
      >
        <button
          type="button"
          onClick={onNavigateStudio}
          className="hover:text-slate-100 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
        >
          Studio
        </button>
        <button
          type="button"
          onClick={onNavigateEffects}
          className="hover:text-slate-100 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
        >
          Effects
        </button>
        <button
          type="button"
          onClick={onNavigateSamples}
          className="hover:text-slate-100 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
        >
          Samples
        </button>
        <button
          type="button"
          onClick={onOpenShortcuts}
          className="hover:text-slate-100 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
        >
          Shortcuts
        </button>
      </nav>

      {/* Zone 3: Single Primary Action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onOpenExport}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B0E14] bg-amber-500 hover:bg-amber-400 active:scale-[0.98] rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Export Animation</span>
        </button>
      </div>
    </header>
  );
}
