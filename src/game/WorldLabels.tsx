/**
 * Big floating labels: every place in the level's registry, the Liwanag Portal
 * (with what it still needs), "place a photo here" slots and photo targets of
 * active objectives. Billboarded sprites drawn on top, scaled with distance so
 * they stay readable, faded when very close, never captured in photos.
 * Settings: labels Always / Nearby / Off, text size, colorblind markers.
 */
import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { playerState } from '@/engine/playerState';
import { useMissions } from '@/store/missionStore';
import { usePhotoUI } from '@/store/photoStore';
import { useSettings } from '@/store/settingsStore';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';
import type { LevelDef, PlaceIcon } from '@/levels/types';
import { currentObjective, objectiveTarget, openObjectives, placeById } from './guidance';
import { portalOpen } from './missions';

export const ICON: Record<PlaceIcon, string> = {
  church: '⛪', shop: '🏪', museum: '🏛️', gate: '🚪', fort: '🏰', viewpoint: '🔭', climb: '🪜', photo: '📷', house: '🏠',
  plaza: '⛲', water: '🌊', terminal: '🚐', tower: '🗼', school: '🏫', hall: '🏛️', market: '🧺', portal: '✨', slot: '🖼️',
  npc: '💬', nature: '🌳', boat: '⛵', star: '⭐',
};

interface LabelSpec {
  key: string;
  icon: string;
  name: string;
  desc?: string;
  pos: THREE.Vector3;
  minor?: boolean;
  /** Accent color of the plate border. */
  accent: string;
}

function texture(icon: string, text: string, accent: string, sub?: string) {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d')!;
  const font = '800 44px "Baloo 2", "Segoe UI", sans-serif';
  ctx.font = font;
  const w = Math.min(1000, Math.ceil(ctx.measureText(text).width + 120));
  let subW = 0;
  if (sub) {
    ctx.font = '700 28px "Baloo 2", "Segoe UI", sans-serif';
    subW = Math.min(1000, Math.ceil(ctx.measureText(sub).width + 40));
  }
  c.width = Math.max(w, subW);
  c.height = sub ? 120 : 72;
  ctx.font = font;
  // Plate.
  const r = 18;
  const pw = w;
  const px = (c.width - pw) / 2;
  ctx.fillStyle = 'rgba(255,248,232,0.94)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(px + 3, 3, pw - 6, 66, r);
  ctx.fill();
  ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.font = '40px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
  ctx.fillText(icon, px + 16, 38);
  ctx.font = font;
  ctx.fillStyle = '#2b2118';
  ctx.fillText(text, px + 72, 40, pw - 86);
  if (sub) {
    ctx.font = '700 28px "Baloo 2", "Segoe UI", sans-serif';
    ctx.fillStyle = 'rgba(43,33,24,0.82)';
    ctx.fillRect((c.width - subW) / 2, 78, subW, 38);
    ctx.fillStyle = '#fff8e8';
    ctx.textAlign = 'center';
    ctx.fillText(sub, c.width / 2, 98, subW - 20);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return { tex: t, aspect: c.width / c.height, rows: sub ? 120 / 72 : 1 };
}

class Label {
  sprite: THREE.Sprite;
  near: THREE.Sprite | null = null;
  aspect: number;
  nearAspect = 1;
  constructor(public spec: LabelSpec) {
    const { tex, aspect } = texture(spec.icon, spec.name, spec.accent);
    this.aspect = aspect;
    this.sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false, transparent: true, toneMapped: false }));
    this.sprite.renderOrder = 20;
    this.sprite.layers.set(LAYER_NO_PHOTO);
    this.sprite.position.copy(spec.pos);
    if (spec.desc) {
      const n = texture(spec.icon, spec.name, spec.accent, spec.desc);
      this.nearAspect = n.aspect;
      this.near = new THREE.Sprite(new THREE.SpriteMaterial({ map: n.tex, depthTest: false, depthWrite: false, transparent: true, toneMapped: false }));
      this.near.renderOrder = 20;
      this.near.layers.set(LAYER_NO_PHOTO);
      this.near.position.copy(spec.pos);
      this.near.visible = false;
    }
  }
  dispose() {
    for (const s of [this.sprite, this.near]) {
      if (!s) continue;
      s.material.map?.dispose();
      s.material.dispose();
    }
  }
}

const ACCENT = { place: '#c8553d', minor: '#a7825f', portal: '#ffc93c', locked: '#7a7a86', slot: '#2bc4b4', photo: '#2f6fdb' };

/** Short "what it still needs" text for a locked portal. */
function portalNeeds() {
  const ms = useMissions.getState().missions;
  const main = ms.find((m) => m.kind === 'main');
  if (!main) return '';
  const need = main.objectives.filter((o) => o.id !== 'portal');
  const done = need.filter((o) => o.done).length;
  return `Kailangan: tapusin ang misyon (${done}/${need.length})`;
}

