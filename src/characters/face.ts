/**
 * Canvas-drawn cartoon faces (swappable textures). Cached per style key.
 */
import * as THREE from 'three';

export type FaceMood = 'happy' | 'neutral' | 'wow' | 'wink' | 'blink';

export interface FaceStyle {
  skin: string;
  eye: string;
  blush: boolean;
  mood: FaceMood;
}

const cache = new Map<string, THREE.CanvasTexture>();

export function faceTexture(style: FaceStyle) {
  const key = JSON.stringify(style);
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = style.skin;
  g.fillRect(0, 0, 128, 128);

  const eye = (x: number, closed: boolean) => {
    if (closed) {
      g.strokeStyle = '#2a1f1a';
      g.lineWidth = 6;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(x, 56, 10, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
      return;
    }
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.ellipse(x, 56, 12, 15, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = style.eye;
    g.beginPath();
    g.ellipse(x, 58, 8, 11, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(x + 3, 53, 3.5, 0, Math.PI * 2);
    g.fill();
  };
  eye(42, style.mood === 'blink');
  eye(86, style.mood === 'blink' || style.mood === 'wink');

  // Brows.
  g.strokeStyle = '#2a1f1a';
  g.lineWidth = 5;
  g.lineCap = 'round';
  for (const x of [42, 86]) {
    g.beginPath();
    g.moveTo(x - 10, style.mood === 'wow' ? 30 : 36);
    g.lineTo(x + 10, style.mood === 'wow' ? 30 : 35);
    g.stroke();
  }
  if (style.blush) {
    g.fillStyle = 'rgba(255,110,120,0.45)';
    g.beginPath();
    g.ellipse(28, 80, 11, 6, 0, 0, Math.PI * 2);
    g.ellipse(100, 80, 11, 6, 0, 0, Math.PI * 2);
    g.fill();
  }
  // Mouth.
  g.strokeStyle = '#2a1f1a';
  g.fillStyle = '#7a2b2b';
  g.lineWidth = 5;
  g.beginPath();
  if (style.mood === 'wow') {
    g.ellipse(64, 92, 8, 10, 0, 0, Math.PI * 2);
    g.fill();
  } else if (style.mood === 'neutral') {
    g.moveTo(54, 92);
    g.lineTo(74, 92);
    g.stroke();
  } else {
    g.arc(64, 82, 16, Math.PI * 0.15, Math.PI * 0.85);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cache.set(key, tex);
  return tex;
}
