/**
 * Lola's Workshop: the camera skill tree. Three branches (Lente, Film,
 * Katawan ng Kamera); skills cost Liwanag fragments and unlock top to bottom.
 * A live 3D preview shows Lola's camera on the workbench.
 */
import { useState } from 'react';
import { Check, Lock } from 'lucide-react';
import { useSave } from '@/store/saveStore';
import { BRANCHES, SKILLS, SKILL_BY_ID, learnSkill, skillBlocker, type SkillId } from '@/game/skills';
import { sfx } from '@/audio/sfx';
import { toast } from '@/store/hudStore';
import { MenuButton, MenuCard } from '../kit';
import { STR } from '@/i18n/strings';
import { Preview3D } from './Preview3D';
import { tryOnLook, Wallet } from './CosmeticParts';

export function WorkshopPanel({ onClose }: { onClose: () => void }) {
  const save = useSave((s) => (s.active !== null ? s.slots[s.active] : null));
  const [pick, setPick] = useState<SkillId>('lens-zoom1');
  const [cheer, setCheer] = useState(0);
  const skill = SKILL_BY_ID.get(pick)!;
  const blocker = skillBlocker(save, skill);
  const learned = save?.skills.includes(pick) ?? false;

  return (
    <MenuCard title={STR.lobby.workshopTitle} subtitle={<span className="flex items-center justify-center gap-3">Lola Remy <Wallet save={save} /></span>} onBack={onClose} width="w-[min(97vw,900px)]">
      <div className="flex flex-col gap-3 md:flex-row short:flex-row short:gap-2.5">
        <div className="flex shrink-0 flex-col gap-2 md:w-[36%] short:w-[34%] short:gap-1.5">
          <Preview3D {...tryOnLook(save, {})} focus="camera" cheer={cheer} className="h-52 short:h-[22vh]" />
          <div className="rounded-2xl bg-ink/5 p-3 short:p-2">
            <p className="font-display text-lg font-extrabold leading-tight short:text-sm">
              {skill.icon} {skill.name}
            </p>
            <p className="text-sm short:text-xs short:leading-snug">{skill.desc}</p>
            <p className="mt-1 text-xs font-bold opacity-70 short:mt-0.5 short:text-[10px]">Cost: 💎 {skill.cost} Liwanag</p>
          </div>
          <MenuButton
            variant="primary"
            label={learned ? 'Learned ✓' : blocker ?? `Learn · 💎 ${skill.cost}`}
            disabled={!!blocker}
            className="justify-center short:text-base"
            onClick={() => {
              if (learnSkill(pick)) {
                sfx.place();
                setCheer((c) => c + 1);
                toast('unlock', `Bagong kakayahan: ${skill.name}!`, skill.desc);
              } else sfx.error();
            }}
          />
          <p className="text-xs italic opacity-70 short:hidden">"Apo, ang Liwanag ay galing sa mga orb sa bawat lugar at sa tatlong bituin. Gamitin mo nang matalino!"</p>
        </div>

        <div className="grid min-w-0 flex-1 grid-cols-3 gap-2 short:gap-1.5">
          {BRANCHES.map((b) => (
            <div key={b.id} className="flex flex-col items-center gap-1 rounded-2xl border-4 border-ink/15 bg-white/60 p-2 short:gap-0.5 short:border-[3px] short:p-1">
              <p className="mb-1 rounded-full short:mb-0.5 short:text-xs px-2 font-display text-sm font-extrabold text-white" style={{ background: b.color }}>
                {b.name}
              </p>
              {SKILLS.filter((s) => s.branch === b.id).map((s, i) => {
                const own = save?.skills.includes(s.id) ?? false;
                const reqOk = !s.requires || (save?.skills.includes(s.requires) ?? false);
                return (
                  <div key={s.id} className="flex w-full flex-col items-center">
                    {i > 0 && <div className={`h-4 w-1.5 rounded short:h-2 ${reqOk ? '' : 'opacity-30'}`} style={{ background: b.color }} />}
                    <button
                      data-nav
                      data-skill={s.id}
                      onClick={() => {
                        sfx.select();
                        setPick(s.id);
                      }}
                      className={`relative flex w-full flex-col items-center rounded-xl border-4 p-2 text-center transition-transform hover:-translate-y-0.5 short:flex-row short:gap-1 short:border-[3px] short:p-1 short:text-left ${pick === s.id ? 'border-jeep-blue' : 'border-ink/25'} ${own ? 'bg-jeep-yellow/40' : reqOk ? 'bg-white' : 'bg-ink/10'}`}
                    >
                      <span className={`text-2xl short:text-lg ${own || reqOk ? '' : 'grayscale'}`}>{s.icon}</span>
                      <span className="font-display text-xs font-extrabold leading-tight short:min-w-0 short:flex-1 short:text-[10px]">{s.name}</span>
                      <span className="text-[11px] font-bold short:shrink-0 short:text-[10px]">{own ? <Check className="inline h-3.5 w-3.5 text-rice" /> : reqOk ? `💎 ${s.cost}` : <Lock className="inline h-3 w-3 opacity-50" />}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </MenuCard>
  );
}
