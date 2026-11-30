/** Floating pop-up text at world positions ("+50 ₱", "Tarsi found!"). */
import { Html } from '@react-three/drei';
import { useHud } from '@/store/hudStore';

export function WorldPopups() {
  const popups = useHud((s) => s.popups);
  return (
    <>
      {popups.map((p) => (
        <Html key={p.id} position={p.pos} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div
            className="animate-[floatUp_1.5s_ease-out_forwards] whitespace-nowrap font-display text-2xl font-extrabold [-webkit-text-stroke:3px_#2a1f1a] [paint-order:stroke_fill]"
            style={{ color: p.color }}
          >
            {p.text}
          </div>
        </Html>
      ))}
    </>
  );
}
