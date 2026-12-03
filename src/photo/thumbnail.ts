/**
 * Photo thumbnails. We render the photo camera straight into a viewport of the
 * default framebuffer (so tone mapping + color space match the game exactly)
 * and copy those pixels into a canvas with drawImage in the same frame. The
 * normal frame render overwrites it before anything is shown.
 * Layer 1 (player avatar, viewmodel) is excluded from photos.
 */
import * as THREE from 'three';

export const THUMB_H = 300;
export const LAYER_NO_PHOTO = 1;
/** Extra layer the overhead map camera also renders: water (sea, water areas, rivers) is not in photos but is on the map. */
export const LAYER_MAP = 2;

const _size = new THREE.Vector2();
const _vp = new THREE.Vector4();

export function renderThumbnail(
  gl: THREE.WebGLRenderer,
  scene: THREE.Scene,
  cam: THREE.PerspectiveCamera,
  aspect: number,
  filter?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  gl.getSize(_size);
  const dpr = gl.getPixelRatio();
  // Largest viewport with the photo's aspect that fits in the canvas.
  let vh = _size.y;
  let vw = vh * aspect;
  if (vw > _size.x) {
    vw = _size.x;
    vh = vw / aspect;
  }
  vw = Math.floor(vw);
  vh = Math.floor(vh);

  const prevTarget = gl.getRenderTarget();
  const prevScissor = gl.getScissorTest();
  gl.getViewport(_vp);
  const prevMask = cam.layers.mask;
  cam.layers.set(0);

  gl.setRenderTarget(null);
  gl.setViewport(0, 0, vw, vh);
  gl.setScissor(0, 0, vw, vh);
  gl.setScissorTest(true);
  gl.render(scene, cam);

  const w = Math.round(THUMB_H * aspect);
  const h = THUMB_H;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const src = gl.domElement;
  // WebGL origin is bottom-left; canvas pixels are top-left.
  ctx.drawImage(src, 0, src.height - vh * dpr, vw * dpr, vh * dpr, 0, 0, w, h);
  filter?.(ctx, w, h);

  cam.layers.mask = prevMask;
  gl.setScissorTest(prevScissor);
  gl.setViewport(_vp);
  gl.setRenderTarget(prevTarget);
  return { canvas, dataUrl: canvas.toDataURL('image/jpeg', 0.85) };
}

/** Warm sepia "Lola's album" look for old photos. */
export function sepiaFilter(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    d[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
    d[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
    d[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
  }
  ctx.putImageData(img, 0, 0);
  const grad = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.8);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(60,30,10,0.45)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}
