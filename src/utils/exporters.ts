import type { AsciiConfig, AsciiGrid } from '../types/ascii';
import { generateStandaloneHtml, gridToPlainText } from './asciiEngine';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportPngSnapshot(canvas: HTMLCanvasElement, filename = 'glyphcraft-ascii.png') {
  canvas.toBlob((blob) => {
    if (blob) {
      triggerDownload(blob, filename);
    }
  }, 'image/png');
}

export function exportTextFile(grid: AsciiGrid, filename = 'glyphcraft-ascii.txt') {
  const text = gridToPlainText(grid);
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  triggerDownload(blob, filename);
}

export function exportHtmlFile(
  grid: AsciiGrid,
  config: AsciiConfig,
  filename = 'glyphcraft-animated.html'
) {
  const html = generateStandaloneHtml(grid, config);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  triggerDownload(blob, filename);
}

export function recordCanvasWebM(
  canvas: HTMLCanvasElement,
  durationMs: number,
  onProgress: (pct: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      reject(new Error('Video recording is not supported in this browser.'));
      return;
    }

    const stream = canvas.captureStream(30);
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';

    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 4_500_000,
    });

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        chunks.push(e.data);
      }
    };

    recorder.onerror = () => {
      reject(new Error('Recording failed while encoding WebM frames.'));
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      triggerDownload(blob, 'glyphcraft-animation.webm');
      onProgress(100);
      resolve();
    };

    const startTime = performance.now();
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const pct = Math.min(99, Math.round((elapsed / durationMs) * 100));
      onProgress(pct);
    }, 100);

    recorder.start(100);

    window.setTimeout(() => {
      window.clearInterval(timer);
      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
    }, durationMs);
  });
}
