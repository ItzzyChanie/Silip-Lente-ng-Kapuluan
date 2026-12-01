/**
 * Camera lenses. A lens defines the photo frustum (vertical FOV, aspect, range).
 * Lenses other than Standard are unlocked through the story / skill tree.
 */
export type LensId = 'standard' | 'wide' | 'zoom' | 'panorama' | 'old' | 'flash' | 'mirror' | 'double';

export interface LensDef {
  id: LensId;
  name: string;
  /** Vertical field of view of the photo, degrees. */
  vFov: number;
  aspect: number;
  /** Far plane distance (meters). */
  range: number;
  desc: string;
  color: string;
}

export const LENSES: Record<LensId, LensDef> = {
  standard: { id: 'standard', name: 'Standard', vFov: 46, aspect: 4 / 3, range: 70, desc: 'Your trusty everyday lens.', color: '#ffc93c' },
  wide: { id: 'wide', name: 'Wide', vFov: 72, aspect: 4 / 3, range: 70, desc: 'Captures big areas.', color: '#7cc04b' },
  zoom: { id: 'zoom', name: 'Zoom', vFov: 24, aspect: 4 / 3, range: 60, desc: 'Scroll to zoom. Placed photos change size!', color: '#2f6fdb' },
  panorama: { id: 'panorama', name: 'Panorama', vFov: 24, aspect: 3.2, range: 80, desc: 'Very wide strip — perfect for bridges.', color: '#ff8a3d' },
  old: { id: 'old', name: 'Lumang Litrato', vFov: 46, aspect: 4 / 3, range: 70, desc: "Places the past version of Lola's old photos.", color: '#c9a25a' },
  flash: { id: 'flash', name: 'Flash / Liwanag', vFov: 46, aspect: 4 / 3, range: 70, desc: 'Daylight photos carry light into dark places.', color: '#fff1a8' },
  mirror: { id: 'mirror', name: 'Salamin', vFov: 46, aspect: 4 / 3, range: 70, desc: 'Places photos mirrored left-to-right.', color: '#8fd3ff' },
  double: { id: 'double', name: 'Double Exposure', vFov: 46, aspect: 4 / 3, range: 70, desc: 'Merge two photos into one placement.', color: '#ff7aa8' },
};

/** Order the C key cycles through. */
export const LENS_ORDER: LensId[] = ['standard', 'wide', 'panorama', 'zoom', 'old', 'flash', 'mirror', 'double'];
export const ZOOM_MIN = 0.5;
export const ZOOM_MAX = 3;

/** Near plane for photo frustums. */
export const PHOTO_NEAR = 0.1;

/** Fraction of the screen height the viewfinder frame occupies. */
export const FRAME_FILL_V = 0.76;
export const FRAME_FILL_H = 0.9;

/**
 * Camera vertical FOV (degrees) so a photo frustum of (vFov, aspect) fills the
 * viewfinder frame, plus the frame's half-size in NDC (0..1) for the overlay.
 */
export function frameFit(vFovDeg: number, aspect: number, screenAspect: number) {
  const tv = Math.tan((vFovDeg * Math.PI) / 360);
  const th = tv * aspect;
  const tCam = Math.max(tv / FRAME_FILL_V, th / (FRAME_FILL_H * screenAspect));
  return {
    cameraFov: (Math.atan(tCam) * 360) / Math.PI,
    hh: tv / tCam,
    hw: th / (tCam * screenAspect),
  };
}
