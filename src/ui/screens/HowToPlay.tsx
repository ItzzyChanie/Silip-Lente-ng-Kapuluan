/**
 * "Paano Maglaro" (How to Play): a page-by-page guide reachable from the title
 * screen and the main menu. The story, the problem to solve, how Lola's camera
 * works, how to finish a world, what you earn, controls and where to get help.
 */
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useGame } from '@/store/gameStore';
import { Backdrop, MenuCard } from '../kit';
import { TarsiIcon } from '../Tarsi';
import { STR } from '@/i18n/strings';
import { input } from '@/engine/input';

interface Page {
  icon: string;
  title: string;
  lines: string[];
  /** Optional big "picture" made of step cards. */
  steps?: [string, string][];
}

const PAGES: Page[] = [
  {
    icon: '📖',
    title: 'Ang Kuwento',
    lines: [
      'Si Lola Remy ay isang litratista noong kabataan niya. Nalakbay niya ang buong kapuluan gamit ang isang mahiwagang kamera.',
      'Nakakalat na ang mga litrato niya sa iba\'t ibang lugar ng Pilipinas, at may mga espiritung nakakulong sa loob ng mga ito.',
      'Ibinigay sa iyo ni Lola ang kamera. Kasama mo si Tarsi, isang maliit na tarsier, sa paglalakbay para ibalik ang bawat pahina ng album ni Lola.',
    ],
  },
  {
    icon: '🧩',
    title: 'Ang Problema',
    lines: [
      'Bawat lugar (Intramuros, Vigan, Banaue, Bohol, Mayon, Underground River, Boracay, Maynila) ay may mga NAWAWALANG bahagi: tulay, hagdan, fuente, daan...',
      'Hindi ka makakatuloy hangga\'t hindi mo naibabalik ang mga ito.',
      'Ang solusyon: ang kamera ni Lola! Ang anumang kinunan mo ng litrato ay nagiging TOTOO kapag inilagay mo ito sa mundo.',
    ],
  },
  {
    icon: '📷',
    title: 'Ang Kamera ni Lola',
    lines: ['Ganito gumagana ang kamera:'],
    steps: [
      ['1. Itaas', 'Hold Right Click para itaas ang kamera.'],
      ['2. Kumuha', 'Left Click para kunan ang nakikita mo (tulay, hagdan, puno...).'],
      ['3. Hawakan', 'Pindutin ang 1–5 para hawakan ang isang litrato.'],
      ['4. Ilagay', 'Humarap sa lugar at Left Click: ang laman ng litrato ay nagiging totoo doon!'],
      ['5. Ulitin', 'Mali? Pindutin ang R para i-undo.'],
      ['Lumang Larawan', 'May mga poster, postcard at lumang litrato sa mundo. Pindutin ang E para kunin, tapos ilagay sa tamang lugar.'],
    ],
  },
  {
    icon: '🏁',
    title: 'Paano Tapusin ang Isang Lugar',
    lines: [
      'Tingnan ang Mission Tracker sa kaliwang itaas: doon ang susunod na gagawin, at kung saan ito (📍 pangalan + layo).',
      'Sundan ang haligi ng ilaw (beacon) at ang arrow sa gilid ng screen papunta sa layunin.',
      'Kausapin ang mga tao (E), kunan ang mga hinahanap, at ibalik ang mga nawawalang bahagi.',
      'Kapag tapos na ang pangunahing misyon, BUBUKAS ang Liwanag Portal (nagiging gintong bilog). Pumasok dito para matapos ang lugar.',
    ],
  },
  {
    icon: '🏆',
    title: 'Mga Gantimpala',
    lines: [
      '⭐ Stars: 1 sa pagtatapos, 2–3 kapag natapos mo ang mga Kuha Challenge (makikita sa Tab).',
      '₱ Piso: pambili ng skins, damit, frame at film sa Sari-sari Store at Photo Studio.',
      '💠 Liwanag: pang-upgrade ng kamera sa Workshop ni Lola (mas mahabang zoom, mas maraming film...).',
      '📔 Bawat lugar na natapos ay nagbabalik ng isang pahina ng album ni Lola at nagpapalaya ng isang espiritu. Nagbubukas din ito ng susunod na lugar.',
      '📜 Side missions: dagdag na Piso at kuwento tungkol sa lugar.',
    ],
  },
  {
    icon: '🎮',
    title: 'Mga Kontrol',
    lines: [],
    steps: input.touch ? STR.touchControlList : [...STR.controlList.map(([k, l]) => [k, l] as [string, string]), ['T', 'Hint shop ni Tarsi'], ['H', 'Gabay (guide book)'], ['M', 'Mapa'], ['Tab', 'Mission log']],
  },
  {
    icon: '🧭',
    title: 'Kapag Naligaw Ka',
    lines: [
      '🏷️ May malalaking pangalan sa ibabaw ng bawat lugar. Pareho ito sa sinasabi ng mga tao at ng mission.',
      '🗺️ M: ang mapa, may mga lugar, ikaw, at ang layunin. Puwede kang mag-fast travel sa mga tanawin na napuntahan mo na.',
      '📘 H: ang Gabay. Nandito ulit ang welcome, mga kontrol, mga layunin at mga landmark.',
      '🐒 T: buksan ang hint shop ni Tarsi. Ang basic hint ay 1 Liwanag; ang sunod-sunod na advanced na gabay ay 5 Liwanag.',
      '🏃 Nasa lobby (Plaza Silip) ka sa simula. Sumakay ng jeep sa Jeepney Terminal para pumunta sa unang lugar: Intramuros!',
    ],
  },
];

