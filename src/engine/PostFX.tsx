/**
 * Post-processing stack (Medium/High presets): bloom for glowing lamps & parols,
 * neutral tone mapping, a soft vignette and SMAA anti-aliasing.
 */
import { Bloom, EffectComposer, HueSaturation, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { GRAPHICS, type GraphicsPreset } from './graphics';

export function PostFX({ preset }: { preset: GraphicsPreset }) {
  const g = GRAPHICS[preset];
  if (!g.postfx) return null;
  // Keyed by preset so the pass chain is rebuilt cleanly when quality changes.
  return (
    <EffectComposer key={preset} multisampling={0} enableNormalPass={false}>
      <Bloom mipmapBlur intensity={g.bloom ? 0.7 : 0} luminanceThreshold={0.92} luminanceSmoothing={0.15} radius={0.7} />
      <Vignette offset={0.32} darkness={0.42} />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <HueSaturation saturation={0.12} />
      <SMAA />
    </EffectComposer>
  );
}
