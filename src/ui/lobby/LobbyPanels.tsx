/**
 * Hub building panels: Jeepney Terminal (level select), Simbahan (story recap
 * & saves), Sari-sari Store, Photo Studio, Lola's Workshop and the Bulletin
 * Board. Closing a panel re-captures the mouse.
 */
import { AnimatePresence } from 'framer-motion';
import { BookOpen, Lock, Save, Star } from 'lucide-react';
import { input } from '@/engine/input';
import { useGame } from '@/store/gameStore';
import { useLobby } from '@/store/lobbyStore';
import { levelRecord, useSave } from '@/store/saveStore';
import { WORLDS, type WorldInfo } from '@/game/worlds';
import { sfx, unlockAudio } from '@/audio/sfx';
import { Backdrop, MenuButton, MenuCard, ScrollArea } from '../kit';
import { STR } from '@/i18n/strings';
import { formatPlayTime, totalStars } from '../screens/saveFormat';
import { BoardPanel } from './BoardPanel';
import { STORY_PAGES } from '@/game/story';
import { StorePanel } from './StorePanel';
import { StudioPanel } from './StudioPanel';
import { WorkshopPanel } from './WorkshopPanel';

function closePanel() {
  useLobby.getState().close();
  unlockAudio();
  input.requestLock();
}

export function worldUnlocked(w: WorldInfo, completed: (id: string) => boolean) {
  if (!w.levelId) return false;
  if (!w.requires) return true;
  const req = WORLDS.find((x) => x.id === w.requires);
  return !!req?.levelId && completed(req.levelId);
}

function TerminalPanel() {
  const save = useSave((s) => (s.active !== null ? s.slots[s.active] : null));
  const completed = (id: string) => !!save && levelRecord(save, id).completed;
  return (
    <MenuCard title={STR.lobby.terminalTitle} subtitle={STR.lobby.terminalSub} onBack={closePanel} width="w-[min(96vw,760px)]">
      <ScrollArea className="grid max-h-[62vh] grid-cols-1 gap-2 p-1 sm:grid-cols-2 short:max-h-none short:grid-cols-3 short:gap-1.5">
        {WORLDS.map((w) => {
          const open = worldUnlocked(w, completed);
          const rec = save && w.levelId ? levelRecord(save, w.levelId) : null;
          return (
            <button
              key={w.id}
              data-nav
              disabled={!open}
              onMouseEnter={(e) => open && e.currentTarget.focus()}
              onClick={() => {
                if (!open || !w.levelId) return;
                sfx.click();
                useLobby.getState().startRide(w.levelId);
              }}
              className="relative overflow-hidden rounded-2xl border-4 border-ink/70 bg-white p-3 text-left shadow-chunky short:border-[3px] short:p-2 transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-jeep-blue disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
            >
              <div className="absolute inset-y-0 left-0 w-2" style={{ background: w.color }} />
              <div className="flex items-start justify-between gap-2 pl-2">
                <div>
                  <p className="font-display text-xs font-bold uppercase tracking-wide opacity-60">
                    {w.number ? `World ${w.number} · ${w.region}` : w.region}
                  </p>
                  <p className="font-display text-lg font-extrabold leading-tight short:text-base">{w.name}</p>
                  <p className="text-xs leading-snug short:text-[11px] short:leading-tight">{w.blurb}</p>
                  <p className="mt-1 text-[11px] font-bold text-jeep-blue">Lens: {w.lens}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {open ? (
                    <div className="flex">
                      {[0, 1, 2].map((i) => (
                        <Star key={i} className={`h-4 w-4 ${rec && i < rec.stars ? 'text-jeep-yellow' : 'text-ink/20'}`} fill="currentColor" />
                      ))}
                    </div>
                  ) : (
                    <span className="flex items-center gap-1 rounded-full bg-ink/10 px-2 text-xs font-bold">
                      <Lock className="h-3 w-3" /> {w.levelId ? STR.lobby.locked : STR.lobby.soon}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </ScrollArea>
    </MenuCard>
  );
}

function ChurchPanel() {
  const save = useSave((s) => (s.active !== null ? s.slots[s.active] : null));
  const pages = save?.storyPages.length ?? 0;
  return (
    <MenuCard title={STR.lobby.churchTitle} subtitle="Lola Remy" onBack={closePanel}>
      <div className="rounded-2xl bg-ink/5 p-3 text-sm leading-relaxed short:p-2 short:text-xs short:leading-snug">
        <p className="font-display font-bold text-narra">
          <BookOpen className="mr-1 inline h-4 w-4" /> {STR.lobby.storySoFar}
        </p>
        {STR.story.recap.map((t, i) => (
          <p key={i} className="mt-1 italic">
            {t}
          </p>
        ))}
      </div>
      <ScrollArea className="mt-2 max-h-48 rounded-2xl bg-[#fff6e0] p-3 text-sm short:max-h-none short:p-2">
        <div data-album-pages>
        <p className="font-display font-bold text-narra">Mga pahina ng album: {pages}/{STORY_PAGES.length}</p>
        {STORY_PAGES.filter((p) => save?.storyPages.includes(p.levelId)).map((p) => (
          <div key={p.levelId} className="mt-1.5">
            <p className="font-display text-xs font-extrabold">
              {p.title} · <span className="text-jeep-blue">{p.spirit}</span>
            </p>
            <p className="text-xs italic leading-snug">{p.text}</p>
          </div>
        ))}
        {pages === 0 && <p className="text-xs italic opacity-70">Wala pa. Tapusin ang unang biyahe para maibalik ang unang pahina!</p>}
        </div>
      </ScrollArea>
      {save && (
        <div className="mt-3 flex items-center justify-between rounded-2xl bg-jeep-yellow/25 p-3 font-display font-bold short:mt-2 short:p-2 short:text-sm">
          <span>
            {save.name} · <Star className="inline h-4 w-4 text-jeep-yellow" fill="currentColor" /> {totalStars(save)} · ₱{save.piso} · {formatPlayTime(save.playTime)}
          </span>
        </div>
      )}
      <div className="mt-3 flex flex-col gap-2 short:mt-2 short:grid short:grid-cols-2">
        <MenuButton
          variant="primary"
          icon={<Save className="h-6 w-6" />}
          label={STR.lobby.saveNow}
          onClick={() => {
            useSave.getState().update(() => ({}));
            sfx.pickup();
          }}
        />
        <MenuButton
          label={STR.lobby.manageSaves}
          onClick={() => {
            useLobby.getState().close();
            useGame.getState().go('load');
          }}
        />
      </div>
    </MenuCard>
  );
}

export function LobbyPanels() {
  const panel = useLobby((s) => s.panel);
  return (
    <AnimatePresence>
      {panel && (
        <Backdrop key={panel} dim={0.45}>
          {panel === 'terminal' && <TerminalPanel />}
          {panel === 'church' && <ChurchPanel />}
          {panel === 'store' && <StorePanel onClose={closePanel} />}
          {panel === 'studio' && <StudioPanel onClose={closePanel} />}
          {panel === 'workshop' && <WorkshopPanel onClose={closePanel} />}
          {panel === 'board' && <BoardPanel onClose={closePanel} />}
        </Backdrop>
      )}
    </AnimatePresence>
  );
}

export function useBlockingOverlay() {
  const panel = useLobby((s) => s.panel);
  const ride = useLobby((s) => s.ride);
  return panel !== null || ride !== null;
}
