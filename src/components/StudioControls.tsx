import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  ImagePlus,
  Moon,
  Palette,
  RotateCcw,
  Sparkles,
  Sun,
  Type,
  Upload,
} from 'lucide-react';
import {
  ANIMATION_MODES,
  CHARSET_PRESETS,
  COLOR_PRESETS,
} from '../constants/presets';
import type {
  AsciiConfig,
  CharsetPresetKey,
  ColorMode,
  FontWeightOption,
} from '../types/ascii';

export type ControlTab = 'photo' | 'motion' | 'size' | 'color';

interface StudioControlsProps {
  config: AsciiConfig;
  activeTab: ControlTab;
  onTabChange: (tab: ControlTab) => void;
  onUpdateConfig: (patch: Partial<AsciiConfig>) => void;
  onResetConfig: () => void;
  onUploadFile: (file: File) => void;
  sourceLabel: string | null;
  uiTheme: 'dark' | 'light';
  onToggleUiTheme: (theme: 'dark' | 'light') => void;
}

const TABS: Array<{
  id: ControlTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'photo', label: 'Photo', icon: ImagePlus },
  { id: 'motion', label: 'Motion', icon: Sparkles },
  { id: 'size', label: 'Size', icon: Type },
  { id: 'color', label: 'Color', icon: Palette },
];

