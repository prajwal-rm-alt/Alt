import { SAMPLE_ARTWORKS } from '../constants/presets';
import type { SampleArtwork } from '../types/ascii';

interface SampleGallerySectionProps {
  activeSampleId: string | null;
  onSelectSample: (sample: SampleArtwork) => void;
}

export function SampleGallerySection({
  activeSampleId,
  onSelectSample,
}: SampleGallerySectionProps) {
  return (
    <section
      id="samples"
      className="border-t border-[#242B38] bg-[#0D1017] px-6 py-12"
    >
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2
              className="font-display text-2xl font-semibold text-slate-100 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Curated Sample Artworks
            </h2>
            <p className="text-sm text-slate-400 max-w-2xl">
              Load any high-contrast study onto the studio stage with calibrated typography, color mode, and motion presets, or drop your own image above.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {SAMPLE_ARTWORKS.map((sample) => {
            const active = activeSampleId === sample.id;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  onSelectSample(sample);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`group flex flex-col rounded-xl border overflow-hidden text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  active
                    ? 'border-amber-500 bg-[#151A25]'
                    : 'border-[#242B38] bg-[#11151E] hover:border-slate-500'
                }`}
              >
                <div className="aspect-[4/3] w-full bg-[#090C11] overflow-hidden">
                  <img
                    src={sample.src}
                    alt={sample.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-4 space-y-1 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">
                      {sample.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">{sample.subtitle}</p>
                  </div>
                  <p className="text-xs font-medium text-amber-400 pt-3">
                    {active ? 'Loaded in Studio' : 'Load into Studio'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
