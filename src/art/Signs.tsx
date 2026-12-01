/**
 * Text signs: shop names, tarpaulins, street signs, barangay hall boards.
 * Drawn on a canvas texture (original names only: no real brands or logos).
 * Decorative (not photographable geometry), so they are kept out of photos.
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';

export interface SignDef {
  text: string;
  sub?: string;
  pos: [number, number, number];
  yaw?: number;
  /** Size in meters. */
  w: number;
  h: number;
  bg?: string;
  fg?: string;
  /** 'banner' adds tarpaulin-style stripes; 'board' a wooden frame; 'plain' nothing. */
  style?: 'banner' | 'board' | 'plain';
  /** Double-sided (hanging signs). */
  both?: boolean;
}

function signTexture(d: SignDef) {
  const ppm = 96;
  const c = document.createElement('canvas');
  c.width = Math.max(64, Math.round(d.w * ppm));
  c.height = Math.max(32, Math.round(d.h * ppm));
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = d.bg ?? '#ffc93c';
  ctx.fillRect(0, 0, c.width, c.height);
  if (d.style === 'banner') {
    const bands = ['#e23b3b', '#2f6fdb'];
    bands.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, i ? c.height - c.height * 0.1 : 0, c.width, c.height * 0.1);
    });
  } else if (d.style === 'board') {
    ctx.strokeStyle = '#5e3a24';
    ctx.lineWidth = c.height * 0.08;
    ctx.strokeRect(0, 0, c.width, c.height);
  }
  ctx.fillStyle = d.fg ?? '#2a1f1a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const main = d.sub ? c.height * 0.42 : c.height * 0.55;
  ctx.font = `800 ${main}px "Baloo 2", system-ui, sans-serif`;
  let size = main;
  while (ctx.measureText(d.text).width > c.width * 0.92 && size > 8) {
    size *= 0.9;
    ctx.font = `800 ${size}px "Baloo 2", system-ui, sans-serif`;
  }
  ctx.fillText(d.text, c.width / 2, d.sub ? c.height * 0.4 : c.height / 2);
  if (d.sub) {
    ctx.font = `600 ${c.height * 0.2}px "Nunito", system-ui, sans-serif`;
    ctx.fillText(d.sub, c.width / 2, c.height * 0.76);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function Sign({ d }: { d: SignDef }) {
  const { mesh, tex } = useMemo(() => {
    const tex = signTexture(d);
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: d.both ? THREE.DoubleSide : THREE.FrontSide, toneMapped: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(d.w, d.h), mat);
    mesh.position.set(...d.pos);
    mesh.rotation.y = d.yaw ?? 0;
    mesh.layers.set(LAYER_NO_PHOTO);
    return { mesh, tex };
  }, [d]);
  useEffect(
    () => () => {
      tex.dispose();
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    },
    [mesh, tex],
  );
  return <primitive object={mesh} />;
}

export function Signs({ defs }: { defs: SignDef[] }) {
  return (
    <>
      {defs.map((d, i) => (
        <Sign key={i} d={d} />
      ))}
    </>
  );
}
