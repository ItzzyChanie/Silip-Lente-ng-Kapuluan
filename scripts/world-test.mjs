/**
 * Worlds 1–8 solvability test: plays each world's intended solution on the
 * strictest difficulty (Batikan: 8 film, no hints), checks every objective,
 * walks/climbs the photo-built structures and finishes through the portal.
 * Usage: npm run dev, then: node scripts/world-test.mjs [worldId|all] [difficulty]
 */
import { runAll } from './lib/worldHarness.mjs';
import { intramuros, banaue, bohol, vigan } from './worlds/worlds1to4.mjs';
import { mayon, underground, boracay, manila } from './worlds/worlds5to8.mjs';

await runAll([
  ['intramuros', intramuros],
  ['banaue', banaue],
  ['bohol', bohol],
  ['vigan', vigan],
  ['mayon', mayon],
  ['underground', underground],
  ['boracay', boracay],
  ['manila', manila],
]);
