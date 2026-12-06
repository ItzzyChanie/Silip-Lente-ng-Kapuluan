/**
 * Settings (applied live): graphics, camera & mouse, audio, accessibility/HUD,
 * key bindings (rebindable) and difficulty (can only be lowered mid-game).
 */
import { useEffect, useState } from 'react';
import { Gamepad2, Keyboard, Monitor, Volume2, Accessibility, Compass } from 'lucide-react';
import { resetTutorials } from '@/game/tutorials';
import { toast } from '@/store/hudStore';
import { useGame } from '@/store/gameStore';
import { useSettings } from '@/store/settingsStore';
import { activeSave, useSave } from '@/store/saveStore';
import { ACTIONS, codeLabel, type Action } from '@/engine/bindings';
import type { GraphicsPreset } from '@/engine/graphics';
import { DIFFICULTIES, DIFFICULTY_ORDER } from '@/game/difficulty';
import { sfx } from '@/audio/sfx';
import { Backdrop, MenuCard, ScrollArea, Slider, Toggle } from '../kit';
import { STR } from '@/i18n/strings';

type Tab = 'graphics' | 'controls' | 'audio' | 'guide' | 'access' | 'keys';

export function SettingsScreen() {
  const { go, returnTo } = useGame();
  const [tab, setTab] = useState<Tab>('graphics');
  const back = () => go(returnTo);
  const tabs: [Tab, string, React.ReactNode][] = [
    ['graphics', STR.settings.graphics, <Monitor key="g" className="h-4 w-4" />],
    ['controls', STR.settings.controls, <Gamepad2 key="c" className="h-4 w-4" />],
    ['audio', STR.settings.audio, <Volume2 key="a" className="h-4 w-4" />],
    ['guide', 'Gabay & Oras', <Compass key="o" className="h-4 w-4" />],
    ['access', STR.settings.access, <Accessibility key="h" className="h-4 w-4" />],
    ['keys', STR.settings.keys, <Keyboard key="k" className="h-4 w-4" />],
  ];
  return (
    <Backdrop dim={returnTo === 'game' ? 0.55 : 0.35}>
      <MenuCard title={STR.menu.settings} onBack={back} width="w-[min(96vw,680px)]">
        <div className="mb-3 flex flex-wrap justify-center gap-1.5 short:mb-2 short:gap-1">
          {tabs.map(([id, label, icon]) => (
            <button
              key={id}
              data-nav
              onClick={() => {
                sfx.click();
                setTab(id);
              }}
              className={`flex items-center gap-1 rounded-xl border-4 px-3 py-1 font-display font-bold short:border-[3px] short:px-2 short:py-0 short:text-sm focus:outline-none focus-visible:ring-4 focus-visible:ring-jeep-blue ${tab === id ? 'border-ink bg-jeep-yellow' : 'border-ink/30 bg-white'}`}
            >
              {icon}
              {label}
            </button>
          ))}
        </div>
        <div className="min-h-[300px] short:min-h-0">
          {tab === 'graphics' && <GraphicsTab />}
          {tab === 'controls' && <ControlsTab />}
          {tab === 'audio' && <AudioTab />}
          {tab === 'guide' && <GuideTab />}
          {tab === 'access' && <AccessTab />}
          {tab === 'keys' && <KeysTab />}
        </div>
      </MenuCard>
    </Backdrop>
  );
}

function GraphicsTab() {
  const s = useSettings();
  return (
    <div>
      <p className="mb-1 font-display font-bold">{STR.settings.preset}</p>
      <div className="mb-3 grid grid-cols-3 gap-2">
        {(['low', 'medium', 'high'] as GraphicsPreset[]).map((g) => (
          <button
            key={g}
            data-nav
            onClick={() => {
              sfx.click();
              s.set({ graphics: g });
            }}
            className={`rounded-2xl border-4 p-2 text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-jeep-blue ${s.graphics === g ? 'border-ink bg-white shadow-chunky' : 'border-ink/30 bg-white/60'}`}
          >
            <span className="block font-display text-lg font-extrabold capitalize">{g}</span>
            <span className="text-xs">{STR.settings.presetDesc[g]}</span>
          </button>
        ))}
      </div>
      <Slider label={STR.settings.fov} value={s.fov} min={60} max={100} step={1} onChange={(v) => s.set({ fov: v })} format={(v) => `${v}°`} />
      <Toggle label={STR.settings.showFps} value={s.showFps} onChange={(v) => s.set({ showFps: v })} />
    </div>
  );
}

