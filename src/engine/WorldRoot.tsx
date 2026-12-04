/**
 * Mounts the active level's World (pieces + colliders) into the scene, starts a
 * fresh photo session for it, and keeps outlines/shadows in sync with graphics.
 * The build runs in stages (reported to useLoad) so the loading screen stays alive.
 */
import { useEffect } from 'react';
import { useRapier } from '@react-three/rapier';
import { useThree } from '@react-three/fiber';
import { world } from './world';
import { GRAPHICS, type GraphicsPreset } from './graphics';
import { session } from '@/photo/session';
import { usePhotoUI } from '@/store/photoStore';
import { useGame } from '@/store/gameStore';
import { nextPaint, useLoad } from '@/store/loadStore';
import { activeSave, useSave } from '@/store/saveStore';
import { toast } from '@/store/hudStore';
import { LENSES, type LensId } from '@/photo/lenses';
import { DIFFICULTIES } from '@/game/difficulty';
import { filmBonus } from '@/game/skills';
import { consumeFilmRoll } from '@/game/cosmetics';
import { timeScale } from './timeScale';
import { buildTerrainPieces } from '@/terrain/terrainPieces';
import { terrainGrid } from '@/terrain/terrainCache';
import { setActiveGround } from '@/terrain/activeGround';
import { reportValidation } from './validate';
import { levelGround } from '@/terrain/levelGround';
import type { LevelDef } from '@/levels/types';

/** The level being visited and the film roll used for it (kept across restarts). */
const visit = { level: '', roll: 0 };

export function WorldRoot({ level, graphics }: { level: LevelDef; graphics: GraphicsPreset }) {
  const { world: physics, rapier } = useRapier();
  const { gl, scene, camera } = useThree();
  const epoch = useGame((s) => s.levelEpoch);

  useEffect(() => {
    // The level switch bumps the epoch a moment before the canvas gets the new
    // level: don't rebuild the outgoing world behind the loading screen.
    const g = useGame.getState();
    if (g.screen === 'loading' && g.levelId !== level.id) return;
    world.attachPhysics(rapier, physics);
    const load = useLoad.getState();
    load.begin(level.id, epoch);
    let cancelled = false;
    const timers: number[] = [];
    const dev = import.meta.env.DEV;
    let t = performance.now();
    const lap = (what: string) => {
      if (!dev) return;
      const n = performance.now();
      console.debug(`[load] ${level.id} ${what}: ${Math.round(n - t)} ms (done at ${Math.round(n)})`);
      t = n;
    };
    // Built in stages with a paint between them, so the loading screen can say
    // what is happening instead of freezing on one frame for the whole build.
    (async () => {
      await nextPaint();
      if (cancelled) return;
      // Terrain tiles (if the level has real terrain) + the level's own pieces.
      const terrain = level.terrain ? buildTerrainPieces(level.terrain, terrainGrid(level.terrain)) : [];
      lap('terrain');
      load.set({ stage: 'build' });
      await nextPaint();
      if (cancelled) return;
      const pieces = [...terrain, ...level.build()];
      lap('build');
      setActiveGround(level.terrain ? levelGround(level) : null);
      session.reset(pieces);
      load.set({ stage: 'place', done: 0, total: pieces.length });
      // Nothing to look at yet (the loading screen covers it): keep the frames
      // between slices cheap instead of drawing a half-built city each time.
      world.group.visible = false;
      // Meshes, outlines and colliders, a time slice per frame.
      let i = 0;
      while (i < pieces.length) {
        await nextPaint();
        if (cancelled) return;
        const t0 = performance.now();
        while (i < pieces.length && performance.now() - t0 < 70) world.add(pieces[i++]);
        load.set({ done: i });
      }
      world.setPieces(pieces);
      world.group.visible = true;
      lap('place');
      setup();
      load.set({ stage: 'paint' });
      await nextPaint();
      if (cancelled) return;
      // Compile every shader now so the first seconds of play don't stutter.
      // Synchronous: compileAsync can throw inside three.js when a material is
      // swapped out mid-compile (photo placement right after load).
      try {
        gl.compile(scene, camera);
      } catch {
        /* a missing program just compiles on first draw */
      }
      lap('compile');
      // First real frames (GPU uploads, shadow maps) still behind the loading screen.
      load.set({ stage: 'finish' });
      await nextPaint();
      await nextPaint();
      if (cancelled) return;
      lap('first frames');
      load.set({ stage: 'ready', ready: true });
    })();

    /** Film, lenses and timers for the visit (once the pieces are in). */
    function setup() {
      // Film depends on the save's difficulty.
      const diff = DIFFICULTIES[activeSave()?.difficulty ?? 'normal'];
      const unlimited = !Number.isFinite(diff.film);
      timeScale.reset();
      // Dev: check every route/path against the buildings once colliders are in.
      if (import.meta.env.DEV && useGame.getState().levelId === level.id) timers.push(window.setTimeout(() => reportValidation(level), 3000));
      // Skill tree film bonus + one Film Roll from the shop (only in real levels,
      // and only for the level actually being entered — see the lens note below).
      const entering = useGame.getState().levelId === level.id && !!level.missions?.length;
      let filmMax = unlimited ? 99 : diff.film + filmBonus();
      if (useGame.getState().levelId === level.id && visit.level !== level.id) {
        // A new visit (not a restart): use one Film Roll if the player has one.
        visit.level = level.id;
        visit.roll = !unlimited && entering ? consumeFilmRoll() : 0;
        if (visit.roll) timers.push(window.setTimeout(() => toast('reward', 'Film Roll!', `+${visit.roll} film mula kay Aling Nena.`), 1800));
      }
      if (!unlimited && visit.level === level.id) filmMax += visit.roll;
      usePhotoUI.getState().set({ slots: [], selected: null, mode: 'idle', film: filmMax, filmMax, unlimitedFilm: unlimited, canUndo: false, zoom: 1 });

      // Lenses: everything this save owns + whatever this world introduces.
      const save = activeSave();
      const owned = (save?.owned ?? []).filter((o) => o.startsWith('lens:')).map((o) => o.slice(5) as LensId);
      const fresh = (level.lenses ?? []).filter((l) => !owned.includes(l));
      const unlocked = [...new Set<LensId>(['standard', ...owned, ...(level.lenses ?? [])])];
      const cur = usePhotoUI.getState().lens;
      usePhotoUI.setState({ unlockedLenses: unlocked, lens: fresh[0] ?? (unlocked.includes(cur) ? cur : 'standard') });
      // Only for the level actually being entered: the epoch bump of a level
      // switch briefly re-runs this effect for the outgoing level.
      if (fresh.length && save && useGame.getState().levelId === level.id) {
        useSave.getState().update((s) => ({ owned: [...new Set([...s.owned, ...fresh.map((l) => `lens:${l}`)])] }));
        fresh.forEach((l, i) => timers.push(window.setTimeout(() => toast('unlock', `New lens: ${LENSES[l].name}!`, `${LENSES[l].desc} (C para magpalit)`), 2500 + i * 1200)));
      }
    }

    return () => {
      cancelled = true;
      world.group.visible = true;
      timers.forEach((id) => window.clearTimeout(id));
      world.clear();
      world.detachPhysics();
      session.disposeAll();
    };
  }, [level, physics, rapier, epoch, gl, scene, camera]);

  useEffect(() => {
    const g = GRAPHICS[graphics];
    world.setOutlines(g.outlines);
    world.setShadows(g.shadows);
  }, [graphics]);

  return <primitive object={world.group} />;
}
