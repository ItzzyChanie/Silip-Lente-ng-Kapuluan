/**
 * Dev Model Viewer (open the game with ?viewer): every building/prop on a
 * turntable over a 1 m grid, to inspect roofs, gables and closed walls from
 * all angles. ←/→ (or N/P) switch models, Space pauses the turntable.
 * ?viewer=<name>&yaw=<deg>&pitch=<deg> shows one model at a fixed angle
 * (used by scripts/model-viewer-shots.mjs).
 */
import { useEffect, useMemo, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { ModelBuilder } from '@/art/builder';
import { meshFrom } from '@/art/meshFrom';
import * as houses from '@/models/houses';
import * as lobby from '@/models/lobbyBuildings';
import * as world from '@/models/worldProps';
import * as country from '@/models/countryside';
import * as church from '@/models/church';
import * as heritage from '@/models/heritage';
import * as colonial from '@/models/colonial';
import * as town from '@/models/colonialTown';
import * as street from '@/models/streetProps';
import * as veh from '@/models/streetVehicles';
import { buildJeepney } from '@/models/jeepney';
import { buildTricycle, buildBangka } from '@/models/vehicles';
import { addOccupants } from '@/life/Traffic';

type Entry = [string, (b: ModelBuilder) => void];

export const MODELS: Entry[] = [
  ['Bahay Kubo', (b) => houses.buildBahayKubo(b, 1)],
  ['Concrete House (GI roof)', (b) => houses.buildConcreteHouse(b, 2, 2)],
  ['Bahay na Bato', (b) => houses.buildBahayNaBato(b, 1)],
  ['Apartment', (b) => houses.buildApartment(b, 1)],
  ['Barangay Hall', houses.buildBarangayHall],
  ['Chapel', houses.buildChapel],
  ['School', (b) => houses.buildSchool(b, 3)],
  ['Gas Stop', houses.buildGasStop],
  ['Lookout Tower', (b) => houses.buildLookoutTower(b)],
  ['Simbahan (lobby)', church.buildChurch],
  ['Workshop', lobby.buildWorkshop],
  ['Photo Studio', lobby.buildStudio],
  ['Gallery', lobby.buildGallery],
  ['Jeepney Terminal', lobby.buildTerminal],
  ['Bulletin Board', lobby.buildBulletinBoard],
  ['Manila Cathedral', colonial.buildManilaCathedral],
  ['San Agustin', colonial.buildSanAgustin],
  ['Belfry', (b) => colonial.buildBelfry(b)],
  ['Cloister', (b) => colonial.buildCloister(b, 22)],
  ['Ayuntamiento', colonial.buildAyuntamiento],
  ['Colegio', (b) => colonial.buildColegio(b, 26)],
  ['Puerta Real', (b) => colonial.buildPuerta(b)],
  ['Fort Gate', colonial.buildFortGate],
  ['Rizal Shrine', colonial.buildRizalShrine],
  ['Garita', colonial.buildGarita],
  ['Row Houses', (b) => town.buildRowHouses(b, 30, 10, 4)],
  ['Palacio del Gobernador', (b) => town.buildPalacio(b, 30, 16)],
  ['Museo de Intramuros', (b) => town.buildMuseo(b)],
  ['Casa Manila', (b) => town.buildCasaManila(b, 13, 8)],
  ['Row House (Vigan)', (b) => heritage.buildRowHouse(b)],
  ['Stone Bridge', (b) => heritage.buildStoneBridge(b)],
  ['Fiesta Stage', heritage.buildFiestaStage],
  ['Ranger Hut', country.buildRangerHut],
  ['Kamalig', (b) => world.buildKamalig(b)],
  ['Evacuation Hall', world.buildEvacHall],
  ['Lifeguard Tower', world.buildLifeguardTower],
  ['Arko', world.buildArko],
  ['Belen', (b) => street.buildBelen(b)],
  ['Waiting Shed', street.buildWaitingShed],
  ['Market Stall', (b) => street.buildMarketStall(b, 'fruit', 1)],
  ['Jeepney (with people)', (b) => { buildJeepney(b); addOccupants(b, 'jeepney', 1); }],
  ['Tricycle (with people)', (b) => { buildTricycle(b); addOccupants(b, 'tricycle', 0); }],
  ['Bus (with people)', (b) => { veh.buildBus(b, 0); addOccupants(b, 'bus', 0); }],
  ['Car (with driver)', (b) => { veh.buildCar(b, 0xd8453a); addOccupants(b, 'car', 1); }],
  ['Bangka', buildBangka],
];

function Turntable({ index, spin, yaw, pitch }: { index: number; spin: boolean; yaw: number | null; pitch: number }) {
  const model = useMemo(() => meshFrom(MODELS[index][1]), [index]);
  const camera = useThree((s) => s.camera);
  const box = useMemo(() => new THREE.Box3().setFromObject(model), [model]);
  useEffect(() => {
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    model.position.set(-c.x, -box.min.y, -c.z);
    const r = Math.max(size.x, size.y, size.z) * 1.25 + 2;
    const p = THREE.MathUtils.degToRad(pitch);
    camera.position.set(0, size.y / 2 + Math.sin(p) * r, Math.cos(p) * r);
    camera.lookAt(0, size.y / 2, 0);
  }, [model, box, camera, pitch]);
  const pivot = useMemo(() => new THREE.Group(), []);
  useEffect(() => {
    pivot.add(model);
    return () => {
      pivot.remove(model);
    };
  }, [pivot, model]);
  useFrame((_, dt) => {
    if (yaw !== null) pivot.rotation.y = THREE.MathUtils.degToRad(yaw);
    else if (spin) pivot.rotation.y += dt * 0.5;
  });
  return <primitive object={pivot} />;
}

export function ModelViewer() {
  const params = new URLSearchParams(location.search);
  const want = params.get('viewer');
  const start = Math.max(0, MODELS.findIndex(([n]) => n === want));
  const yawP = params.get('yaw');
  const [index, setIndex] = useState(start);
  const [spin, setSpin] = useState(true);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'ArrowRight' || e.code === 'KeyN') setIndex((i) => (i + 1) % MODELS.length);
      if (e.code === 'ArrowLeft' || e.code === 'KeyP') setIndex((i) => (i + MODELS.length - 1) % MODELS.length);
      if (e.code === 'Space') setSpin((s) => !s);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <div className="relative h-full w-full bg-[#cfe8f4]">
      <Canvas camera={{ fov: 40, near: 0.1, far: 2000 }} shadows>
        <ambientLight intensity={0.8} />
        <directionalLight position={[30, 50, 20]} intensity={1.6} castShadow />
        <hemisphereLight args={[0xffffff, 0x88aa66, 0.5]} />
        <gridHelper args={[120, 120, 0x6a8aa0, 0xa8c0d0]} />
        <Turntable index={index} spin={spin} yaw={yawP === null ? null : +yawP} pitch={+(params.get('pitch') ?? 18)} />
      </Canvas>
      <div className="absolute left-3 top-3 rounded-xl bg-white/90 px-3 py-2 font-display font-bold">
        {index + 1}/{MODELS.length}: {MODELS[index][0]}
        <p className="text-xs font-normal">←/→ model · Space pause turntable</p>
      </div>
    </div>
  );
}
