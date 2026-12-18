import type {
  AnimationMode,
  AsciiConfig,
  CharsetPresetKey,
  ColorPreset,
} from '../types/ascii';

export const DEFAULT_CONFIG: AsciiConfig = {
  columns: 96,
  fontSize: 10,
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
  fgColor: '#FFFFFF',
  bgColor: '#000000',
  shadowColor: '#3B82F6',
  midColor: '#EC4899',
  highlightColor: '#FDE047',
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
    label: 'Classic',
    ramp: ' .:-=+*#%@',
  },
  detailed: {
    label: 'Fine Detail',
    ramp: " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
  },
  blocks: {
    label: 'Blocks',
    ramp: ' ░▒▓█',
  },
  binary: {
    label: 'Binary',
    ramp: ' .01',
  },
  katakana: {
    label: 'Katakana',
    ramp: ' ･ｰｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ',
  },
  minimal: {
    label: 'Dots',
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
    label: 'Wave',
    description: 'Smooth travelling ripple',
  },
  {
    id: 'rain',
    label: 'Rain',
    description: 'Falling digital streams',
  },
  {
    id: 'typewriter',
    label: 'Typewriter',
    description: 'Line-by-line reveal scan',
  },
  {
    id: 'glitch',
    label: 'Glitch',
    description: 'Crisp scan slice shifts',
  },
  {
    id: 'pulse',
    label: 'Pulse',
    description: 'Radial breathing wave',
  },
  {
    id: 'drift',
    label: 'Shimmer',
    description: 'Soft organic glyph float',
  },
  {
    id: 'rainbow',
    label: 'Prism',
    description: 'Flowing gradient spectrum',
  },
  {
    id: 'static',
    label: 'Still',
    description: 'Clean static ASCII art',
  },
];

export const COLOR_PRESETS: ColorPreset[] = [
  {
    id: 'noir-white',
    label: 'Noir White',
    colorMode: 'monochrome',
    fgColor: '#FFFFFF',
    bgColor: '#000000',
    shadowColor: '#262626',
    midColor: '#737373',
    highlightColor: '#FFFFFF',
  },
  {
    id: 'paper-black',
    label: 'Paper Ink',
    colorMode: 'monochrome',
    fgColor: '#0A0A0A',
    bgColor: '#FFFFFF',
    shadowColor: '#A3A3A3',
    midColor: '#525252',
    highlightColor: '#0A0A0A',
  },
  {
    id: 'original-rgb',
    label: 'Full Color',
    colorMode: 'original',
    fgColor: '#FFFFFF',
    bgColor: '#050507',
    shadowColor: '#171717',
    midColor: '#737373',
    highlightColor: '#FFFFFF',
  },
  {
    id: 'aurora-duo',
    label: 'Aurora',
    colorMode: 'duotone',
    fgColor: '#A5F3FC',
    bgColor: '#04060D',
    shadowColor: '#6366F1',
    midColor: '#38BDF8',
    highlightColor: '#F0FDFA',
  },
  {
    id: 'sunset-glass',
    label: 'Sunset',
    colorMode: 'thermal',
    fgColor: '#FDE68A',
    bgColor: '#09050D',
    shadowColor: '#7C3AED',
    midColor: '#F43F5E',
    highlightColor: '#FEF08A',
  },
  {
    id: 'mint-crt',
    label: 'Phosphor',
    colorMode: 'monochrome',
    fgColor: '#34D399',
    bgColor: '#040B07',
    shadowColor: '#064E3B',
    midColor: '#10B981',
    highlightColor: '#A7F3D0',
  },
  {
    id: 'prism-cycle',
    label: 'Prism Cycle',
    colorMode: 'cycle',
    fgColor: '#38BDF8',
    bgColor: '#050507',
    shadowColor: '#1E293B',
    midColor: '#38BDF8',
    highlightColor: '#FFFFFF',
  },
];