export function WorldLabels({ level }: { level: LevelDef }) {
  const missions = useMissions((s) => s.missions);
  const roll = usePhotoUI((s) => s.slots);
  const mode = useSettings((s) => s.labels);
  const colorblind = useSettings((s) => s.colorblind);
  const open = portalOpen();
  const specs = useMemo<LabelSpec[]>(() => {
    const out: LabelSpec[] = (level.places ?? []).map((p) => ({ key: `place:${p.id}:${colorblind}`, icon: ICON[p.icon], name: p.name, desc: p.desc, pos: new THREE.Vector3(...p.pos), minor: p.minor, accent: p.minor ? ACCENT.minor : ACCENT.place }));
    if (level.goal) {
      const g = level.goal.pos;
      const needs = open ? 'Bukas na! Pumasok dito.' : portalNeeds();
      out.push({ key: `portal:${open}:${needs}`, icon: ICON.portal, name: open ? 'Liwanag Portal (Bukas)' : 'Liwanag Portal (Sarado)', desc: needs, pos: new THREE.Vector3(g[0], g[1] + 3.8, g[2]), accent: open ? ACCENT.portal : ACCENT.locked });
    }
    for (const o of openObjectives()) {
      const d = o.def;
      // Where to get it: the source place becomes a 📷 target until the photo is in the roll.
      if (d.from && 'tag' in d && d.tag && !usePhotoUI.getState().slots.some((m) => m.tags.includes(d.tag!))) {
        const i = out.findIndex((x) => x.key.startsWith(`place:${d.from}:`));
        if (i >= 0) out[i] = { ...out[i], key: `from:${o.missionId}:${d.id}`, icon: ICON.photo, name: `Kunan ang ${d.subject ?? d.tag} dito`, accent: ACCENT.photo, minor: false };
      }
      if (d.kind === 'placeInZone') {
        const what = d.subject ?? (d.tag ? (placeById(level, d.tag)?.name ?? d.tag) : 'litrato');
        out.push({ key: `slot:${o.missionId}:${d.id}`, icon: colorblind ? '⬇️' : ICON.slot, name: `Ilagay dito ang litrato ng ${what}`, pos: new THREE.Vector3(d.zone.pos[0], d.zone.pos[1] + 2.6, d.zone.pos[2]), accent: ACCENT.slot });
      } else if (d.kind === 'flag' && d.at && d.subject) {
        const pos = typeof d.at === 'string' ? placeById(level, d.at)?.pos : d.at;
        if (pos) out.push({ key: `slot:${o.missionId}:${d.id}`, icon: colorblind ? '⬇️' : ICON.slot, name: `Ilagay dito ang litrato ng ${d.subject}`, pos: new THREE.Vector3(pos[0], pos[1] + 2.6, pos[2]), accent: ACCENT.slot });
      } else if (d.kind === 'photograph') {
        // A registry place becomes the photo target itself (no second label on top of it).
        const pl = placeById(level, d.tag);
        const i = pl ? out.findIndex((x) => x.key.startsWith(`place:${pl.id}:`)) : -1;
        if (i >= 0) out[i] = { ...out[i], key: `photo:${o.missionId}:${d.id}`, icon: ICON.photo, name: `Kunan: ${pl!.name}`, accent: ACCENT.photo, minor: false };
        else {
          const t = objectiveTarget(level, d);
          if (t) out.push({ key: `photo:${o.missionId}:${d.id}`, icon: ICON.photo, name: `Kunan: ${t.name || d.tag}`, pos: t.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), accent: ACCENT.photo });
        }
      }
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, missions, open, colorblind, roll]);

  const group = useMemo(() => new THREE.Group(), []);
  const labels = useMemo(() => specs.map((s) => new Label(s)), [specs]);
  useEffect(() => {
    labels.forEach((l) => {
      group.add(l.sprite);
      if (l.near) group.add(l.near);
    });
    return () => {
      labels.forEach((l) => {
        group.remove(l.sprite);
        if (l.near) group.remove(l.near);
        l.dispose();
      });
    };
  }, [labels, group]);

  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const ndc = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const st = useSettings.getState();
    const P = playerState.position;
    const cur = currentObjective();
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // Candidates: in range and in front of the camera; important (objective) labels first, then nearest.
    const cands: { l: Label; d: number; imp: boolean }[] = [];
    for (const l of labels) {
      l.sprite.visible = false;
      if (l.near) l.near.visible = false;
      const d = l.spec.pos.distanceTo(P);
      // Place names and guide labels ("Ilagay dito…", "Kunan…", the portal sign) have their own switches.
      const isPlace = l.spec.key.startsWith('place:');
      if (isPlace ? !st.showPlaceLabels || mode === 'off' : !st.showGuides) continue;
      const max = mode === 'nearby' ? (l.spec.minor ? 22 : 55) : l.spec.minor ? 30 : 450;
      const imp = !isPlace || cur?.def.at === l.spec.key.split(':')[1];
      if (!(d < max || (imp && d < 600))) continue;
      cands.push({ l, d, imp });
    }
    cands.sort((a, b) => (a.imp === b.imp ? a.d - b.d : a.imp ? -1 : 1));
    const taken: [number, number, number, number][] = [];
    for (const { l, d } of cands) {
      const nearDesc = !!l.near && d < 12;
      const s = nearDesc ? l.near! : l.sprite;
      const h = THREE.MathUtils.clamp(d * 0.045, 0.55, 14) * st.textScale * (l.spec.minor ? 0.8 : 1);
      const rows = nearDesc ? 120 / 72 : 1;
      const aspect = nearDesc ? l.nearAspect : l.aspect;
      // Screen rectangle (NDC) of the label, anchored at its bottom center.
      ndc.copy(l.spec.pos).project(camera);
      if (ndc.z > 1 || Math.abs(ndc.x) > 1.3 || Math.abs(ndc.y) > 1.3) continue;
      const hN = (h * rows) / (Math.max(0.1, d) * tanHalf);
      const wN = (h * aspect) / (Math.max(0.1, d) * tanHalf * camera.aspect);
      const r: [number, number, number, number] = [ndc.x - wN / 2, ndc.y, ndc.x + wN / 2, ndc.y + hN];
      if (taken.some((t) => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1])) continue;
      taken.push(r);
      s.visible = true;
      s.scale.set(h * aspect, h * rows, 1);
      s.center.set(0.5, 0);
      s.material.opacity = d < 4 ? 0.35 : d < 7 ? 0.35 + ((d - 4) / 3) * 0.6 : d > 250 ? 0.75 : 0.95;
    }
  });

  return <primitive object={group} />;
}
