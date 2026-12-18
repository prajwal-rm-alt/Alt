import { X } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { key: 'Space', description: 'Play or pause animation' },
  { key: 'O', description: 'Show or hide original photo' },
  { key: 'I', description: 'Invert light and dark glyphs' },
  { key: 'E', description: 'Open Export sheet' },
  { key: 'Ctrl / Cmd + V', description: 'Paste photo from clipboard' },
];

export function ShortcutsModal({ isOpen, onClose }: ShortcutsModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/50 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-black/[0.08] dark:border-white/[0.14] bg-white/90 dark:bg-neutral-950/90 backdrop-blur-2xl overflow-hidden shadow-2xl pb-safe">
        <div className="sm:hidden w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mt-3" />

        <div className="px-6 py-4 border-b border-black/[0.07] dark:border-white/[0.09] flex items-center justify-between">
          <h2
            id="shortcuts-title"
            className="font-display text-lg font-semibold text-neutral-950 dark:text-white"
          >
            Keyboard Shortcuts
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcuts"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 divide-y divide-black/[0.06] dark:divide-white/[0.08]">
          {SHORTCUTS.map((item) => (
            <div
              key={item.key}
              className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
            >
              <span className="text-xs text-neutral-700 dark:text-neutral-300">
                {item.description}
              </span>
              <kbd className="px-2.5 py-1 text-xs font-mono text-neutral-950 dark:text-white bg-black/[0.06] dark:bg-white/[0.1] border border-black/[0.08] dark:border-white/[0.14] rounded-lg shrink-0">
                {item.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
