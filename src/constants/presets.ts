import type {
  AnimationMode,
  AsciiConfig,
  CharsetPresetKey,
  ColorPreset,
  SampleArtwork,
} from '../types/ascii';

export const DEFAULT_CONFIG: AsciiConfig = {
  columns: 108,
  fontSize: 11,
  lineHeight: 1.06,
  letterSpacing: 0,
  fontWeight: 500,
  charsetPreset: 'standard',
  customCharset: ' .:-=+*#%@',
  brightness: 4,
  contrast: 18,
  invert: false,
  dithering: true,
  colorMode: 'monochrome',
  fgColor: '#F59E0B',
  bgColor: '#090C11',
  shadowColor: '#1E293B',
  midColor: '#EA580C',
  highlightColor: '#FEF3C7',
  glowEffect: false,
  scanlines: false,
  animationMode: 'wave',
  animationSpeed: 1.0,
  animationIntensity: 0.65,
  mouseRipple: true,
};

export const CHARSET_PRESETS: Record<
  Exclude<CharsetPresetKey, 'custom'>,
  { label: string; ramp: string }
> = {
  standard: {
    label: 'Standard (10)',
    ramp: ' .:-=+*#%@',
  },
  detailed: {
    label: 'Detailed (68)',
    ramp: " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
  },
  blocks: {
    label: 'Shade Blocks',
    ramp: ' ░▒▓█',
  },
  binary: {
    label: 'Binary Stream',
    ramp: ' .01',
  },
  katakana: {
    label: 'Katakana Glyphs',
    ramp: ' ･ｰｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ',
  },
  minimal: {
    label: 'Minimal Dots',
    ramp: ' ·•●',
  },
};

export const ANIMATION_MODES: Array<{
  id: AnimationMode;
  label: string;
  description: string;
}> = [
  {
    id: 'wave',
    label: 'Wave Ripple',
    description: 'Smooth sine-wave displacement and tonal shimmer',
  },
  {
    id: 'rain',
    label: 'Digital Rain',
    description: 'Vertical cascading columns revealing image brightness',
  },
  {
    id: 'typewriter',
    label: 'Typewriter Scan',
    description: 'Row-by-row glyph plotting with a glowing scan head',
  },
  {
    id: 'glitch',
    label: 'CRT Glitch',
    description: 'Horizontal slice tears and edge character corruption',
  },
  {
    id: 'pulse',
    label: 'Radial Pulse',
    description: 'Harmonic density breathing radiating from center',
  },
  {
    id: 'drift',
    label: 'Glyph Drift',
    description: 'Organic character shimmer in midtones and highlights',
  },
  {
    id: 'rainbow',
    label: 'Prismatic Flow',
    description: 'Phase-shifted spectral sweep mapped to luminance',
  },
  {
    id: 'static',
    label: 'Static Frame',
    description: 'Crisp still render without temporal motion',
  },
];

export const COLOR_PRESETS: ColorPreset[] = [
  {
    id: 'amber-terminal',
    label: 'Amber Phosphor',
    colorMode: 'monochrome',
    fgColor: '#F59E0B',
    bgColor: '#090C11',
    shadowColor: '#451A03',
    midColor: '#D97706',
    highlightColor: '#FDE68A',
  },
  {
    id: 'emerald-crt',
    label: 'Emerald CRT',
    colorMode: 'monochrome',
    fgColor: '#22C55E',
    bgColor: '#060D08',
    shadowColor: '#052E16',
    midColor: '#16A34A',
    highlightColor: '#BBF7D0',
  },
  {
    id: 'original-rgb',
    label: 'Original Photo',
    colorMode: 'original',
    fgColor: '#F8FAFC',
    bgColor: '#090C11',
    shadowColor: '#0F172A',
    midColor: '#64748B',
    highlightColor: '#F8FAFC',
  },
  {
    id: 'paper-ink',
    label: 'Paper Ink',
    colorMode: 'monochrome',
    fgColor: '#111827',
    bgColor: '#F8FAFC',
    shadowColor: '#94A3B8',
    midColor: '#475569',
    highlightColor: '#0F172A',
  },
  {
    id: 'cobalt-duo',
    label: 'Cobalt Blueprint',
    colorMode: 'duotone',
    fgColor: '#E0F2FE',
    bgColor: '#070B14',
    shadowColor: '#1E3A8A',
    midColor: '#3B82F6',
    highlightColor: '#E0F2FE',
  },
  {
    id: 'thermal',
    label: 'Thermal Spectrum',
    colorMode: 'thermal',
    fgColor: '#FEF08A',
    bgColor: '#0A0610',
    shadowColor: '#4C1D95',
    midColor: '#EA580C',
    highlightColor: '#FEF08A',
  },
  {
    id: 'hue-cycle',
    label: 'Hue Cycle',
    colorMode: 'cycle',
    fgColor: '#38BDF8',
    bgColor: '#090C11',
    shadowColor: '#1E293B',
    midColor: '#38BDF8',
    highlightColor: '#F8FAFC',
  },
];

export const SAMPLE_ARTWORKS: SampleArtwork[] = [
  {
    id: 'sculptor',
    title: 'Sculptor in Chiaroscuro',
    subtitle: 'Studio portrait · High tonal range',
    src: '/src/assets/images/sample_portrait_contrast_1797594512072.jpg',
    defaults: {
      columns: 108,
      animationMode: 'wave',
      colorMode: 'monochrome',
      fgColor: '#F59E0B',
      bgColor: '#090C11',
      invert: false,
    },
  },
  {
    id: 'ocean-wave',
    title: 'Cresting Atlantic Wave',
    subtitle: 'Coastal motion · Fine spray detail',
    src: '/src/assets/images/sample_ocean_wave_1797594511293.jpg',
    defaults: {
      columns: 116,
      animationMode: 'pulse',
      colorMode: 'duotone',
      shadowColor: '#0F2942',
      highlightColor: '#E0F2FE',
      bgColor: '#060B13',
      invert: false,
    },
  },
  {
    id: 'spiral-stair',
    title: 'Modernist Spiral Stairwell',
    subtitle: 'Architectural geometry · Deep shadows',
    src: '/src/assets/images/sample_spiral_staircase_1797594511114.jpg',
    defaults: {
      columns: 104,
      animationMode: 'typewriter',
      colorMode: 'monochrome',
      fgColor: '#E2E8F0',
      bgColor: '#0B0E14',
      invert: false,
    },
  },
];
