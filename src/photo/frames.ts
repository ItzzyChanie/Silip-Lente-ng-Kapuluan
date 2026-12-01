/**
 * Photo frames / filters (cosmetic). Drawn onto a photo's thumbnail canvas
 * right after it is taken, so the HUD, the held card and the album show them.
 */
import { sepiaFilter } from './thumbnail';

type Ctx = CanvasRenderingContext2D;

function polaroid(ctx: Ctx, w: number, h: number) {
  const b = Math.round(h * 0.045);
  const bottom = Math.round(h * 0.16);
  // Shrink the picture into the white card.
  const img = document.createElement('canvas');
  img.width = w;
  img.height = h;
  img.getContext('2d')!.drawImage(ctx.canvas, 0, 0);
  ctx.fillStyle = '#fdfbf4';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h, b, b, w - b * 2, h - b - bottom);
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(b, b, w - b * 2, h - b - bottom);
  const d = new Date();
  ctx.fillStyle = '#5e4a36';
  ctx.font = `italic ${Math.round(bottom * 0.42)}px "Baloo 2", cursive`;
  ctx.textBaseline = 'middle';
  ctx.fillText(`Silip · ${d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}`, b * 1.5, h - bottom / 2);
}

function vaporwave(ctx: Ctx, w: number, h: number) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
    // Duotone: dark → deep purple, light → hot pink/cyan.
    d[i] = Math.min(255, 70 + l * 200 + d[i] * 0.2);
    d[i + 1] = Math.min(255, 20 + l * 120 + d[i + 1] * 0.25);
    d[i + 2] = Math.min(255, 120 + l * 135);
  }
  ctx.putImageData(img, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(0,255,240,0.18)');
  g.addColorStop(1, 'rgba(255,60,200,0.25)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
  ctx.strokeStyle = '#00fff0';
  ctx.lineWidth = Math.max(3, h * 0.015);
  ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, w - ctx.lineWidth, h - ctx.lineWidth);
}

const FIESTA = ['#e23b3b', '#ffc93c', '#2f6fdb', '#7cc04b', '#ff7aa8', '#ff8a3d'];

function fiesta(ctx: Ctx, w: number, h: number) {
  // Banderitas along the top edge.
  const n = 12;
  const fw = w / n;
  ctx.strokeStyle = '#5e4a36';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.03);
  ctx.quadraticCurveTo(w / 2, h * 0.08, w, h * 0.03);
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const x = i * fw;
    const t = (i + 0.5) / n;
    const y = h * 0.03 + Math.sin(t * Math.PI) * h * 0.025;
    ctx.fillStyle = FIESTA[i % FIESTA.length];
    ctx.beginPath();
    ctx.moveTo(x + fw * 0.1, y);
    ctx.lineTo(x + fw * 0.9, y);
    ctx.lineTo(x + fw / 2, y + h * 0.09);
    ctx.closePath();
    ctx.fill();
  }
  // Confetti (deterministic scatter).
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * w;
    const y = h * 0.14 + rnd() * h * 0.86;
    if (rnd() < 0.55 && x > w * 0.12 && x < w * 0.88 && y > h * 0.25 && y < h * 0.85) continue; // keep the middle clear
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rnd() * Math.PI);
    ctx.fillStyle = FIESTA[i % FIESTA.length];
    ctx.fillRect(-3, -1.5, 6 + rnd() * 4, 3);
    ctx.restore();
  }
}

export function applyFrame(id: string, ctx: Ctx, w: number, h: number) {
  if (id === 'polaroid') polaroid(ctx, w, h);
  else if (id === 'sepia') sepiaFilter(ctx, w, h);
  else if (id === 'vaporwave') vaporwave(ctx, w, h);
  else if (id === 'fiesta') fiesta(ctx, w, h);
}

/** A little painted sample scene for previewing frames in the shop/studio. */
export function sampleCanvas(w = 240, h = 180) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#6ec3ff');
  sky.addColorStop(1, '#ffe3b0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#ffd25e';
  ctx.beginPath();
  ctx.arc(w * 0.75, h * 0.3, h * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8fc96a';
  ctx.beginPath();
  ctx.ellipse(w * 0.25, h * 0.78, w * 0.45, h * 0.3, 0, 0, Math.PI * 2);
  ctx.ellipse(w * 0.85, h * 0.82, w * 0.4, h * 0.25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5fae4a';
  ctx.fillRect(0, h * 0.82, w, h * 0.18);
  // A tiny jeepney.
  ctx.fillStyle = '#e23b3b';
  ctx.fillRect(w * 0.3, h * 0.6, w * 0.34, h * 0.16);
  ctx.fillStyle = '#ffc93c';
  ctx.fillRect(w * 0.3, h * 0.66, w * 0.34, h * 0.03);
  ctx.fillStyle = '#c8d2dc';
  ctx.fillRect(w * 0.6, h * 0.64, w * 0.08, h * 0.12);
  ctx.fillStyle = '#2b2b30';
  for (const x of [0.38, 0.58]) {
    ctx.beginPath();
    ctx.arc(w * x, h * 0.78, h * 0.045, 0, Math.PI * 2);
    ctx.fill();
  }
  return c;
}
