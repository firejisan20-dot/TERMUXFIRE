import type { IconGlyph } from '../types/modding';

export interface MipmapTarget {
  folder: string;
  size: number;
  label: string;
}

export const MIPMAP_TARGETS: MipmapTarget[] = [
  { folder: 'mipmap-mdpi', size: 48, label: 'mdpi (48px)' },
  { folder: 'mipmap-hdpi', size: 72, label: 'hdpi (72px)' },
  { folder: 'mipmap-xhdpi', size: 96, label: 'xhdpi (96px)' },
  { folder: 'mipmap-xxhdpi', size: 144, label: 'xxhdpi (144px)' },
  { folder: 'mipmap-xxxhdpi', size: 192, label: 'xxxhdpi (192px)' },
  { folder: 'playstore-icon', size: 512, label: '512×512 Master' },
];

export function renderIconToCanvas(
  canvas: HTMLCanvasElement,
  size: number,
  glyph: IconGlyph,
  bgHex: string,
  fgHex: string
): void {
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const s = size / 108;

  // Background
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle radial dark-crimson glow at center
  const grad = ctx.createRadialGradient(
    54 * s,
    54 * s,
    4 * s,
    54 * s,
    54 * s,
    52 * s
  );
  grad.addColorStop(0, 'rgba(255, 0, 0, 0.16)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle outer hairline square frame
  ctx.strokeStyle = 'rgba(255, 0, 0, 0.35)';
  ctx.lineWidth = Math.max(1, 1.5 * s);
  ctx.strokeRect(12 * s, 12 * s, 84 * s, 84 * s);

  // Corner ticks
  ctx.strokeStyle = fgHex;
  ctx.lineWidth = Math.max(1.5, 2.5 * s);
  const tick = 8 * s;
  const m = 12 * s;
  const b = 96 * s;

  ctx.beginPath();
  // Top-left
  ctx.moveTo(m, m + tick);
  ctx.lineTo(m, m);
  ctx.lineTo(m + tick, m);
  // Top-right
  ctx.moveTo(b - tick, m);
  ctx.lineTo(b, m);
  ctx.lineTo(b, m + tick);
  // Bottom-left
  ctx.moveTo(m, b - tick);
  ctx.lineTo(m, b);
  ctx.lineTo(m + tick, b);
  // Bottom-right
  ctx.moveTo(b - tick, b);
  ctx.lineTo(b, b);
  ctx.lineTo(b, b - tick);
  ctx.stroke();

  if (glyph === 'red-t-bracket') {
    ctx.strokeStyle = fgHex;
    ctx.lineWidth = Math.max(2, 4 * s);
    ctx.lineCap = 'square';
    // Brackets
    ctx.beginPath();
    ctx.moveTo(34 * s, 30 * s);
    ctx.lineTo(26 * s, 30 * s);
    ctx.lineTo(26 * s, 78 * s);
    ctx.lineTo(34 * s, 78 * s);
    ctx.moveTo(74 * s, 30 * s);
    ctx.lineTo(82 * s, 30 * s);
    ctx.lineTo(82 * s, 78 * s);
    ctx.lineTo(74 * s, 78 * s);
    ctx.stroke();

    // Prompt >
    ctx.lineWidth = Math.max(2.5, 5 * s);
    ctx.beginPath();
    ctx.moveTo(38 * s, 42 * s);
    ctx.lineTo(52 * s, 54 * s);
    ctx.lineTo(38 * s, 66 * s);
    ctx.stroke();

    // Underscore _
    ctx.fillStyle = fgHex;
    ctx.fillRect(56 * s, 62 * s, 14 * s, 5 * s);
    return;
  }

  if (glyph === 'hex-terminal') {
    ctx.fillStyle = '#180000';
    ctx.strokeStyle = fgHex;
    ctx.lineWidth = Math.max(2, 3.5 * s);
    ctx.beginPath();
    ctx.moveTo(54 * s, 22 * s);
    ctx.lineTo(80 * s, 37 * s);
    ctx.lineTo(80 * s, 71 * s);
    ctx.lineTo(54 * s, 86 * s);
    ctx.lineTo(28 * s, 71 * s);
    ctx.lineTo(28 * s, 37 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.lineWidth = Math.max(2.2, 4.5 * s);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(40 * s, 46 * s);
    ctx.lineTo(50 * s, 54 * s);
    ctx.lineTo(40 * s, 62 * s);
    ctx.stroke();

    ctx.fillStyle = fgHex;
    ctx.fillRect(53 * s, 59 * s, 14 * s, 4.5 * s);
    return;
  }

  // skull-prompt
  ctx.fillStyle = '#1A0000';
  ctx.strokeStyle = fgHex;
  ctx.lineWidth = Math.max(2, 3.2 * s);
  ctx.beginPath();
  ctx.moveTo(54 * s, 26 * s);
  ctx.bezierCurveTo(38 * s, 26 * s, 30 * s, 36 * s, 30 * s, 49 * s);
  ctx.bezierCurveTo(30 * s, 57 * s, 34 * s, 63 * s, 39 * s, 66 * s);
  ctx.lineTo(39 * s, 77 * s);
  ctx.lineTo(69 * s, 77 * s);
  ctx.lineTo(69 * s, 66 * s);
  ctx.bezierCurveTo(74 * s, 63 * s, 78 * s, 57 * s, 78 * s, 49 * s);
  ctx.bezierCurveTo(78 * s, 36 * s, 70 * s, 26 * s, 54 * s, 26 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Visor eyes
  ctx.fillStyle = fgHex;
  ctx.beginPath();
  ctx.moveTo(38 * s, 47 * s);
  ctx.lineTo(49 * s, 50 * s);
  ctx.lineTo(49 * s, 56 * s);
  ctx.lineTo(38 * s, 54 * s);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(70 * s, 47 * s);
  ctx.lineTo(59 * s, 50 * s);
  ctx.lineTo(59 * s, 56 * s);
  ctx.lineTo(70 * s, 54 * s);
  ctx.closePath();
  ctx.fill();

  // Teeth slits
  ctx.fillRect(45 * s, 69 * s, 3 * s, 8 * s);
  ctx.fillRect(52.5 * s, 69 * s, 3 * s, 8 * s);
  ctx.fillRect(60 * s, 69 * s, 3 * s, 8 * s);
}

export function downloadIconPng(
  size: number,
  filename: string,
  glyph: IconGlyph,
  bgHex: string,
  fgHex: string
): void {
  const canvas = document.createElement('canvas');
  renderIconToCanvas(canvas, size, glyph, bgHex, fgHex);
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, 'image/png');
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
