/** Level Complete: stars pop in, time & photos used, rewards count up. */
import { animate, motion } from 'framer-motion';
import { BookOpen, Bus, Camera, Coins, RotateCcw, Sparkles, Star, Timer, ArrowRight } from 'lucide-react';
import { pageFor } from '@/game/story';
import { useEffect, useState } from 'react';
import { formatTime } from '@/engine/levelClock';
import { useGame } from '@/store/gameStore';
import { restartLevel } from '@/photo/actions';
import { getLevel } from '@/levels/registry';
import { sfx } from '@/audio/sfx';
import { Backdrop, Banderitas, MenuButton, MenuCard } from '../kit';
import { backToPlaza, rideToWorld } from './PauseMenu';
import { STR } from '@/i18n/strings';
import { WORLDS } from '@/game/worlds';
import { levelRecord, useSave } from '@/store/saveStore';
import { worldUnlocked } from '../lobby/LobbyPanels';

/** The campaign world after `levelId`, if it is built and now unlocked. */
function nextWorld(levelId: string) {
  const i = WORLDS.findIndex((w) => w.levelId === levelId);
  const next = i >= 0 ? WORLDS[i + 1] : undefined;
  if (!next?.levelId) return undefined;
  const s = useSave.getState();
  const save = s.active !== null ? s.slots[s.active] : null;
  return worldUnlocked(next, (id) => !!save && levelRecord(save, id).completed) ? next : undefined;
}

function CountUp({ to, prefix = '' }: { to: number; prefix?: string }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const c = animate(0, to, { duration: 1.2, delay: 1.3, ease: 'easeOut', onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [to]);
  return (
    <span>
      {prefix}
      {v}
    </span>
  );
}

export function LevelComplete() {
  const result = useGame((s) => s.result);
  useEffect(() => {
    if (!result) return;
    const ts = [0, 1, 2].filter((i) => i < result.stars).map((i) => window.setTimeout(sfx.pickup, 500 + i * 300));
    return () => ts.forEach(clearTimeout);
  }, [result]);
  if (!result) return null;
  const page = result.storyPage ? pageFor(result.storyPage) : undefined;
  const level = getLevel(result.levelId);
  const next = nextWorld(result.levelId);

  return (
    <Backdrop dim={0.5}>
      <Banderitas count={20} className="absolute inset-x-6 top-0" />
      <MenuCard title={STR.complete.title} subtitle={level.name} width="w-[min(94vw,520px)] short:w-[min(96vw,880px)]">
        {/* Short (landscape phone) screens: results left, buttons right, so nothing hides below the fold. */}
        <div className="short:grid short:grid-cols-[minmax(0,1fr)_280px] short:items-start short:gap-4">
        <div>
        <div className="my-2 flex justify-center gap-3">
          {[0, 1, 2].map((i) => (
            <motion.div key={i} initial={{ scale: 0, rotate: -90 }} animate={{ scale: i < result.stars ? 1 : 0.8, rotate: 0 }} transition={{ delay: 0.5 + i * 0.3, type: 'spring', stiffness: 260, damping: 12 }}>
              <Star className={`h-16 w-16 short:h-11 short:w-11 drop-shadow-[0_4px_0_#2a1f1a] ${i < result.stars ? 'text-jeep-yellow' : 'text-ink/20'}`} fill="currentColor" strokeWidth={1.5} />
            </motion.div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 font-display text-lg font-bold">
          <div className="flex items-center gap-2 rounded-2xl bg-ink/5 px-3 py-2">
            <Timer className="h-5 w-5 text-jeep-blue" /> {formatTime(result.time)}
            {result.newBest && <span className="rounded-full bg-jeep-red px-2 text-xs text-white">{STR.complete.best}</span>}
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-ink/5 px-3 py-2">
            <Camera className="h-5 w-5 text-jeep-red" /> {STR.complete.photos(result.photosUsed)}
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-jeep-yellow/30 px-3 py-2">
            <Coins className="h-5 w-5 text-sunset" /> <CountUp to={result.piso} prefix="+₱" />
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-jeep-blue/15 px-3 py-2">
            <Sparkles className="h-5 w-5 text-jeep-blue" /> <CountUp to={result.liwanag} prefix="+" /> Liwanag
          </div>
        </div>
        {result.challenges && result.challenges.length > 0 && (
          <div className="mt-2 rounded-2xl bg-ink/5 p-2">
            <p className="mb-1 text-center font-display text-sm font-bold text-narra">{STR.complete.challenges}</p>
            {result.challenges.map((c, i) => (
              <motion.p
                key={c.title}
                className={`flex items-center gap-1.5 text-sm font-bold ${c.ever ? '' : 'opacity-50'}`}
                initial={{ x: -10, opacity: 0 }}
                animate={{ x: 0, opacity: c.ever ? 1 : 0.5 }}
                transition={{ delay: 1.4 + i * 0.15 }}
              >
                <Star className={`h-4 w-4 ${c.ever ? 'text-jeep-yellow' : 'text-ink/25'}`} fill="currentColor" />
                {c.title}
                {c.done && <span className="rounded-full bg-rice px-1.5 text-[10px] text-white">{STR.complete.now}</span>}
              </motion.p>
            ))}
          </div>
        )}
        {page && (
          <motion.div className="mt-2 rounded-2xl border-4 border-narra/40 bg-[#fff6e0] p-3" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 1.8 }}>
            <p className="flex items-center gap-1 font-display text-sm font-extrabold text-narra">
              <BookOpen className="h-4 w-4" /> Bagong pahina ng album · {page.title}
            </p>
            <p className="text-xs font-bold text-jeep-blue">Napalaya: {page.spirit}</p>
            <p className="mt-0.5 text-xs italic leading-snug">{page.text}</p>
          </motion.div>
        )}
        <p className="mt-1 text-center text-xs opacity-70">{STR.complete.starRules()}</p>
        </div>
        <div className="mt-4 flex flex-col gap-2 short:sticky short:top-0 short:mt-2">
          {result.ending ? (
            <MenuButton variant="primary" icon={<ArrowRight className="h-6 w-6" />} label={STR.complete.continue} hint="Ang wakas ng kuwento..." onClick={() => useGame.getState().go('ending')} />
          ) : (
            <>
              {next?.levelId && (
                <MenuButton
                  variant="primary"
                  icon={<ArrowRight className="h-6 w-6" />}
                  label={STR.complete.nextWorld}
                  hint={STR.complete.nextWorldHint(next.number, next.name)}
                  onClick={() => rideToWorld(next.levelId!)}
                />
              )}
              <MenuButton variant={next ? undefined : 'primary'} icon={<Bus className="h-6 w-6" />} label={STR.complete.toLobby} hint={STR.lobby.backToPlaza} onClick={backToPlaza} />
            </>
          )}
          <MenuButton
            icon={<RotateCcw className="h-6 w-6" />}
            label={STR.complete.retry}
            onClick={() => {
              useGame.getState().setResult(null);
              restartLevel();
              useGame.getState().setStarted(false);
            }}
          />
        </div>
        </div>
      </MenuCard>
    </Backdrop>
  );
}