export function HowToPlay() {
  const go = useGame((s) => s.go);
  const back = useGame((s) => s.returnTo);
  const [i, setI] = useState(0);
  const page = PAGES[i];
  const leave = () => go(back === 'title' ? 'title' : 'menu');
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'ArrowRight' || e.code === 'KeyD') setI((x) => Math.min(PAGES.length - 1, x + 1));
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') setI((x) => Math.max(0, x - 1));
      if (e.code === 'Escape') leave();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  // A new page starts at its top.
  useEffect(() => {
    document.querySelector('[data-howto-page]')?.closest('.overflow-y-auto')?.scrollTo({ top: 0 });
  }, [i]);
  const nav = (
          <div className="flex items-center justify-between">
            <button className="btn-ghost flex items-center gap-1 disabled:opacity-30" disabled={i === 0} onClick={() => setI(i - 1)}>
              <ArrowLeft className="h-5 w-5" /> Bumalik
            </button>
            <div className="flex gap-1.5">
              {PAGES.map((p, k) => (
                <button key={p.title} className={`h-3 w-3 rounded-full border-2 border-ink ${k === i ? 'bg-jeep-yellow' : 'bg-white'}`} onClick={() => setI(k)} aria-label={p.title} />
              ))}
            </div>
            {i < PAGES.length - 1 ? (
              <button className="btn btn-primary flex items-center gap-1" onClick={() => setI(i + 1)}>
                Susunod <ArrowRight className="h-5 w-5" />
              </button>
            ) : (
              <button className="btn btn-primary" onClick={leave}>
                Tara na!
              </button>
            )}
          </div>
  );
  return (
    <Backdrop dim={0.35}>
      <MenuCard title="Paano Maglaro" subtitle={`${i + 1} / ${PAGES.length}`} onBack={leave} width="w-[min(96vw,760px)]" footer={nav}>
        <AnimatePresence mode="wait">
          <motion.div key={i} data-howto-page initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }} className="min-h-[330px] text-left short:min-h-0">
            <p className="flex items-center gap-2 font-display text-3xl font-extrabold text-jeep-red short:text-xl">
              <span className="text-4xl short:text-2xl">{page.icon}</span> {page.title}
            </p>
            <div className="mt-3 space-y-2 short:mt-1.5 short:space-y-1">
              {page.lines.map((l) => (
                <p key={l} className="leading-snug short:text-sm">
                  {l}
                </p>
              ))}
            </div>
            {page.steps && (
              <div className="mt-3 grid grid-cols-2 gap-2 short:mt-1.5 short:grid-cols-3 short:gap-1">
                {page.steps.map(([k, t]) => (
                  <div key={k + t} className="flex items-start gap-2 rounded-2xl border-2 border-ink/20 bg-white p-2 text-sm short:items-center short:gap-1.5 short:rounded-xl short:p-1 short:text-xs">
                    <span className="keycap shrink-0">{k}</span>
                    <span>{t}</span>
                  </div>
                ))}
              </div>
            )}
            {i === 0 && (
              <div className="mt-4 flex items-center gap-2">
                <TarsiIcon size={64} />
                <p className="rounded-2xl bg-jeep-yellow/30 px-3 py-2 text-sm font-bold">Eeek! Ako si Tarsi. Tutulungan kita sa buong biyahe!</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </MenuCard>
    </Backdrop>
  );
}
