/** Main menu: Continue, New Game, Load, Settings, Album, Credits, Quit to title. */
import { BookImage, FolderOpen, GraduationCap, Home, Info, Play, PlusCircle, Settings } from 'lucide-react';
import { useGame } from '@/store/gameStore';
import { useSave } from '@/store/saveStore';
import { DIFFICULTIES } from '@/game/difficulty';
import { MenuButton, MenuCard, Backdrop } from '../kit';
import { STR } from '@/i18n/strings';
import { formatPlayTime } from './saveFormat';
import logoUrl from '@/logo/silip-logo.png';

export function startSave(slot: number) {
  const save = useSave.getState();
  if (!save.load(slot)) return;
  useGame.getState().startLevel('lobby');
}

export function MainMenu() {
  const go = useGame((s) => s.go);
  const slots = useSave((s) => s.slots);
  const last = useSave((s) => s.lastPlayed);
  const cont = last !== null ? slots[last] : null;
  const anySave = slots.some(Boolean);

  return (
    <Backdrop dim={0.25}>
      <div className="flex w-full max-w-5xl items-center justify-between gap-6 px-6">
        <div className="hidden flex-col md:flex">
          <img src={logoUrl} alt="SILIP logo" className="h-56 w-56 object-contain" />
        </div>
        <MenuCard width="w-[min(94vw,400px)]">
          <div className="flex flex-col gap-2.5">
            {cont && (
              <MenuButton
                variant="primary"
                icon={<Play className="h-6 w-6" />}
                label={STR.menu.continue}
                hint={`${cont.name} · ${DIFFICULTIES[cont.difficulty].name} · ${formatPlayTime(cont.playTime)}`}
                onClick={() => startSave(last!)}
              />
            )}
            <MenuButton variant={cont ? 'secondary' : 'primary'} icon={<PlusCircle className="h-6 w-6" />} label={STR.menu.newGame} onClick={() => go('newGame')} />
            <MenuButton icon={<GraduationCap className="h-6 w-6" />} label="Paano Maglaro (How to Play)" hint="Kuwento, kamera, misyon at gantimpala" onClick={() => go('howto', 'menu')} />
            <MenuButton icon={<FolderOpen className="h-6 w-6" />} label={STR.menu.load} disabled={!anySave} onClick={() => go('load')} />
            <MenuButton icon={<Settings className="h-6 w-6" />} label={STR.menu.settings} onClick={() => go('settings', 'menu')} />
            <MenuButton icon={<BookImage className="h-6 w-6" />} label={STR.menu.album} disabled={!cont} onClick={() => go('album', 'menu')} />
            <MenuButton icon={<Info className="h-6 w-6" />} label={STR.menu.credits} onClick={() => go('credits')} />
            <MenuButton icon={<Home className="h-6 w-6" />} label={STR.menu.quit} onClick={() => go('title')} />
          </div>
        </MenuCard>
      </div>
    </Backdrop>
  );
}
