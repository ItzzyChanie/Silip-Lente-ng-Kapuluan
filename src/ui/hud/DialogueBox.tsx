/** Dialogue box: portrait, name plate, typewriter text and numbered choices. */
import { AnimatePresence, motion } from 'framer-motion';
import { useDialogue } from '@/game/dialogue';
import { useTypewriter } from '@/game/DialogueController';
import { TarsiIcon } from '../Tarsi';
import { PHONE_CLEAR, TABLET, useHudUnzoom, useTabletScale, useTouchHudZoom } from './TouchControls';
import { usePhotoUI } from '@/store/photoStore';
import { input } from '@/engine/input';

export function DialogueBox() {
  // Phones: keep dialogue a bit bigger than the rest of the small HUD.
  const unzoom = useHudUnzoom(0.8);
  // Tablets: the bigger touch buttons reach higher, so the box sits above them.
  const k = useTabletScale();
  const scale = Math.max(useTouchHudZoom(), 0.8);
  // Phones: no room above the buttons, so the box narrows to the band between the joystick and them.
  // Tablets with the camera up: the shutter and zoom buttons reach higher still, so the lifted box also narrows.
  const photoMode = usePhotoUI((s) => s.mode !== 'idle');
  const lift = k
    ? {
        bottom: Math.round(((TABLET.clusterTop + 16) * k) / scale),
        ...(photoMode && {
          left: Math.round(((TABLET.stick.x + TABLET.stick.r) * k + 10) / scale),
          right: Math.round(((TABLET.zoomIn[0] + TABLET.zoomIn[2] / 2) * k + 10) / scale),
          width: 'auto',
          maxWidth: 720,
        }),
      }
    : input.touch
      ? { left: Math.round(PHONE_CLEAR.left / scale), right: Math.round((photoMode ? PHONE_CLEAR.rightPhoto : PHONE_CLEAR.right) / scale), width: 'auto', maxWidth: 720 }
      : undefined;
  const script = useDialogue((s) => s.script);
  const nodeId = useDialogue((s) => s.nodeId);
  const shown = useTypewriter((s) => s.shown);
  const node = script?.nodes.find((n) => n.id === nodeId);
  const done = node ? shown >= node.text.length : false;

  return (
    <AnimatePresence>
      {node && (
        <motion.div
          key="dialogue"
          className="absolute bottom-24 left-0 right-0 z-30 mx-auto w-[min(94vw,720px)]"
          style={{ ...unzoom, ...lift }}
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        >
          <div className="relative flex gap-4 rounded-3xl border-4 border-ink/80 bg-capiz/95 p-4 shadow-chunky">
            <div className="flex w-20 shrink-0 flex-col items-center">
              {node.speaker === 'Tarsi' ? (
                <TarsiIcon size={76} hop={false} />
              ) : (
                <div className="flex h-[72px] w-[72px] items-center justify-center rounded-2xl border-4 border-ink/80 font-display text-3xl font-extrabold text-white shadow-chunky" style={{ background: node.color ?? '#2f6fdb' }}>
                  {node.speaker.split(' ').map((w) => w[0]).join('').slice(0, 2)}
                </div>
              )}
            </div>
            <div className="min-h-[96px] flex-1">
              <p className="mb-1 w-fit rounded-full px-3 font-display font-extrabold text-white" style={{ background: node.color ?? '#2f6fdb' }}>
                {node.speaker}
              </p>
              <p className="font-display text-lg font-semibold leading-snug">
                {node.text.slice(0, shown)}
                <span className="opacity-0">{node.text.slice(shown)}</span>
              </p>
              {done && node.choices && (
                <div className="mt-2 flex flex-col gap-1.5">
                  {node.choices.map((c, i) => (
                    <motion.button
                      key={i}
                      initial={{ x: -10, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: i * 0.06 }}
                      className="pointer-events-auto flex items-center gap-2 rounded-xl border-2 border-ink/60 bg-white px-3 py-1 text-left font-display font-bold hover:bg-jeep-yellow"
                      onClick={() => useDialogue.getState().choose(i)}
                    >
                      <span className="keycap">{i + 1}</span> {c.text}
                    </motion.button>
                  ))}
                </div>
              )}
            </div>
            {done && !node.choices && (
              <motion.span className="absolute bottom-2 right-4 font-display text-xl text-jeep-red" animate={{ y: [0, 4, 0] }} transition={{ duration: 0.8, repeat: Infinity }}>
                ▼
              </motion.span>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
