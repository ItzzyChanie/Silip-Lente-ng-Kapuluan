/** Friendly names for photo tags ("Nakuha: Fuente, Puno, Bahay"). */
import { getLevel } from '@/levels/registry';
import { useGame } from '@/store/gameStore';

const NAMES: Record<string, string> = {
  fountain: 'Fuente', tree: 'Puno', palm: 'Niyog', house: 'Bahay', bahay_na_bato: 'Bahay na Bato', bahay_kubo: 'Bahay Kubo', church: 'Simbahan', cathedral: 'Katedral',
  san_agustin: 'San Agustin', horse: 'Kabayo', kabayo: 'Kabayo', kalesa: 'Kalesa', chicken: 'Manok', dog: 'Aso', askal: 'Aso', cat: 'Pusa', carabao: 'Kalabaw', bird: 'Ibon', pigeon: 'Kalapati',
  jeepney: 'Jeepney', tricycle: 'Tricycle', bus: 'Bus', car: 'Kotse', boat: 'Bangka', bangka: 'Bangka', barko: 'Barko', bridge: 'Tulay', has_bridge: 'Tulay', drawbridge: 'Tulay', stairs: 'Hagdan',
  garita: 'Garita', muralla: 'Pader', cannon: 'Kanyon', market: 'Palengke', palengke: 'Palengke', statue: 'Estatwa', well: 'Balon', balon: 'Balon', cart: 'Kariton', flowers: 'Bulaklak',
  terraces: 'Palayan', rice_field: 'Palayan', tarsier: 'Tarsier', chocolate_hill: 'Chocolate Hill', boulder: 'Malaking Bato', fort_gate: 'Fort Santiago Gate', rizal_shrine: 'Rizal Shrine',
  palacio: 'Palacio', museo: 'Museo', school: 'Paaralan', lamp: 'Ilaw', parol: 'Parol', torre: 'Tore',
};
const SKIP = new Set(['ground', 'has_light', 'has_water', 'animal', 'vehicle', 'escalera', 'acacia', 'bahay', 'tindahan', 'tienda', 'floats', 'yard', 'poste', 'palacio_del_gobernador', 'museo_de_intramuros']);

export function tagNames(tags: string[], max = 5) {
  const level = getLevel(useGame.getState().levelId);
  const out: string[] = [];
  for (const t of tags) {
    if (SKIP.has(t)) continue;
    const n = NAMES[t] ?? level.places?.find((p) => p.id === t)?.name ?? t.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
    if (!out.includes(n)) out.push(n);
    if (out.length >= max) break;
  }
  return out;
}
