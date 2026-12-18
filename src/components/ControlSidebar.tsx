import React, { useRef, useState } from 'react';
import {
  ImagePlus,
  Palette,
  RotateCcw,
  Sparkles,
  Type,
  Upload,
} from 'lucide-react';
import {
  ANIMATION_MODES,
  CHARSET_PRESETS,
  COLOR_PRESETS,
  SAMPLE_ARTWORKS,
} from '../constants/presets';
import type {
  AsciiConfig,
  CharsetPresetKey,
  ColorMode,
  FontWeightOption,
  SampleArtwork,
} from '../types/ascii';

export type SidebarTab = 'source' | 'typography' | 'color' | 'motion';

interface ControlSidebarProps {
  config: AsciiConfig;
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  onUpdateConfig: (patch: Partial<AsciiConfig>) => void;
  onResetConfig: () => void;
  onUploadFile: (file: File) => void;
  onSelectSample: (sample: SampleArtwork) => void;
  activeSampleId: string | null;
  sourceLabel: string;
}

const TABS: Array<{ id: SidebarTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'source', label: 'Source', icon: ImagePlus },
  { id: 'typography', label: 'Font', icon: Type },
  { id: 'color', label: 'Color', icon: Palette },
  { id: 'motion', label: 'Motion', icon: Sparkles },
];