export function StudioControls({
  config,
  activeTab,
  onTabChange,
  onUpdateConfig,
  onResetConfig,
  onUploadFile,
  sourceLabel,
  uiTheme,
  onToggleUiTheme,
}: StudioControlsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showAdvancedSize, setShowAdvancedSize] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadFile(file);
    e.target.value = '';
  };

  return (
    <div className="flex flex-col h-full">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload image file"
      />

      {/* Desktop Segmented Control */}
      <div className="hidden lg:block px-4 pt-4 pb-2">
        <div
          role="tablist"
          aria-label="Control categories"
          className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-black/[0.05] dark:bg-white/[0.07] border border-black/[0.06] dark:border-white/[0.08]"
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
                className={`min-h-[40px] flex items-center justify-center gap-1.5 px-2 text-xs font-medium rounded-xl transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  active
                    ? 'bg-white text-neutral-950 shadow-sm dark:bg-white dark:text-neutral-950'
                    : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Control Surface */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-5">
        {activeTab === 'photo' && (
          <>
            {/* Primary Upload Button */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[48px] flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-100 active:scale-[0.98] text-sm font-semibold transition-all duration-150 cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Upload Your Photo</span>
              </button>
              <p className="text-center text-xs text-neutral-500 dark:text-neutral-400 truncate px-2">
                {sourceLabel ? `Active: ${sourceLabel}` : 'PNG, JPG, WebP, SVG · or paste'}
              </p>
            </div>

            {/* Simple Tone Sliders in iOS Grouped Container */}
            <div className="rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.09] p-4 space-y-4">
              <IosSlider
                label="Brightness"
                value={config.brightness}
                min={-80}
                max={80}
                step={1}
                displayValue={`${config.brightness > 0 ? '+' : ''}${config.brightness}`}
                onChange={(brightness) => onUpdateConfig({ brightness })}
              />
              <IosSlider
                label="Contrast"
                value={config.contrast}
                min={-80}
                max={80}
                step={1}
                displayValue={`${config.contrast > 0 ? '+' : ''}${config.contrast}`}
                onChange={(contrast) => onUpdateConfig({ contrast })}
              />
              <div className="pt-1 border-t border-black/[0.06] dark:border-white/[0.08]">
                <IosSwitchRow
                  label="Invert Light & Dark"
                  checked={config.invert}
                  onChange={(invert) => onUpdateConfig({ invert })}
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'motion' && (
          <>
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 px-1">
                Animation Effect
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {ANIMATION_MODES.map((mode) => {
                  const active = config.animationMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => onUpdateConfig({ animationMode: mode.id })}
                      className={`min-h-[56px] p-3 rounded-2xl border text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                        active
                          ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white shadow-sm'
                          : 'bg-black/[0.03] dark:bg-white/[0.05] border-black/[0.06] dark:border-white/[0.1] text-neutral-900 dark:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.09]'
                      }`}
                    >
                      <span className="block text-xs font-semibold">
                        {mode.label}
                      </span>
                      <span
                        className={`block text-[11px] mt-0.5 truncate ${
                          active
                            ? 'text-neutral-300 dark:text-neutral-600'
                            : 'text-neutral-500 dark:text-neutral-400'
                        }`}
                      >
                        {mode.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.09] p-4 space-y-4">
              <IosSlider
                label="Speed"
                value={config.animationSpeed}
                min={0.2}
                max={3.0}
                step={0.1}
                displayValue={`${config.animationSpeed.toFixed(1)}×`}
                onChange={(animationSpeed) => onUpdateConfig({ animationSpeed })}
              />
              <IosSlider
                label="Strength"
                value={config.animationIntensity}
                min={0.1}
                max={1.0}
                step={0.05}
                displayValue={`${Math.round(config.animationIntensity * 100)}%`}
                onChange={(animationIntensity) =>
                  onUpdateConfig({ animationIntensity })
                }
              />
              <div className="pt-1 border-t border-black/[0.06] dark:border-white/[0.08]">
                <IosSwitchRow
                  label="Touch & Hover Ripple"
                  checked={config.mouseRipple}
                  onChange={(mouseRipple) => onUpdateConfig({ mouseRipple })}
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'size' && (
          <>
            {/* Font Size Card */}
            <div className="rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.09] p-4 space-y-4">
              <IosSlider
                label="Font Size"
                value={config.fontSize}
                min={6}
                max={28}
                step={1}
                displayValue={`${config.fontSize}px`}
                onChange={(fontSize) => onUpdateConfig({ fontSize })}
              />

              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: 'Small', size: 8 },
                  { label: 'Medium', size: 11 },
                  { label: 'Large', size: 16 },
                  { label: 'XL', size: 22 },
                ].map((preset) => {
                  const active = config.fontSize === preset.size;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => onUpdateConfig({ fontSize: preset.size })}
                      className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-medium transition-all duration-150 whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 shadow-sm'
                          : 'bg-black/[0.05] dark:bg-white/[0.08] text-neutral-700 dark:text-neutral-200 hover:bg-black/[0.09] dark:hover:bg-white/[0.14]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <IosSlider
                label="Detail Resolution"
                value={config.columns}
                min={40}
                max={160}
                step={2}
                displayValue={`${config.columns} cols`}
                onChange={(columns) => onUpdateConfig({ columns })}
              />
            </div>

            {/* Character Style Selector */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 px-1">
                Character Style
              </h3>
              <div className="grid grid-cols-3 gap-2">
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
                      className={`min-h-[48px] p-2.5 rounded-2xl border text-left transition-all duration-150 cursor-pointer ${
                        active
                          ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white'
                          : 'bg-black/[0.03] dark:bg-white/[0.05] border-black/[0.06] dark:border-white/[0.1] text-neutral-900 dark:text-white'
                      }`}
                    >
                      <span className="block text-xs font-semibold truncate">
                        {preset.label}
                      </span>
                      <span
                        className={`block font-mono text-[10px] truncate mt-0.5 ${
                          active
                            ? 'text-neutral-300 dark:text-neutral-600'
                            : 'text-neutral-500 dark:text-neutral-400'
                        }`}
                      >
                        {preset.ramp.trim().slice(0, 6)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Fine Tuning Disclosure */}
            <div className="rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.09] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowAdvancedSize((v) => !v)}
                aria-expanded={showAdvancedSize}
                className="w-full min-h-[44px] px-4 py-3 flex items-center justify-between text-xs font-semibold text-neutral-800 dark:text-neutral-200 cursor-pointer"
              >
                <span>Fine Tuning</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    showAdvancedSize ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showAdvancedSize && (
                <div className="px-4 pb-4 pt-1 space-y-4 border-t border-black/[0.06] dark:border-white/[0.08]">
                  <IosSlider
                    label="Line Height"
                    value={config.lineHeight}
                    min={0.85}
                    max={1.45}
                    step={0.01}
                    displayValue={config.lineHeight.toFixed(2)}
                    onChange={(lineHeight) => onUpdateConfig({ lineHeight })}
                  />
                  <IosSlider
                    label="Letter Spacing"
                    value={config.letterSpacing}
                    min={-1}
                    max={4}
                    step={0.5}
                    displayValue={`${config.letterSpacing}px`}
                    onChange={(letterSpacing) => onUpdateConfig({ letterSpacing })}
                  />

                  <div className="space-y-1.5">
                    <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-300">
                      Font Weight
                    </span>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/[0.05] dark:bg-white/[0.07]">
                      {(
                        [
                          { weight: 400, label: 'Light' },
                          { weight: 500, label: 'Medium' },
                          { weight: 700, label: 'Bold' },
                        ] as Array<{ weight: FontWeightOption; label: string }>
                      ).map((w) => (
                        <button
                          key={w.weight}
                          type="button"
                          onClick={() => onUpdateConfig({ fontWeight: w.weight })}
                          className={`min-h-[36px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                            config.fontWeight === w.weight
                              ? 'bg-white text-neutral-950 shadow-sm'
                              : 'text-neutral-600 dark:text-neutral-300'
                          }`}
                        >
                          {w.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <IosSwitchRow
                    label="Smooth Dithering"
                    checked={config.dithering}
                    onChange={(dithering) => onUpdateConfig({ dithering })}
                  />

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="custom-glyph-input"
                        className="text-xs font-medium text-neutral-600 dark:text-neutral-300"
                      >
                        Custom Characters
                      </label>
                      {config.charsetPreset === 'custom' && (
                        <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                          Active
                        </span>
                      )}
                    </div>
                    <input
                      id="custom-glyph-input"
                      type="text"
                      value={config.customCharset}
                      onFocus={() => onUpdateConfig({ charsetPreset: 'custom' })}
                      onChange={(e) =>
                        onUpdateConfig({
                          charsetPreset: 'custom',
                          customCharset: e.target.value,
                        })
                      }
                      placeholder=" .:-=+*#%@"
                      className="w-full min-h-[40px] px-3 py-2 text-xs font-mono rounded-xl bg-white/80 dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.12] text-neutral-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
                    />
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'color' && (
          <>
            {/* App Appearance B&W Toggle */}
            <div className="rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.09] p-2 flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-neutral-700 dark:text-neutral-200 pl-2">
                App Theme
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-black/[0.05] dark:bg-white/[0.08]">
                <button
                  type="button"
                  onClick={() => onToggleUiTheme('dark')}
                  className={`min-h-[36px] px-3 flex items-center gap-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    uiTheme === 'dark'
                      ? 'bg-neutral-950 text-white shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-300'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Black</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleUiTheme('light')}
                  className={`min-h-[36px] px-3 flex items-center gap-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    uiTheme === 'light'
                      ? 'bg-white text-neutral-950 shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-300'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>White</span>
                </button>
              </div>
            </div>

            {/* 1-Tap Color Presets */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 px-1">
                Palette Presets
              </h3>
              <div className="grid grid-cols-4 gap-2">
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
                      className={`min-h-[68px] p-2 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all duration-150 cursor-pointer ${
                        isMatch
                          ? 'border-neutral-950 dark:border-white bg-black/[0.06] dark:bg-white/[0.12]'
                          : 'border-black/[0.06] dark:border-white/[0.09] bg-black/[0.02] dark:bg-white/[0.04] hover:bg-black/[0.05] dark:hover:bg-white/[0.08]'
                      }`}
                    >
                      <span
                        className="w-7 h-7 rounded-full border border-black/15 dark:border-white/25 shadow-sm"
                        style={{
                          background:
                            preset.colorMode === 'duotone'
                              ? `linear-gradient(135deg, ${preset.shadowColor}, ${preset.highlightColor})`
                              : preset.colorMode === 'thermal'
                                ? `linear-gradient(135deg, ${preset.shadowColor}, ${preset.midColor}, ${preset.highlightColor})`
                                : preset.colorMode === 'cycle'
                                  ? 'conic-gradient(#38bdf8, #f472b6, #facc15, #34d399, #38bdf8)'
                                  : preset.colorMode === 'original'
                                    ? 'linear-gradient(135deg, #3b82f6, #ec4899, #f59e0b)'
                                    : `linear-gradient(135deg, ${preset.bgColor} 45%, ${preset.fgColor} 45%)`,
                        }}
                      />
                      <span className="text-[11px] font-medium text-neutral-900 dark:text-white truncate w-full text-center">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color Mode + Custom Pickers */}
            <div className="rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.09] p-4 space-y-4">
              <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-black/[0.05] dark:bg-white/[0.08]">
                {(
                  [
                    { id: 'monochrome', label: 'Mono' },
                    { id: 'original', label: 'Photo' },
                    { id: 'duotone', label: 'Duo' },
                    { id: 'thermal', label: 'Heat' },
                    { id: 'cycle', label: 'Prism' },
                  ] as Array<{ id: ColorMode; label: string }>
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onUpdateConfig({ colorMode: mode.id })}
                    className={`min-h-[36px] rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      config.colorMode === mode.id
                        ? 'bg-white text-neutral-950 shadow-sm'
                        : 'text-neutral-600 dark:text-neutral-300'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                <IosColorRow
                  label="Background"
                  value={config.bgColor}
                  onChange={(bgColor) => onUpdateConfig({ bgColor })}
                />

                {config.colorMode === 'monochrome' && (
                  <IosColorRow
                    label="Ink Color"
                    value={config.fgColor}
                    onChange={(fgColor) => onUpdateConfig({ fgColor })}
                  />
                )}

                {(config.colorMode === 'duotone' ||
                  config.colorMode === 'thermal') && (
                  <>
                    <IosColorRow
                      label="Shadow Color"
                      value={config.shadowColor}
                      onChange={(shadowColor) => onUpdateConfig({ shadowColor })}
                    />
                    {config.colorMode === 'thermal' && (
                      <IosColorRow
                        label="Mid Color"
                        value={config.midColor}
                        onChange={(midColor) => onUpdateConfig({ midColor })}
                      />
                    )}
                    <IosColorRow
                      label="Highlight Color"
                      value={config.highlightColor}
                      onChange={(highlightColor) =>
                        onUpdateConfig({ highlightColor })
                      }
                    />
                  </>
                )}
              </div>

              <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2">
                <IosSwitchRow
                  label="Soft Glass Glow"
                  checked={config.glowEffect}
                  onChange={(glowEffect) => onUpdateConfig({ glowEffect })}
                />
                <IosSwitchRow
                  label="Subtle Scanlines"
                  checked={config.scanlines}
                  onChange={(scanlines) => onUpdateConfig({ scanlines })}
                />
              </div>
            </div>
          </>
        )}

        {/* Quiet Reset Action */}
        <div className="pt-1 pb-2">
          <button
            type="button"
            onClick={onResetConfig}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white rounded-2xl bg-black/[0.04] dark:bg-white/[0.05] hover:bg-black/[0.08] dark:hover:bg-white/[0.1] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset All Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export { TABS };

