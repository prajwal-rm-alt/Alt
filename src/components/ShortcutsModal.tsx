import { X } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { key: 'Space', description: 'Play or pause the active ASCII animation' },
  { key: 'O', description: 'Toggle side-by-side reference image preview' },
  { key: 'I', description: 'Invert glyph brightness polarity' },
  { key: 'E', description: 'Open Export dialog (WebM, HTML, PNG, Text)' },
  { key: 'Ctrl / Cmd + V', description: 'Paste any image directly from your clipboard' },
];

export function ShortcutsModal({ isOpen, onClose }: ShortcutsModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-xl border border-[#242B38] bg-[#131720] overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-[#242B38] flex items-center justify-between">
          <h2 id="shortcuts-title" className="font-display text-lg font-semibold text-slate-100">
            Keyboard Shortcuts
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcuts dialog"
            className="p-2 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-[#1D2432] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 divide-y divide-[#242B38]">
          {SHORTCUTS.map((item) => (
            <div
              key={item.key}
              className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
            >
              <span className="text-xs text-slate-300">{item.description}</span>
              <kbd className="px-2 py-1 text-xs font-mono text-amber-300 bg-[#0B0E14] border border-[#242B38] rounded shrink-0">
                {item.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
