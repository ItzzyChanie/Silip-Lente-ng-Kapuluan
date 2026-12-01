/**
 * Achievements (~30). Each has a check over the save (stats are counted by the
 * AchievementSystem from gameplay events) plus an optional event check.
 */
import type { SaveData } from '@/store/saveStore';
import type { GameEvent } from './progressEvents';
import { playerState } from '@/engine/playerState';

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  reward: number;
  icon: string;
  /** Hidden until unlocked. */
  secret?: boolean;
  check: (s: SaveData, e?: GameEvent) => boolean;
}

const st = (s: SaveData, k: string) => s.stats[k] ?? 0;
const levelsWith = (s: SaveData, f: (l: SaveData['levels'][string]) => boolean) => Object.values(s.levels).filter(f).length;

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'unang-kuha', name: 'Unang Kuha', desc: 'Kunin ang iyong unang litrato.', reward: 20, icon: '📷', check: (s) => st(s, 'photos') >= 1 },
  { id: 'litratista', name: 'Litratista', desc: 'Kumuha ng 50 litrato.', reward: 100, icon: '🎞️', check: (s) => st(s, 'photos') >= 50 },
  { id: 'paparazzi', name: 'Paparazzi', desc: 'Kumuha ng 200 litrato.', reward: 300, icon: '📸', check: (s) => st(s, 'photos') >= 200 },
  { id: 'unang-lagay', name: 'Mahika!', desc: 'Ilagay ang unang litrato sa mundo.', reward: 20, icon: '✨', check: (s) => st(s, 'placements') >= 1 },
  { id: 'arkitekto', name: 'Arkitekto', desc: 'Maglagay ng 50 litrato.', reward: 150, icon: '🏗️', check: (s) => st(s, 'placements') >= 50 },
  { id: 'ay-mali', name: 'Ay, Mali!', desc: 'Gamitin ang Undo sa unang pagkakataon.', reward: 10, icon: '↩️', check: (s) => st(s, 'undos') >= 1 },
  { id: 'time-traveler', name: 'Time Traveler', desc: 'Mag-undo ng 30 beses.', reward: 80, icon: '⏪', check: (s) => st(s, 'undos') >= 30 },
  { id: 'unang-biyahe', name: 'Unang Biyahe', desc: 'Tapusin ang unang level.', reward: 50, icon: '🚐', check: (s) => levelsWith(s, (l) => l.completed) >= 1 },
  { id: 'matipid', name: 'Matipid', desc: 'Tapusin ang isang level gamit ang 1 litrato o mas kaunti.', reward: 100, icon: '🪙', check: (_s, e) => e?.type === 'levelComplete' && e.photos <= 1 },
  { id: 'mabilis', name: 'Kidlat', desc: 'Tapusin ang isang level sa loob ng 60 segundo.', reward: 100, icon: '⚡', check: (_s, e) => e?.type === 'levelComplete' && e.time <= 60 },
  { id: 'tatlong-bituin', name: 'Tatlong Bituin', desc: 'Makakuha ng 3 bituin sa isang level.', reward: 100, icon: '⭐', check: (s) => levelsWith(s, (l) => l.stars >= 3) >= 1 },
  { id: 'bituin-10', name: 'Konstelasyon', desc: 'Makaipon ng 10 bituin.', reward: 200, icon: '🌌', check: (s) => Object.values(s.levels).reduce((n, l) => n + l.stars, 0) >= 10 },
  { id: 'walang-hint', name: 'Kaya Ko Mag-isa', desc: 'Tapusin ang isang level nang walang hint.', reward: 60, icon: '🧠', check: (s, e) => e?.type === 'levelComplete' && st(s, 'hintsThisLevel') === 0 },
  { id: 'suki', name: 'Suki', desc: 'Kausapin si Aling Nena.', reward: 10, icon: '🏪', check: (s) => st(s, 'talk_aling-nena') > 0 },
  { id: 'mano-po', name: 'Mano Po', desc: 'Gawin ang "Mano Po" emote.', reward: 10, icon: '🙏', check: (s) => st(s, 'emote_mano') > 0 },
  { id: 'sayaw', name: 'Budots Master', desc: 'Sumayaw sa plaza.', reward: 10, icon: '💃', check: (s) => st(s, 'emote_dance') > 0 },
  { id: 'emote-lahat', name: 'Artista', desc: 'Gamitin ang lahat ng emote sa wheel.', reward: 80, icon: '🎭', check: (s) => ['wave', 'peace', 'pogi', 'mano', 'dance', 'snap', 'cheer', 'think'].every((x) => st(s, `emote_${x}`) > 0) },
  { id: 'kaibigan', name: 'Palakaibigan', desc: 'Kausapin ang 5 iba\'t ibang tao.', reward: 50, icon: '🤝', check: (s) => Object.keys(s.stats).filter((k) => k.startsWith('talk_')).length >= 5 },
  { id: 'turista', name: 'Turista sa Sariling Bayan', desc: 'Bisitahin ang 4 na gusali sa Plaza Silip.', reward: 50, icon: '🗺️', check: (s) => Object.keys(s.stats).filter((k) => k.startsWith('panel_')).length >= 4 },
  { id: 'piso-piso', name: 'Piso-piso', desc: 'Pumulot ng 10 Piso coins.', reward: 30, icon: '🪙', check: (s) => st(s, 'coins') >= 10 },
  { id: 'mayaman', name: 'Mayaman na!', desc: 'Magkaroon ng ₱1,000.', reward: 0, icon: '💰', check: (s) => s.piso >= 1000 },
  { id: 'liwanag', name: 'Unang Liwanag', desc: 'Kumuha ng Liwanag fragment.', reward: 30, icon: '💎', check: (s) => s.liwanag >= 1 || st(s, 'orbs') >= 1 },
  { id: 'poster', name: 'Poster Collector', desc: 'Kumuha ng 3 poster.', reward: 60, icon: '🖼️', check: (s) => st(s, 'posters') >= 3 },
  { id: 'jeepney-rider', name: 'Sabit sa Jeep', desc: 'Sumakay ng jeep ng 5 beses.', reward: 50, icon: '🛺', check: (s) => st(s, 'rides') >= 5 },
  { id: 'album-25', name: 'Puno ang Album', desc: 'Magkaroon ng 25 litrato sa album.', reward: 80, icon: '📔', check: (s) => s.album.length >= 25 },
  { id: 'gabi', name: 'Night Owl', desc: 'Kumuha ng litrato sa gabi.', reward: 30, icon: '🦉', check: (s) => st(s, 'photo_night') > 0 },
  { id: 'golden-hour', name: 'Golden Hour', desc: 'Kumuha ng litrato habang lumulubog ang araw.', reward: 30, icon: '🌅', check: (s) => st(s, 'photo_sunset') > 0 },
  { id: 'langit', name: 'Kalangitan', desc: 'Kumuha ng litrato ng walang laman kundi langit.', reward: 30, icon: '☁️', secret: true, check: (s) => st(s, 'photo_sky') > 0 },
  { id: 'tabi-tabi-po', name: 'Tabi-tabi Po', desc: 'Tapusin ang Mayon nang hindi nagagalit ang Nuno.', reward: 150, icon: '🍄', check: (s) => st(s, 'nuno_respected') > 0 },
  { id: 'tarsi-hunter', name: 'Kaibigan ng Tarsier', desc: 'Hanapin si Tarsi na nagtatago sa isang level.', reward: 50, icon: '🐒', check: (s) => levelsWith(s, (l) => l.tarsiFound) >= 1 },
  { id: 'unang-bili', name: 'Suki ni Aling Nena', desc: 'Bumili ng kahit ano sa Sari-sari Store.', reward: 20, icon: '🛍️', check: (s) => st(s, 'purchases') >= 1 },
  { id: 'pormado', name: 'Pormado', desc: 'Magsuot ng bagong outfit mula sa Photo Studio.', reward: 30, icon: '👕', check: (s) => !!s.equipped.outfit && s.equipped.outfit !== 'default' },
  { id: 'unang-skill', name: 'Apprentice ni Lola', desc: 'Matuto ng unang skill sa Workshop.', reward: 40, icon: '🔧', check: (s) => s.skills.length >= 1 },
  { id: 'maestro', name: 'Maestro ng Kamera', desc: 'Matutunan ang lahat ng skill sa Workshop.', reward: 300, icon: '🎓', check: (s) => s.skills.length >= 9 },
  { id: 'tanaw-bayan', name: 'Tanaw-Bayan', desc: 'Kunan ng litrato ang buong bayan mula sa tanawan sa burol.', reward: 40, icon: '🗼', check: (_s, e) => e?.type === 'photoTaken' && e.tags.includes('church') && playerState.position.y > 20 },
  { id: 'kalabaw', name: 'Kalabaw ng Bayan', desc: 'Kunan ng litrato ang kalabaw sa palayan.', reward: 30, icon: '🐃', check: (_s, e) => e?.type === 'photoTaken' && e.tags.includes('carabao') },
  { id: 'batikan', name: 'Batikan', desc: 'Tapusin ang kampanya sa Batikan difficulty.', reward: 1000, icon: '🏆', check: (s) => st(s, 'campaign_batikan') > 0 },
];

export function achievementById(id: string) {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