interface IosSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  onChange: (val: number) => void;
}

function IosSlider({
  label,
  value,
  min,
  max,
  step,
  displayValue,
  onChange,
}: IosSliderProps) {
  return (
    <label className="block space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
          {label}
        </span>
        <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
          {displayValue}
        </span>
      </div>
      <div className="min-h-[28px] flex items-center">
        <input
          type="range"
          className="ios-slider"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
        />
      </div>
    </label>
  );
}

interface IosSwitchRowProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function IosSwitchRow({ label, checked, onChange }: IosSwitchRowProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-full min-h-[44px] flex items-center justify-between gap-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-xl"
    >
      <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
        {label}
      </span>
      <span
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 ${
          checked
            ? 'bg-neutral-950 dark:bg-white'
            : 'bg-black/15 dark:bg-white/20'
        }`}
      >
        <span
          className={`inline-block h-5.5 w-5.5 rounded-full shadow-sm transition-transform duration-200 ${
            checked
              ? 'translate-x-5.5 bg-white dark:bg-neutral-950'
              : 'translate-x-1 bg-white dark:bg-neutral-200'
          }`}
        />
      </span>
    </button>
  );
}

interface IosColorRowProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
}

function IosColorRow({ label, value, onChange }: IosColorRowProps) {
  return (
    <div className="min-h-[40px] flex items-center justify-between gap-3">
      <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
        {label}
      </span>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value.toUpperCase()}
          onChange={(e) => {
            const v = e.target.value;
            if (/^#[0-9A-Fa-f]{0,6}$/.test(v)) onChange(v);
          }}
          aria-label={`${label} hex`}
          className="w-20 px-2.5 py-1.5 text-xs font-mono tabular-nums rounded-xl bg-white/80 dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.12] text-neutral-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
        />
        <input
          type="color"
          value={/^#[0-9A-Fa-f]{6}$/.test(value) ? value : '#FFFFFF'}
          onChange={(e) => onChange(e.target.value)}
          aria-label={`${label} picker`}
          className="w-9 h-9 rounded-full cursor-pointer border border-black/15 dark:border-white/20 bg-transparent p-0 overflow-hidden"
        />
      </div>
    </div>
  );
}