export function ControlSidebar({
  config,
  activeTab,
  onTabChange,
  onUpdateConfig,
  onResetConfig,
  onUploadFile,
  onSelectSample,
  activeSampleId,
  sourceLabel,
}: ControlSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onUploadFile(file);
    }
  };

  return (
    <aside className="w-full lg:w-[348px] shrink-0 border-b lg:border-b-0 lg:border-r border-[#242B38] bg-[#11151E] flex flex-col">
      {/* Segmented Control Tab Bar */}
      <div className="p-3 border-b border-[#242B38]">
        <div
          role="tablist"
          aria-label="Studio control panels"
          className="grid grid-cols-4 gap-1 p-1 bg-[#0B0E14] rounded-lg border border-[#242B38]"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center justify-center gap-1.5 px-2 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  active
                    ? 'bg-[#1D2432] text-amber-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Inspector Controls */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {activeTab === 'source' && (
          <>
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-100">Image Input</h2>
                <span className="text-xs text-slate-400 truncate max-w-[160px]">
                  {sourceLabel}
                </span>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`border border-dashed rounded-lg p-5 text-center transition-colors duration-150 ${
                  isDragging
                    ? 'border-amber-400 bg-amber-500/10'
                    : 'border-[#2D3646] bg-[#0B0E14]/60 hover:border-slate-500'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  aria-label="Upload image file"
                />
                <Upload className="w-5 h-5 text-amber-400 mx-auto mb-2" aria-hidden="true" />
                <p className="text-xs font-medium text-slate-200 mb-1">
                  Drop an image or browse files
                </p>
                <p className="text-xs text-slate-400 mb-3">
                  PNG, JPG, WebP, SVG · or paste with Ctrl+V
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 text-xs font-medium bg-[#1D2432] hover:bg-[#273042] text-slate-100 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  Choose Image
                </button>
              </div>
            </section>

            <div className="border-t border-[#242B38] pt-5 space-y-4">
              <h2 className="text-sm font-semibold text-slate-100">Tone & Sampling</h2>

              <SliderField
                label="Brightness"
                value={config.brightness}
                min={-80}
                max={80}
                step={1}
                displayValue={`${config.brightness > 0 ? '+' : ''}${config.brightness}`}
                onChange={(brightness) => onUpdateConfig({ brightness })}
              />

              <SliderField
                label="Contrast"
                value={config.contrast}
                min={-80}
                max={80}
                step={1}
                displayValue={`${config.contrast > 0 ? '+' : ''}${config.contrast}`}
                onChange={(contrast) => onUpdateConfig({ contrast })}
              />

              <div className="space-y-2.5 pt-1">
                <ToggleRow
                  label="Invert Polarity"
                  description="Swap dark and bright glyph density"
                  checked={config.invert}
                  onChange={(invert) => onUpdateConfig({ invert })}
                />
                <ToggleRow
                  label="Ordered Dithering"
                  description="Smooth photographic gradients with Bayer matrix"
                  checked={config.dithering}
                  onChange={(dithering) => onUpdateConfig({ dithering })}
                />
              </div>
            </div>

            <div className="border-t border-[#242B38] pt-5 space-y-3">
              <h2 className="text-sm font-semibold text-slate-100">Quick Samples</h2>
              <div className="space-y-2">
                {SAMPLE_ARTWORKS.map((sample) => {
                  const selected = activeSampleId === sample.id;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => onSelectSample(sample)}
                      className={`w-full flex items-center gap-3 p-2 rounded-lg border text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                        selected
                          ? 'border-amber-500/70 bg-amber-500/10'
                          : 'border-[#242B38] bg-[#0B0E14]/50 hover:border-slate-600'
                      }`}
                    >
                      <img
                        src={sample.src}
                        alt={sample.title}
                        referrerPolicy="no-referrer"
                        className="w-12 h-9 object-cover rounded shrink-0 bg-[#1D2432]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-100 truncate">
                          {sample.title}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {sample.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {activeTab === 'typography' && (
          <>
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-100">Font Sizing</h2>
                <span className="font-mono text-xs tabular-nums text-amber-400">
                  {config.fontSize}px
                </span>
              </div>

              <SliderField
                label="Glyph Size"
                value={config.fontSize}
                min={6}
                max={28}
                step={1}
                displayValue={`${config.fontSize} px`}
                onChange={(fontSize) => onUpdateConfig({ fontSize })}
              />

              <div className="grid grid-cols-4 gap-1.5">
                {[8, 11, 16, 22].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => onUpdateConfig({ fontSize: size })}
                    className={`py-1.5 text-xs font-mono tabular-nums rounded-md border transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                      config.fontSize === size
                        ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                        : 'border-[#242B38] bg-[#0B0E14] text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {size}px
                  </button>
                ))}
              </div>

              <SliderField
                label="Grid Width"
                value={config.columns}
                min={40}
                max={180}
                step={2}
                displayValue={`${config.columns} cols`}
                onChange={(columns) => onUpdateConfig({ columns })}
              />

              <SliderField
                label="Line Height"
                value={config.lineHeight}
                min={0.85}
                max={1.45}
                step={0.01}
                displayValue={config.lineHeight.toFixed(2)}
                onChange={(lineHeight) => onUpdateConfig({ lineHeight })}
              />

              <SliderField
                label="Letter Spacing"
                value={config.letterSpacing}
                min={-1}
                max={4}
                step={0.5}
                displayValue={`${config.letterSpacing > 0 ? '+' : ''}${config.letterSpacing} px`}
                onChange={(letterSpacing) => onUpdateConfig({ letterSpacing })}
              />

              <div className="space-y-2 pt-1">
                <span className="block text-xs font-medium text-slate-300">
                  Font Weight
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B0E14] rounded-lg border border-[#242B38]">
                  {(
                    [
                      { weight: 400, label: 'Regular' },
                      { weight: 500, label: 'Medium' },
                      { weight: 700, label: 'Bold' },
                    ] as Array<{ weight: FontWeightOption; label: string }>
                  ).map((item) => (
                    <button
                      key={item.weight}
                      type="button"
                      onClick={() => onUpdateConfig({ fontWeight: item.weight })}
                      className={`py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                        config.fontWeight === item.weight
                          ? 'bg-[#1D2432] text-amber-400'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <div className="border-t border-[#242B38] pt-5 space-y-3">
              <h2 className="text-sm font-semibold text-slate-100">Character Ramp</h2>
              <div className="grid grid-cols-2 gap-2">
                {(
                  Object.keys(CHARSET_PRESETS) as Array<
                    Exclude<CharsetPresetKey, 'custom'>
                  >
                ).map((key) => {
                  const preset = CHARSET_PRESETS[key];
                  const active = config.charsetPreset === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onUpdateConfig({ charsetPreset: key })}
                      className={`p-2.5 rounded-lg border text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                        active
                          ? 'border-amber-500 bg-amber-500/10'
                          : 'border-[#242B38] bg-[#0B0E14]/60 hover:border-slate-600'
                      }`}
                    >
                      <span className="block text-xs font-medium text-slate-100 truncate">
                        {preset.label}
                      </span>
                      <span className="block font-mono text-[11px] text-slate-400 truncate mt-0.5">
                        {preset.ramp}
                      </span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => onUpdateConfig({ charsetPreset: 'custom' })}
                  className={`col-span-2 p-2.5 rounded-lg border text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                    config.charsetPreset === 'custom'
                      ? 'border-amber-500 bg-amber-500/10'
                      : 'border-[#242B38] bg-[#0B0E14]/60 hover:border-slate-600'
                  }`}
                >
                  <span className="block text-xs font-medium text-slate-100">
                    Custom Sequence
                  </span>
                  <span className="block text-[11px] text-slate-400 mt-0.5">
                    Define your own dark-to-light characters
                  </span>
                </button>
              </div>

              {config.charsetPreset === 'custom' && (
                <div className="space-y-1.5 pt-1">
                  <label
                    htmlFor="custom-ramp-input"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Custom Characters (lightest to densest)
                  </label>
                  <input
                    id="custom-ramp-input"
                    type="text"
                    value={config.customCharset}
                    onChange={(e) => onUpdateConfig({ customCharset: e.target.value })}
                    placeholder=" .:-=+*#%@"
                    className="w-full px-3 py-2 text-xs font-mono bg-[#0B0E14] border border-[#242B38] rounded-md text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'color' && (
          <>
            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-100">Color Themes</h2>
              <div className="grid grid-cols-1 gap-2">
                {COLOR_PRESETS.map((preset) => {
                  const isMatch =
                    config.colorMode === preset.colorMode &&
                    config.bgColor.toLowerCase() === preset.bgColor.toLowerCase() &&
                    (preset.colorMode !== 'monochrome' ||
                      config.fgColor.toLowerCase() === preset.fgColor.toLowerCase());
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        onUpdateConfig({
                          colorMode: preset.colorMode,
                          fgColor: preset.fgColor,
                          bgColor: preset.bgColor,
                          shadowColor: preset.shadowColor,
                          midColor: preset.midColor,
                          highlightColor: preset.highlightColor,
                        })
                      }
                      className={`flex items-center justify-between px-3 py-2.5 rounded-lg border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                        isMatch
                          ? 'border-amber-500 bg-amber-500/10'
                          : 'border-[#242B38] bg-[#0B0E14]/60 hover:border-slate-600'
                      }`}
                    >
                      <span className="text-xs font-medium text-slate-100">
                        {preset.label}
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0">
                        <span
                          className="w-4 h-4 rounded border border-white/15"
                          style={{ backgroundColor: preset.bgColor }}
                          title="Background color"
                        />
                        <span
                          className="w-4 h-4 rounded border border-white/15"
                          style={{
                            background:
                              preset.colorMode === 'duotone'
                                ? `linear-gradient(135deg, ${preset.shadowColor}, ${preset.highlightColor})`
                                : preset.colorMode === 'thermal'
                                  ? `linear-gradient(135deg, ${preset.shadowColor}, ${preset.midColor}, ${preset.highlightColor})`
                                  : preset.colorMode === 'cycle'
                                    ? 'linear-gradient(135deg, #38bdf8, #f472b6, #facc15)'
                                    : preset.fgColor,
                          }}
                          title="Foreground palette"
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="border-t border-[#242B38] pt-5 space-y-4">
              <h2 className="text-sm font-semibold text-slate-100">Color Mode</h2>
              <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B0E14] rounded-lg border border-[#242B38]">
                {(
                  [
                    { id: 'monochrome', label: 'Mono' },
                    { id: 'original', label: 'Photo' },
                    { id: 'duotone', label: 'Duotone' },
                    { id: 'thermal', label: 'Thermal' },
                    { id: 'cycle', label: 'Cycle' },
                  ] as Array<{ id: ColorMode; label: string }>
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onUpdateConfig({ colorMode: mode.id })}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                      config.colorMode === mode.id
                        ? 'bg-[#1D2432] text-amber-400'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              <div className="space-y-3 pt-1">
                <ColorPickerRow
                  label="Canvas Background"
                  value={config.bgColor}
                  onChange={(bgColor) => onUpdateConfig({ bgColor })}
                />

                {config.colorMode === 'monochrome' && (
                  <ColorPickerRow
                    label="Glyph Ink Color"
                    value={config.fgColor}
                    onChange={(fgColor) => onUpdateConfig({ fgColor })}
                  />
                )}

                {(config.colorMode === 'duotone' || config.colorMode === 'thermal') && (
                  <>
                    <ColorPickerRow
                      label="Shadow Stop"
                      value={config.shadowColor}
                      onChange={(shadowColor) => onUpdateConfig({ shadowColor })}
                    />
                    {config.colorMode === 'thermal' && (
                      <ColorPickerRow
                        label="Midtone Stop"
                        value={config.midColor}
                        onChange={(midColor) => onUpdateConfig({ midColor })}
                      />
                    )}
                    <ColorPickerRow
                      label="Highlight Stop"
                      value={config.highlightColor}
                      onChange={(highlightColor) => onUpdateConfig({ highlightColor })}
                    />
                  </>
                )}
              </div>
            </div>

            <div className="border-t border-[#242B38] pt-5 space-y-2.5">
              <h2 className="text-sm font-semibold text-slate-100">Display Finish</h2>
              <ToggleRow
                label="Phosphor Glow"
                description="Soft luminous bloom behind bright glyphs"
                checked={config.glowEffect}
                onChange={(glowEffect) => onUpdateConfig({ glowEffect })}
              />
              <ToggleRow
                label="CRT Scanlines"
                description="Subtle horizontal raster lines across canvas"
                checked={config.scanlines}
                onChange={(scanlines) => onUpdateConfig({ scanlines })}
              />
            </div>
          </>
        )}

        {activeTab === 'motion' && (
          <>
            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-100">Animation Effect</h2>
              <div className="space-y-2">
                {ANIMATION_MODES.map((mode) => {
                  const active = config.animationMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => onUpdateConfig({ animationMode: mode.id })}
                      className={`w-full p-3 rounded-lg border text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                        active
                          ? 'border-amber-500 bg-amber-500/10'
                          : 'border-[#242B38] bg-[#0B0E14]/60 hover:border-slate-600'
                      }`}
                    >
                      <span className="block text-xs font-semibold text-slate-100">
                        {mode.label}
                      </span>
                      <span className="block text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                        {mode.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="border-t border-[#242B38] pt-5 space-y-4">
              <h2 className="text-sm font-semibold text-slate-100">Motion Dynamics</h2>

              <SliderField
                label="Playback Speed"
                value={config.animationSpeed}
                min={0.2}
                max={3.0}
                step={0.1}
                displayValue={`${config.animationSpeed.toFixed(1)}x`}
                onChange={(animationSpeed) => onUpdateConfig({ animationSpeed })}
              />

              <SliderField
                label="Effect Intensity"
                value={config.animationIntensity}
                min={0.1}
                max={1.0}
                step={0.05}
                displayValue={`${Math.round(config.animationIntensity * 100)}%`}
                onChange={(animationIntensity) => onUpdateConfig({ animationIntensity })}
              />

              <ToggleRow
                label="Interactive Pointer Ripple"
                description="Hovering the canvas disturbs nearby glyphs"
                checked={config.mouseRipple}
                onChange={(mouseRipple) => onUpdateConfig({ mouseRipple })}
              />
            </div>
          </>
        )}
      </div>

      {/* Bottom Reset Footer */}
      <div className="p-4 border-t border-[#242B38] bg-[#0E121A]">
        <button
          type="button"
          onClick={onResetConfig}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-slate-300 hover:text-slate-100 bg-[#181E2B] hover:bg-[#202838] border border-[#242B38] rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Parameters</span>
        </button>
      </div>
    </aside>
  );
}

interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  onChange: (val: number) => void;
}

function SliderField({
  label,
  value,
  min,
  max,
  step,
  displayValue,
  onChange,
}: SliderFieldProps) {
  return (
    <label className="block space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-300">{label}</span>
        <span className="font-mono text-xs tabular-nums text-slate-200">
          {displayValue}
        </span>
      </div>
      <input
        type="range"
        className="studio-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </label>
  );
}

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function ToggleRow({ label, description, checked, onChange }: ToggleRowProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-full flex items-center justify-between gap-3 py-1.5 text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
    >
      <div className="min-w-0">
        <span className="block text-xs font-medium text-slate-200 group-hover:text-white">
          {label}
        </span>
        <span className="block text-[11px] text-slate-400">{description}</span>
      </div>
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-150 ${
          checked ? 'bg-amber-500' : 'bg-[#242B38]'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 rounded-full bg-[#0B0E14] transition-transform duration-150 ${
            checked ? 'translate-x-4.5' : 'translate-x-1'
          }`}
        />
      </span>
    </button>
  );
}

interface ColorPickerRowProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
}

function ColorPickerRow({ label, value, onChange }: ColorPickerRowProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-medium text-slate-300">{label}</span>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value.toUpperCase()}
          onChange={(e) => {
            const v = e.target.value;
            if (/^#[0-9A-Fa-f]{0,6}$/.test(v)) {
              onChange(v);
            }
          }}
          aria-label={`${label} hex code`}
          className="w-20 px-2 py-1 text-xs font-mono tabular-nums bg-[#0B0E14] border border-[#242B38] rounded text-slate-200 focus:outline-none focus:border-amber-500"
        />
        <input
          type="color"
          value={/^#[0-9A-Fa-f]{6}$/.test(value) ? value : '#F59E0B'}
          onChange={(e) => onChange(e.target.value)}
          aria-label={`${label} color picker`}
          className="w-8 h-7 rounded cursor-pointer border border-[#242B38] bg-transparent p-0"
        />
      </div>
    </div>
  );
}
