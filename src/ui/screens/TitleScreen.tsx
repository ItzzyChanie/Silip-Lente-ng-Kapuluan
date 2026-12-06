/** Animated title over the 3D plaza flyover: logo, banderitas, "Press any key". */
import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { useGame } from '@/store/gameStore';
import { unlockAudio, sfx } from '@/audio/sfx';
import { Banderitas } from '../kit';
import { STR } from '@/i18n/strings';
import logoUrl from '@/logo/silip-logo.png';
import { Download } from 'lucide-react';
import { NATIVE } from '@/platform';
import { input } from '@/engine/input';

/** Newest APK from the GitHub Releases built by .github/workflows/android.yml. */
const APK_URL = 'https://github.com/ItzzyChanie/Silip-Lente-ng-Kapuluan/releases/latest/download/silip.apk';
/** iPhones/iPads can't install APKs (iPadOS reports itself as a Mac with touch). */
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const SHOW_APK = !NATIVE && !IOS;

export function TitleScreen() {
  useEffect(() => {
    const go = (e?: Event) => {
      if (e && (e.target as HTMLElement | null)?.closest?.('[data-howto], [data-apk]')) return;
      unlockAudio();
      sfx.shutter();
      useGame.getState().go('menu');
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Backquote' || e.repeat) return;
      go();
    };
    const t = window.setTimeout(() => {
      window.addEventListener('keydown', onKey);
      window.addEventListener('pointerdown', go);
    }, 400);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', go);
    };
  }, []);

  return (
    <motion.div className="absolute inset-0 z-30 flex flex-col items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Banderitas count={22} className="absolute inset-x-4 top-0" />
      <motion.div initial={{ y: -40, scale: 0.8 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 12, delay: 0.2 }} className="flex flex-col items-center">
        <motion.div
          className="mb-2"
          animate={{ rotate: [-4, 4, -4] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <img src={logoUrl} alt="SILIP logo" className="h-44 w-44 object-contain sm:h-56 sm:w-56 short:h-36 short:w-36" />
        </motion.div>
      </motion.div>
      <motion.p
        className="absolute bottom-[12%] font-display text-2xl font-bold text-white drop-shadow-[0_3px_0_#2a1f1a] short:bottom-[21%] short:text-xl"
        animate={{ opacity: [0.35, 1, 0.35], scale: [1, 1.05, 1] }}
        transition={{ duration: 1.8, repeat: Infinity }}
      >
        {input.touch ? STR.tapToStart : STR.pressAnyKey}
      </motion.p>
      <button
        data-howto
        className="btn btn-primary absolute bottom-[4.5%] z-10 flex items-center gap-2 text-lg"
        onClick={() => {
          unlockAudio();
          sfx.select();
          useGame.getState().go('howto', 'title');
        }}
      >
        📖 Paano Maglaro? (How to Play)
      </button>
      {SHOW_APK && (
        <div data-apk className="absolute right-4 top-12 z-10 flex flex-col items-end gap-1 sm:right-6 sm:top-14">
          {/* Announcement, so PC players also learn there's a phone version. */}
          <span className="rounded-full border-2 border-ink/80 bg-jeep-red px-3 py-0.5 font-display text-sm font-extrabold text-white shadow-chunky">{STR.apkAvailable}</span>
          <a
            href={APK_URL}
            // New tab: the game tab stays on the title screen while the APK downloads.
            target="_blank"
            rel="noopener noreferrer"
            className="btn flex items-center gap-2 bg-jeep-yellow text-base short:text-sm"
            onClick={() => {
              unlockAudio();
              sfx.select();
            }}
          >
            <Download className="h-5 w-5" /> {STR.apkDownload}
          </a>
          {/* Short (phone) screens: wrap onto two narrow lines so it stays clear of the logo. */}
          <span className="rounded-full bg-ink/60 px-2 py-0.5 text-[11px] font-bold text-white short:max-w-[14rem] short:rounded-xl short:text-right">{STR.apkNote}</span>
        </div>
      )}
      <p className="absolute bottom-3 text-xs text-white/80 drop-shadow">{STR.titleFooter}</p>
    </motion.div>
  );
}
