export type CharsetPresetKey =
  | 'standard'
  | 'detailed'
  | 'blocks'
  | 'binary'
  | 'katakana'
  | 'minimal'
  | 'custom';

export type AnimationMode =
  | 'wave'
  | 'rain'
  | 'typewriter'
  | 'glitch'
  | 'pulse'
  | 'drift'
  | 'rainbow'
  | 'static';

export type ColorMode =
  | 'original'
  | 'monochrome'
  | 'duotone'
  | 'thermal'
  | 'cycle';

export type FontWeightOption = 400 | 500 | 700;

export interface AsciiConfig {
  columns: number;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  fontWeight: FontWeightOption;
  charsetPreset: CharsetPresetKey;
  customCharset: string;
  brightness: number;
  contrast: number;
  invert: boolean;
  dithering: boolean;
  colorMode: ColorMode;
  fgColor: string;
  bgColor: string;
  shadowColor: string;
  midColor: string;
  highlightColor: string;
  glowEffect: boolean;
  scanlines: boolean;
  animationMode: AnimationMode;
  animationSpeed: number;
  animationIntensity: number;
  mouseRipple: boolean;
}

export interface AsciiCell {
  char: string;
  norm: number;
  r: number;
  g: number;
  b: number;
  edge: number;
}

export interface AsciiGrid {
  cols: number;
  rows: number;
  cells: AsciiCell[];
  ramp: string;
}

export interface PointerState {
  active: boolean;
  x: number;
  y: number;
}

export interface SampleArtwork {
  id: string;
  title: string;
  subtitle: string;
  src: string;
  defaults?: Partial<AsciiConfig>;
}

export interface ColorPreset {
  id: string;
  label: string;
  colorMode: ColorMode;
  fgColor: string;
  bgColor: string;
  shadowColor: string;
  midColor: string;
  highlightColor: string;
}