function ControlsTab() {
  const s = useSettings();
  return (
    <div>
      <Slider label={STR.settings.sensitivity} value={s.sensitivity} min={0.2} max={3} step={0.05} onChange={(v) => s.set({ sensitivity: v })} format={(v) => `${v.toFixed(2)}×`} />
      <Toggle label={STR.settings.invertY} value={s.invertY} onChange={(v) => s.set({ invertY: v })} />
      <DifficultySetting />
    </div>
  );
}

function DifficultySetting() {
  const slots = useSave((st) => st.slots);
  const active = useSave((st) => st.active);
  const save = active !== null ? slots[active] : null;
  if (!save) return null;
  const cur = DIFFICULTIES[save.difficulty];
  return (
    <div className="mt-3 rounded-2xl bg-ink/5 p-3">
      <p className="font-display font-bold">{STR.settings.difficulty}</p>
      <p className="mb-2 text-xs opacity-70">{STR.settings.difficultyNote}</p>
      <div className="flex flex-wrap gap-1.5">
        {DIFFICULTY_ORDER.map((id) => {
          const d = DIFFICULTIES[id];
          const allowed = d.rank <= cur.rank;
          return (
            <button
              key={id}
              data-nav
              disabled={!allowed}
              onClick={() => {
                sfx.click();
                useSave.getState().update(() => ({ difficulty: id }));
              }}
              className={`rounded-xl border-4 px-3 py-1 font-display font-bold disabled:opacity-35 ${id === save.difficulty ? 'border-ink bg-white' : 'border-ink/30 bg-white/60'}`}
              style={{ color: d.color }}
            >
              {d.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AudioTab() {
  const s = useSettings();
  return (
    <div>
      <Slider label={STR.settings.music} value={s.musicVolume} min={0} max={1} onChange={(v) => s.set({ musicVolume: v })} format={(v) => `${Math.round(v * 100)}%`} />
      <Slider
        label={STR.settings.sfx}
        value={s.sfxVolume}
        min={0}
        max={1}
        onChange={(v) => {
          s.set({ sfxVolume: v });
          sfx.click();
        }}
        format={(v) => `${Math.round(v * 100)}%`}
      />
    </div>
  );
}

function Choice<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-1.5">
      <span className="font-display font-bold">{label}</span>
      <div className="flex flex-wrap gap-1">
        {options.map(([v, l]) => (
          <button
            key={String(v)}
            data-nav
            onClick={() => {
              sfx.click();
              onChange(v);
            }}
            className={`rounded-xl border-2 px-2.5 py-0.5 text-sm font-bold ${value === v ? 'border-ink bg-jeep-yellow' : 'border-ink/30 bg-white'}`}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Guidance (labels, tutorials, colors) and time & weather. */
function GuideTab() {
  const s = useSettings();
  return (
    <div className="space-y-1">
      <Toggle label="Pangalan ng mga lugar (gusali, tindahan, bahay, landmark)" value={s.showPlaceLabels} onChange={(v) => s.set({ showPlaceLabels: v })} hint="Ang malalaking pangalan na lumulutang sa ibabaw ng mga lugar." />
      {s.showPlaceLabels && <Choice label="Gaano kalayo makikita ang mga pangalan" value={s.labels === 'off' ? 'always' : s.labels} options={[['always', 'Laging kita'], ['nearby', 'Malapit lang']]} onChange={(v) => s.set({ labels: v })} />}
      <Toggle label="Mga gabay (“Ilagay dito ang litrato ng…”, “Kunan: …”, ilaw at arrow)" value={s.showGuides} onChange={(v) => s.set({ showGuides: v })} hint="Ang haligi ng liwanag, ang arrow sa gilid ng screen, at ang mga label ng gawain. Nasa mission tracker (Tab) pa rin ang mga gawain." />
      <Toggle label="Pangalan ng mga tao (NPC)" value={s.showNpcNames} onChange={(v) => s.set({ showNpcNames: v })} />
      <Slider label="Laki ng teksto (labels & dialogue)" value={s.textScale} min={0.75} max={1.6} step={0.05} onChange={(v) => s.set({ textScale: v })} format={(v) => `${Math.round(v * 100)}%`} />
      <Toggle label="Colorblind-friendly markers" value={s.colorblind} onChange={(v) => s.set({ colorblind: v })} />
      <Toggle label="Ipakita ang tutorials at welcome card" value={s.tutorials} onChange={(v) => s.set({ tutorials: v })} />
      <div className="flex justify-end">
        <button
          data-nav
          className="rounded-xl border-2 border-ink/40 bg-white px-3 py-1 text-sm font-bold"
          onClick={() => {
            resetTutorials();
            toast('info', 'Na-reset ang tutorials', 'Lalabas ulit ang mga paliwanag.');
          }}
        >
          Reset tutorials
        </button>
      </div>
      <Choice label="Oras" value={s.timeMode} options={[['auto', 'Auto'], ['umaga', 'Umaga'], ['tanghali', 'Tanghali'], ['hapon', 'Hapon'], ['gabi', 'Gabi']]} onChange={(v) => s.set({ timeMode: v })} />
      {s.timeMode === 'auto' && <Choice label="Haba ng isang araw" value={s.cycleMinutes} options={[[10, '10 min'], [20, '20 min'], [40, '40 min']]} onChange={(v) => s.set({ cycleMinutes: v })} />}
      <Choice label="Panahon" value={s.weather} options={[['auto', 'Auto'], ['clear', 'Maaraw'], ['fog', 'Maulap'], ['rain', 'Umuulan']]} onChange={(v) => s.set({ weather: v })} />
      <p className="text-xs opacity-70">Tip: may Orasan ni Lola sa ilang lugar — pindutin ang E para palipasin ang oras.</p>
    </div>
  );
}

function AccessTab() {
  const s = useSettings();
  return (
    <div>
      <Slider label={STR.settings.hudScale} value={s.hudScale} min={0.75} max={1.4} step={0.05} onChange={(v) => s.set({ hudScale: v })} format={(v) => `${Math.round(v * 100)}%`} />
      <Toggle label={STR.settings.reduceMotion} value={s.reduceMotion} onChange={(v) => s.set({ reduceMotion: v })} hint={STR.settings.reduceMotionHint} />
    </div>
  );
}

function KeysTab() {
  const bindings = useSettings((s) => s.bindings);
  const [listening, setListening] = useState<Action | null>(null);

  useEffect(() => {
    if (!listening) return;
    const finish = (code: string) => {
      if (code !== 'Escape') {
        const cur = useSettings.getState().bindings[listening];
        useSettings.getState().rebind(listening, [code, ...cur.slice(1).filter((c) => c !== code)]);
        sfx.select();
      }
      setListening(null);
    };
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      finish(e.code);
    };
    const onMouse = (e: MouseEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      finish(`Mouse${e.button}`);
    };
    const t = window.setTimeout(() => {
      window.addEventListener('keydown', onKey, { capture: true });
      window.addEventListener('mousedown', onMouse, { capture: true });
    }, 50);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey, { capture: true });
      window.removeEventListener('mousedown', onMouse, { capture: true });
    };
  }, [listening]);

  const used = new Map<string, number>();
  ACTIONS.forEach((a) => bindings[a].forEach((c) => used.set(c, (used.get(c) ?? 0) + 1)));

  return (
    <div>
      <ScrollArea className="grid max-h-[46vh] grid-cols-1 gap-1 pr-1 sm:grid-cols-2 short:max-h-none">
        {ACTIONS.filter((a) => a !== 'pause').map((a) => (
          <button
            key={a}
            data-nav
            onClick={() => {
              sfx.click();
              setListening(a);
            }}
            className={`flex items-center justify-between rounded-xl border-2 px-2 py-1 text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-jeep-blue ${listening === a ? 'border-jeep-blue bg-jeep-blue/10' : 'border-ink/20 bg-white'}`}
          >
            <span className="text-sm font-bold">{STR.actions[a]}</span>
            <span className="flex gap-1">
              {listening === a ? (
                <span className="keycap animate-pulse">…</span>
              ) : (
                bindings[a].map((c) => (
                  <span key={c} className={`keycap ${(used.get(c) ?? 0) > 1 ? 'bg-jeep-red/20' : ''}`}>
                    {codeLabel(c)}
                  </span>
                ))
              )}
            </span>
          </button>
        ))}
      </ScrollArea>
      <div className="mt-2 flex items-center justify-between text-xs">
        <span className="opacity-70">{STR.settings.rebindHint}</span>
        <button data-nav className="btn btn-secondary py-1 text-sm" onClick={() => useSettings.getState().resetBindings()}>
          {STR.settings.resetKeys}
        </button>
      </div>
    </div>
  );
}

/** Used by the HUD to know if a save is active (difficulty-aware film etc.). */
export function currentDifficulty() {
  return DIFFICULTIES[activeSave()?.difficulty ?? 'normal'];
}
