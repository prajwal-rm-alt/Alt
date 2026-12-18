import { CHARSET_PRESETS } from '../constants/presets';
import type { AsciiCell, AsciiConfig, AsciiGrid, PointerState } from '../types/ascii';

// 4x4 Bayer threshold matrix normalized to [-0.5, 0.5]
const BAYER_4X4 = [
  [-0.46875, 0.03125, -0.34375, 0.15625],
  [0.28125, -0.21875, 0.40625, -0.09375],
  [-0.28125, 0.21875, -0.40625, 0.09375],
  [0.46875, -0.03125, 0.34375, -0.15625],
];

let samplingCanvas: HTMLCanvasElement | null = null;
let samplingCtx: CanvasRenderingContext2D | null = null;

function getSamplingContext(): CanvasRenderingContext2D {
  if (!samplingCanvas) {
    samplingCanvas = document.createElement('canvas');
    samplingCtx = samplingCanvas.getContext('2d', { willReadFrequently: true });
  }
  if (!samplingCtx || !samplingCanvas) {
    throw new Error('Could not initialize 2D sampling context');
  }
  return samplingCtx;
}

export function getActiveRamp(config: AsciiConfig): string {
  if (config.charsetPreset === 'custom') {
    const cleaned = config.customCharset;
    return cleaned.length >= 2 ? cleaned : ' .:-=+*#%@';
  }
  return CHARSET_PRESETS[config.charsetPreset].ramp;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function parseHexColor(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) || 0;
    const g = parseInt(clean[1] + clean[1], 16) || 0;
    const b = parseInt(clean[2] + clean[2], 16) || 0;
    return [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16) || 0;
    const g = parseInt(clean.slice(2, 4), 16) || 0;
    const b = parseInt(clean.slice(4, 6), 16) || 0;
    return [r, g, b];
  }
  return [245, 158, 11];
}

