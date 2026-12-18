import { Download } from 'lucide-react';
import type { ControlTab } from './StudioControls';

interface TopBarProps {
  activeTab: ControlTab;
  onSelectTab: (tab: ControlTab) => void;
  onOpenShortcuts: () => void;
  onOpenExport: () => void;
}

const DESKTOP_NAV: Array<{ id: ControlTab; label: string }> = [
  { id: 'photo', label: 'Photo' },
  { id: 'motion', label: 'Motion' },
  { id: 'size', label: 'Font Size' },
  { id: 'color', label: 'Colors' },
];

export function TopBar({
  activeTab,
  onSelectTab,
  onOpenShortcuts,
  onOpenExport,
}: TopBarProps) {
  return (
    <header className="h-12 lg:h-15 sticky top-0 z-30 border-b border-black/[0.08] dark:border-white/[0.1] bg-white/75 dark:bg-black/60 backdrop-blur-2xl px-4 lg:px-8 flex items-center justify-between gap-8">
      {/* Zone 1: Brand Wordmark */}
      <a
        href="#top"
        onClick={(e) => {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className="font-display text-lg font-bold tracking-tight text-neutral-950 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg"
      >
        GlyphCraft
      </a>

      {/* Zone 2: Desktop Single-Line Navigation */}
      <nav
        aria-label="Studio controls navigation"
        className="hidden lg:flex items-center gap-7 text-sm font-medium text-neutral-500 dark:text-neutral-400"
      >
        {DESKTOP_NAV.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`py-1 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-sm ${
                isActive
                  ? 'text-neutral-950 dark:text-white border-neutral-950 dark:border-white'
                  : 'border-transparent hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={onOpenShortcuts}
          className="py-1 border-b-2 border-transparent hover:text-neutral-900 dark:hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-sm"
        >
          Shortcuts
        </button>
      </nav>

      {/* Zone 3: Single Primary Action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onOpenExport}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 lg:py-2 text-xs font-semibold rounded-full bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 active:scale-[0.97] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
}