function lerpColor(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): [number, number, number] {
  const k = clamp(t, 0, 1);
  return [
    Math.round(c1[0] + (c2[0] - c1[0]) * k),
    Math.round(c1[1] + (c2[1] - c1[1]) * k),
    Math.round(c1[2] + (c2[2] - c1[2]) * k),
  ];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hue = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (hue < 60) {
    r = c;
    g = x;
  } else if (hue < 120) {
    r = x;
    g = c;
  } else if (hue < 180) {
    g = c;
    b = x;
  } else if (hue < 240) {
    g = x;
    b = c;
  } else if (hue < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
}

export function measureCharCell(config: AsciiConfig): {
  cellWidth: number;
  cellHeight: number;
} {
  const ctx = getSamplingContext();
  ctx.font = `${config.fontWeight} ${config.fontSize}px "JetBrains Mono", monospace`;
  const metrics = ctx.measureText('M');
  const baseWidth = metrics.width || config.fontSize * 0.6;
  const cellWidth = Math.max(3, baseWidth + config.letterSpacing);
  const cellHeight = Math.max(4, config.fontSize * config.lineHeight);
  return { cellWidth, cellHeight };
}

export function imageToAsciiGrid(
  img: HTMLImageElement,
  config: AsciiConfig
): AsciiGrid {
  const ctx = getSamplingContext();
  const ramp = getActiveRamp(config);
  const cols = clamp(Math.round(config.columns), 24, 220);

  const { cellWidth, cellHeight } = measureCharCell(config);
  const cellAspect = cellWidth / cellHeight;
  const imgAspect = img.naturalHeight / Math.max(1, img.naturalWidth);
  const rows = clamp(Math.round(cols * imgAspect * cellAspect), 12, 180);

  if (samplingCanvas) {
    samplingCanvas.width = cols;
    samplingCanvas.height = rows;
  }

  ctx.clearRect(0, 0, cols, rows);
  ctx.drawImage(img, 0, 0, cols, rows);
  const imageData = ctx.getImageData(0, 0, cols, rows).data;

  // Precompute contrast factor
  const contrastScaled = clamp(config.contrast, -95, 95) * 2.55;
  const contrastFactor =
    (259 * (contrastScaled + 255)) / (255 * (259 - contrastScaled));
  const brightnessOffset = clamp(config.brightness, -100, 100) * 1.8;

  const luminances = new Float32Array(cols * rows);
  const rgbs = new Uint8ClampedArray(cols * rows * 3);

  for (let i = 0; i < cols * rows; i++) {
    const idx = i * 4;
    const alpha = imageData[idx + 3] / 255;

    const rRaw = imageData[idx] * alpha;
    const gRaw = imageData[idx + 1] * alpha;
    const bRaw = imageData[idx + 2] * alpha;

    const rAdj = clamp(contrastFactor * (rRaw - 128) + 128 + brightnessOffset, 0, 255);
    const gAdj = clamp(contrastFactor * (gRaw - 128) + 128 + brightnessOffset, 0, 255);
    const bAdj = clamp(contrastFactor * (bRaw - 128) + 128 + brightnessOffset, 0, 255);

    rgbs[i * 3] = rAdj;
    rgbs[i * 3 + 1] = gAdj;
    rgbs[i * 3 + 2] = bAdj;

    let lum = (0.2126 * rAdj + 0.7152 * gAdj + 0.0722 * bAdj) / 255;
    if (config.invert) {
      lum = 1 - lum;
    }
    luminances[i] = clamp(lum, 0, 1);
  }

  const cells: AsciiCell[] = new Array(cols * rows);
  const rampLen = ramp.length;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      const lum = luminances[i];

      // Simple local gradient edge detection for animation reactions
      const lumLeft = luminances[y * cols + Math.max(0, x - 1)];
      const lumRight = luminances[y * cols + Math.min(cols - 1, x + 1)];
      const lumUp = luminances[Math.max(0, y - 1) * cols + x];
      const lumDown = luminances[Math.min(rows - 1, y + 1) * cols + x];
      const edge = clamp(
        (Math.abs(lumRight - lumLeft) + Math.abs(lumDown - lumUp)) * 1.4,
        0,
        1
      );

      let mappedLum = lum;
      if (config.dithering) {
        const bayer = BAYER_4X4[y & 3][x & 3];
        mappedLum = clamp(lum + bayer / Math.max(2, rampLen - 1), 0, 1);
      }

      const charIdx = Math.min(
        rampLen - 1,
        Math.max(0, Math.round(mappedLum * (rampLen - 1)))
      );

      cells[i] = {
        char: ramp[charIdx],
        norm: lum,
        r: rgbs[i * 3],
        g: rgbs[i * 3 + 1],
        b: rgbs[i * 3 + 2],
        edge,
      };
    }
  }

  return { cols, rows, cells, ramp };
}

function hash2D(x: number, y: number, t: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233 + t * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

export function renderAsciiFrame(
  ctx: CanvasRenderingContext2D,
  grid: AsciiGrid,
  config: AsciiConfig,
  timeSec: number,
  pointer: PointerState,
  dpr: number
): { canvasWidth: number; canvasHeight: number } {
  const { cellWidth, cellHeight } = measureCharCell(config);
  const paddingX = Math.max(16, Math.round(config.fontSize * 1.5));
  const paddingY = Math.max(16, Math.round(config.fontSize * 1.5));

  const logicalWidth = Math.ceil(grid.cols * cellWidth + paddingX * 2);
  const logicalHeight = Math.ceil(grid.rows * cellHeight + paddingY * 2);

  const targetPixelW = Math.round(logicalWidth * dpr);
  const targetPixelH = Math.round(logicalHeight * dpr);

  if (ctx.canvas.width !== targetPixelW || ctx.canvas.height !== targetPixelH) {
    ctx.canvas.width = targetPixelW;
    ctx.canvas.height = targetPixelH;
  }

  ctx.save();
  ctx.scale(dpr, dpr);

  // Fill background
  ctx.fillStyle = config.bgColor;
  ctx.fillRect(0, 0, logicalWidth, logicalHeight);

  ctx.font = `${config.fontWeight} ${config.fontSize}px "JetBrains Mono", monospace`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  const fgRgb = parseHexColor(config.fgColor);
  const shadowRgb = parseHexColor(config.shadowColor);
  const midRgb = parseHexColor(config.midColor);
  const highlightRgb = parseHexColor(config.highlightColor);

  const speed = config.animationSpeed;
  const intensity = config.animationIntensity;
  const t = timeSec * speed;
  const ramp = grid.ramp;
  const rampLen = ramp.length;

  // Typewriter progress
  const totalCells = grid.cols * grid.rows;
  const typewriterPeriod = 5.5;
  const twPhase = ((t % typewriterPeriod) / typewriterPeriod) * 1.25;
  const twCursor = Math.floor(clamp(twPhase, 0, 1) * totalCells);

  // Glitch slice timing
  const glitchTick = Math.floor(t * 9);
  const isGlitchBurst =
    config.animationMode === 'glitch' && hash2D(glitchTick, 3, 1) > 1 - 0.38 * intensity;

  const centerCol = grid.cols / 2;
  const centerRow = grid.rows / 2;
  const maxRadius = Math.hypot(centerCol, centerRow) || 1;

  if (config.glowEffect) {
    ctx.shadowColor = config.colorMode === 'original' ? 'rgba(255,255,255,0.4)' : config.fgColor;
    ctx.shadowBlur = Math.max(3, config.fontSize * 0.45);
  } else {
    ctx.shadowBlur = 0;
  }

  for (let y = 0; y < grid.rows; y++) {
    // Glitch row shift
    let rowGlitchShift = 0;
    if (isGlitchBurst) {
      const bandHash = hash2D(Math.floor(y / 3), glitchTick, 2);
      if (bandHash > 0.78) {
        rowGlitchShift = (bandHash - 0.89) * cellWidth * 18 * intensity;
      }
    }

    for (let x = 0; x < grid.cols; x++) {
      const idx = y * grid.cols + x;
      const cell = grid.cells[idx];

      let char = cell.char;
      let norm = cell.norm;
      let dx = rowGlitchShift;
      let dy = 0;
      let alpha = 1;
      let hueShift = 0;
      let forceHeadGlow = false;

      // Apply chosen animation mode
      switch (config.animationMode) {
        case 'wave': {
          const wave = Math.sin(x * 0.14 - t * 2.6 + Math.sin(y * 0.12 + t * 1.4));
          dx += wave * cellWidth * 0.35 * intensity;
          dy += Math.cos(y * 0.16 + t * 2.1) * cellHeight * 0.28 * intensity;
          norm = clamp(norm + wave * 0.16 * intensity, 0, 1);
          const charIdx = Math.round(norm * (rampLen - 1));
          char = ramp[clamp(charIdx, 0, rampLen - 1)];
          break;
        }

        case 'rain': {
          const colSeed = hash2D(x, 0, 7);
          const colSpeed = 8 + colSeed * 14;
          const dropY = ((t * colSpeed + colSeed * grid.rows * 2) % (grid.rows + 14)) - 7;
          const dist = dropY - y;
          const tailLen = 9 + colSeed * 10;

          if (dist >= 0 && dist < 1.1) {
            forceHeadGlow = true;
            norm = Math.max(norm, 0.92);
            alpha = 0.55 + cell.norm * 0.45;
            const randCharIdx = Math.floor(hash2D(x, y, Math.floor(t * 15)) * rampLen);
            char = ramp[clamp(randCharIdx, 1, rampLen - 1)];
          } else if (dist >= 1.1 && dist < tailLen) {
            const trail = 1 - dist / tailLen;
            alpha = clamp(0.25 + cell.norm * 0.55 + trail * 0.45 * intensity, 0.15, 1);
            if (trail > 0.65 && intensity > 0.35) {
              const step = Math.floor(hash2D(x, y, Math.floor(t * 8)) * 3) - 1;
              const baseIdx = Math.round(cell.norm * (rampLen - 1));
              char = ramp[clamp(baseIdx + step, 0, rampLen - 1)];
            }
          } else {
            alpha = clamp(0.18 + cell.norm * (1 - 0.65 * intensity), 0.1, 0.95);
          }
          break;
        }

        case 'typewriter': {
          if (idx > twCursor) {
            continue;
          }
          const delta = twCursor - idx;
          if (delta < 8) {
            forceHeadGlow = true;
            if (delta === 0) char = '█';
          }
          break;
        }

        case 'glitch': {
          if (isGlitchBurst && cell.edge > 0.25) {
            const jitter = hash2D(x, y, glitchTick);
            if (jitter > 1 - 0.45 * intensity) {
              const randIdx = Math.floor(jitter * rampLen);
              char = ramp[clamp(randIdx, 0, rampLen - 1)];
              hueShift = (jitter - 0.5) * 140 * intensity;
            }
          }
          break;
        }

        case 'pulse': {
          const dist = Math.hypot(x - centerCol, y - centerRow) / maxRadius;
          const ripple = Math.sin(dist * 10 - t * 3.4);
          norm = clamp(norm + ripple * 0.22 * intensity, 0, 1);
          const charIdx = Math.round(norm * (rampLen - 1));
          char = ramp[clamp(charIdx, 0, rampLen - 1)];
          dx += ((x - centerCol) / maxRadius) * ripple * cellWidth * 0.45 * intensity;
          dy += ((y - centerRow) / maxRadius) * ripple * cellHeight * 0.45 * intensity;
          break;
        }

        case 'drift': {
          if (cell.norm > 0.12) {
            const n = hash2D(x, y, Math.floor(t * 4));
            const phase = t * 2.4 + x * 0.31 + y * 0.27;
            dx += Math.sin(phase) * cellWidth * 0.28 * intensity * cell.norm;
            dy += Math.cos(phase * 0.85) * cellHeight * 0.28 * intensity * cell.norm;
            if (n > 1 - 0.35 * intensity) {
              const baseIdx = Math.round(cell.norm * (rampLen - 1));
              const offset = n > 0.82 ? 1 : -1;
              char = ramp[clamp(baseIdx + offset, 0, rampLen - 1)];
            }
          }
          break;
        }

        case 'rainbow': {
          hueShift = (x * 4 + y * 3 - t * 90) * intensity;
          const shimmer = Math.sin(t * 2.5 + x * 0.15 + y * 0.15) * 0.1 * intensity;
          norm = clamp(norm + shimmer, 0, 1);
          break;
        }

        case 'static':
        default:
          break;
      }

      // Interactive mouse ripple on canvas hover
      if (config.mouseRipple && pointer.active) {
        const px = paddingX + x * cellWidth + cellWidth * 0.5;
        const py = paddingY + y * cellHeight + cellHeight * 0.5;
        const distPx = Math.hypot(px - pointer.x, py - pointer.y);
        const radiusPx = Math.max(70, config.fontSize * 7.5);
        if (distPx < radiusPx) {
          const force = 1 - distPx / radiusPx;
          const angle = Math.atan2(py - pointer.y, px - pointer.x);
          dx += Math.cos(angle) * force * cellWidth * 1.4;
          dy += Math.sin(angle) * force * cellHeight * 1.4;
          const boosted = clamp(norm + force * 0.45, 0, 1);
          char = ramp[clamp(Math.round(boosted * (rampLen - 1)), 0, rampLen - 1)];
          hueShift += force * 90;
        }
      }

      if (char === ' ' && !forceHeadGlow) continue;

      // Compute final color
      let rgb: [number, number, number];
      if (forceHeadGlow) {
        rgb = [255, 255, 255];
      } else if (config.colorMode === 'original') {
        rgb = [cell.r, cell.g, cell.b];
      } else if (config.colorMode === 'duotone') {
        rgb = lerpColor(shadowRgb, highlightRgb, norm);
      } else if (config.colorMode === 'thermal') {
        if (norm < 0.5) {
          rgb = lerpColor(shadowRgb, midRgb, norm * 2);
        } else {
          rgb = lerpColor(midRgb, highlightRgb, (norm - 0.5) * 2);
        }
      } else if (config.colorMode === 'cycle' || config.animationMode === 'rainbow') {
        const hue = (norm * 240 + x * 2.5 + y * 2 - t * 65 + hueShift) % 360;
        const lightness = clamp(0.25 + norm * 0.58, 0.18, 0.88);
        rgb = hslToRgb(hue, 0.88, lightness);
      } else {
        // Monochrome with subtle luminance-modulated intensity
        const shade = 0.25 + norm * 0.75;
        rgb = [
          Math.round(fgRgb[0] * shade),
          Math.round(fgRgb[1] * shade),
          Math.round(fgRgb[2] * shade),
        ];
      }

      if (hueShift !== 0 && config.colorMode !== 'cycle' && config.animationMode !== 'rainbow') {
        // Subtle tint shift on glitch/mouse ripple
        rgb = [
          clamp(Math.round(rgb[0] + Math.sin(hueShift * 0.05) * 45), 0, 255),
          rgb[1],
          clamp(Math.round(rgb[2] + Math.cos(hueShift * 0.05) * 45), 0, 255),
        ];
      }

      ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
      ctx.fillText(char, paddingX + x * cellWidth + dx, paddingY + y * cellHeight + dy);
    }
  }

  // Optional CRT scanlines overlay
  if (config.scanlines) {
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    const step = Math.max(2, Math.round(config.fontSize * 0.28));
    for (let sy = 0; sy < logicalHeight; sy += step * 2) {
      ctx.fillRect(0, sy, logicalWidth, step);
    }
  }

  ctx.restore();
  return { canvasWidth: logicalWidth, canvasHeight: logicalHeight };
}

export function gridToPlainText(grid: AsciiGrid): string {
  const lines: string[] = [];
  for (let y = 0; y < grid.rows; y++) {
    let line = '';
    for (let x = 0; x < grid.cols; x++) {
      line += grid.cells[y * grid.cols + x].char;
    }
    lines.push(line);
  }
  return lines.join('\n');
}

export function generateStandaloneHtml(grid: AsciiGrid, config: AsciiConfig): string {
  const textRows: string[] = [];
  for (let y = 0; y < grid.rows; y++) {
    let row = '';
    for (let x = 0; x < grid.cols; x++) {
      row += grid.cells[y * grid.cols + x].char;
    }
    textRows.push(row);
  }
  const colorData = grid.cells.map((c) => [c.norm, c.r, c.g, c.b]);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>GlyphCraft Animated ASCII Export</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: ${config.bgColor};
      overflow: auto;
      padding: 24px;
    }
    canvas { display: block; max-width: 100%; height: auto; }
  </style>
</head>
<body>
  <canvas id="ascii"></canvas>
  <script>
    const ROWS = ${JSON.stringify(textRows)};
    const DATA = ${JSON.stringify(colorData)};
    const COLS = ${grid.cols};
    const ROW_COUNT = ${grid.rows};
    const RAMP = ${JSON.stringify(grid.ramp)};
    const CONFIG = ${JSON.stringify({
      fontSize: config.fontSize,
      lineHeight: config.lineHeight,
      letterSpacing: config.letterSpacing,
      fontWeight: config.fontWeight,
      colorMode: config.colorMode,
      fgColor: config.fgColor,
      bgColor: config.bgColor,
      shadowColor: config.shadowColor,
      midColor: config.midColor,
      highlightColor: config.highlightColor,
      animationMode: config.animationMode,
      animationSpeed: config.animationSpeed,
      animationIntensity: config.animationIntensity,
    })};

    const canvas = document.getElementById('ascii');
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    ctx.font = CONFIG.fontWeight + ' ' + CONFIG.fontSize + 'px monospace';
    const cellW = Math.max(3, ctx.measureText('M').width + CONFIG.letterSpacing);
    const cellH = Math.max(4, CONFIG.fontSize * CONFIG.lineHeight);
    const pad = Math.max(16, Math.round(CONFIG.fontSize * 1.5));
    const w = Math.ceil(COLS * cellW + pad * 2);
    const h = Math.ceil(ROW_COUNT * cellH + pad * 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';

    function parseHex(hex) {
      const c = hex.replace('#', '');
      return [parseInt(c.slice(0,2),16)||0, parseInt(c.slice(2,4),16)||0, parseInt(c.slice(4,6),16)||0];
    }
    const fg = parseHex(CONFIG.fgColor);
    const sh = parseHex(CONFIG.shadowColor);
    const hi = parseHex(CONFIG.highlightColor);

    const start = performance.now();
    function frame(now) {
      const t = ((now - start) / 1000) * CONFIG.animationSpeed;
      const intensity = CONFIG.animationIntensity;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = CONFIG.bgColor;
      ctx.fillRect(0, 0, w, h);
      ctx.font = CONFIG.fontWeight + ' ' + CONFIG.fontSize + 'px monospace';
      ctx.textBaseline = 'top';

      for (let y = 0; y < ROW_COUNT; y++) {
        for (let x = 0; x < COLS; x++) {
          const i = y * COLS + x;
          let ch = ROWS[y][x];
          let norm = DATA[i][0];
          let dx = 0, dy = 0;
          if (CONFIG.animationMode === 'wave') {
            const wave = Math.sin(x * 0.14 - t * 2.6 + Math.sin(y * 0.12 + t * 1.4));
            dx = wave * cellW * 0.35 * intensity;
            dy = Math.cos(y * 0.16 + t * 2.1) * cellH * 0.28 * intensity;
            norm = Math.max(0, Math.min(1, norm + wave * 0.16 * intensity));
            ch = RAMP[Math.round(norm * (RAMP.length - 1))] || ch;
          } else if (CONFIG.animationMode === 'pulse') {
            const dist = Math.hypot(x - COLS / 2, y - ROW_COUNT / 2) / Math.hypot(COLS / 2, ROW_COUNT / 2);
            const ripple = Math.sin(dist * 10 - t * 3.4);
            norm = Math.max(0, Math.min(1, norm + ripple * 0.22 * intensity));
            ch = RAMP[Math.round(norm * (RAMP.length - 1))] || ch;
          }
          if (ch === ' ') continue;
          if (CONFIG.colorMode === 'original') {
            ctx.fillStyle = 'rgb(' + DATA[i][1] + ',' + DATA[i][2] + ',' + DATA[i][3] + ')';
          } else if (CONFIG.colorMode === 'duotone') {
            const r = Math.round(sh[0] + (hi[0] - sh[0]) * norm);
            const g = Math.round(sh[1] + (hi[1] - sh[1]) * norm);
            const b = Math.round(sh[2] + (hi[2] - sh[2]) * norm);
            ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
          } else {
            const s = 0.25 + norm * 0.75;
            ctx.fillStyle = 'rgb(' + Math.round(fg[0]*s) + ',' + Math.round(fg[1]*s) + ',' + Math.round(fg[2]*s) + ')';
          }
          ctx.fillText(ch, pad + x * cellW + dx, pad + y * cellH + dy);
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  </script>
</body>
</html>`;
}
