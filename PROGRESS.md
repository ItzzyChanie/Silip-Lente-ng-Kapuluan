# PROGRESS

Legend: ✅ done · 🟡 partial · ⬜ not started

## Phase 0: Foundation + Art Toolkit ✅
- ✅ Vite + React 18 + TypeScript (strict) + Tailwind + Framer Motion scaffold
- ✅ Renderer (R3F), neutral tone mapping, context-loss overlay, resize handling
- ✅ Rapier physics, kinematic capsule controller (slopes, auto-step, snap, coyote time, jump buffer)
- ✅ First-person + third-person camera (wall collision, smooth V toggle, head bob w/ reduce-motion)
- ✅ Input system with rebindable actions + pointer lock handling ("Click to play")
- ✅ Art toolkit: roundedBox, roundedCylinder, wedge, arch, archWall, stairs, gable/hip roofs, fence, blob, ringed disc, ground-with-holes
- ✅ ModelBuilder: merges parts per material, shared vertex attributes (color/sway/pattern) ready for CSG
- ✅ Toon material: 4-band ramp, rim light, wind sway, world-space patterns (cobble, planks, banig weave, thatch, brick, tiles, grass, stripes)
- ✅ Inverted-hull outlines (screen-space thickness, fog aware)
- ✅ Lighting presets (morning, noon, sunset, night, cave) with smooth blending
- ✅ Gradient sky dome + sun + stars, toon clouds tinted by sky, distant hills + volcano with smoke
- ✅ Stylized water (caustics, sparkles, foam)
- ✅ Ambient life: butterflies, birds, dust motes, fireflies at night
- ✅ Post FX: bloom, vignette, SMAA, saturation (Medium/High)
- ✅ Graphics presets Low/Medium/High (dpr, shadows, post FX, particles, draw distance)
- ✅ Blocky avatar rig: idle breathing, walk, run, jump, fall, land squash; canvas faces
- ✅ Models: jeepney (horses, mirrors, rack, benches…), fountain, palm, mango tree, bushes, grass, sari-sari store, nipa hut, gazebo, lamp post, bench, banderitas, basketball hoop, karinderya, stools, tabo, bilao, banig, flag pole, footbridge, platforms, walls + gate, road, court
- ✅ Test plaza + "Tulay" test area (bridge over pond, two platforms with a gap)
- ✅ Dev panel (` key), FPS counter, automated smoke test with screenshots

## Phase 1: Photo Mechanic ✅
- ✅ Raise camera (hold Right Click) → viewfinder overlay (frame, thirds grid, lens + film info), FOV framing per lens
- ✅ Snap (Left Click): shutter sound, white flash, camera shake, printed photo animates into the inventory
- ✅ Capture: frustum clip of every photographable piece, stored in camera-local space, tags collected
- ✅ Thumbnails rendered with the real game look (player avatar excluded via layers)
- ✅ Hold a photo (1–5 / wheel): see-through aligned card in a polaroid frame held by first-person arms
- ✅ Place: frustum carved out of the world (anchored pieces excepted) + photo content added; colliders rebuilt
- ✅ Placement FX: photo flashes opaque then dissolves with shimmering ripples
- ✅ Undo (R): world snapshots + returns the photo + rewinds player position; level restart (dev panel)
- ✅ Player safety: push-out if new geometry overlaps the player; step-assist for small photo seams
- ✅ Posters: staged pre-made photos, picked up with E, placed like normal photos
- ✅ Lens system scaffold (Standard active; Wide/Zoom/Panorama/Old/Flash/Mirror/Double defined)
- ✅ Film counter; unphotographable / anchored flags
- ✅ Performance: part-aware fast convex clipper (+ CSG fallback for non-convex parts) running in Web Workers;
      cut-face-aware outlines; geometry/photo garbage collection
- ✅ Tests (`npm run test:photo`): bridge across a gap, undo, poster, sky photo, overlap safety, 22-placement chain, 25 undos
## Phase 2: Menus & Saving ✅
- ✅ Title screen over a 3D plaza flyover (logo, banderitas, "Press any key")
- ✅ Main menu: Continue, New Game, Load, Settings, Album, Credits, Quit to title (keyboard navigable)
- ✅ New Game: save slot (overwrite confirm) + name + difficulty cards with descriptions
- ✅ Load Game: 3 slots with stars, ₱, Liwanag, play time, last saved; delete with confirm
- ✅ Loading screen with animated Tarsi, progress bar and Taglish tips
- ✅ Click-to-play card, Pause menu (Resume, Settings, Album, Restart, Quit), Esc always works
- ✅ Settings applied live: graphics preset, FOV, FPS, sensitivity, invert Y, music/SFX volume, HUD scale,
      reduce motion, rebindable keys (keyboard + mouse), difficulty (lower only)
- ✅ Album: every photo saved (compressed, capped), filters, viewer, delete
- ✅ Credits
- ✅ Level Complete: stars, time (+ new best), photos used, ₱/Liwanag count-up, Retry/Continue
- ✅ Liwanag Portal level exit + level clock + star scoring
- ✅ Save system: 3 slots, zustand persist + schema version/migration, auto-save (level complete, every 30s, quit)
- ✅ Difficulty: Chill/Normal/Mahirap/Batikan (film per level wired; hints/timers come with HUD & missions)
- ✅ Tests: `npm run test:menu` (full menu + save flow incl. reload persistence)
- 🟡 Shop / Photo Studio / Skill Tree / Mission Log screens arrive with their systems (Phases 4–7)
## Phase 3: Lobby + Avatar System ✅
- ✅ Plaza Silip hub (third person): fountain, gazebo, flag poles, basketball court, palms/trees, banderitas, lamps, benches, road + jeepneys + tricycle
- ✅ Buildings: Simbahan (baroque façade, rose window, bell tower), Lola's Workshop (bahay na bato, capiz windows),
      Sari-sari Store + karinderya, Kuya Jun's Photo Studio (giant rooftop camera), Album Gallery, Bulletin Board, Jeepney Terminal
- ✅ Blocky rig: idle/walk/run/jump/fall/land + emotes (wave, peace, pogi pose, mano po, dance, camera snap, cheer, sit, think),
      blinking & mood faces, hats (cap, salakot, Santa); per-joint merged meshes for performance
- ✅ Data-driven outfits (barong, Filipiniana, jersey, jeepney driver, fisherman, sakada, school uniform, Santa) + NPC looks
- ✅ NPCs: Lola Remy, Aling Nena, Mang Kanor, Kuya Jun, Ate Bing (gallery), tourists, kids playing, kutsero on an animated kalesa;
      idle/path/circle routines, Taglish chatter bubbles, name tags, bouncing "!" markers, face the player, E to talk
- ✅ Tarsi 3D companion: rides on your shoulder in the hub, hops after you in levels
- ✅ Hub panels: Jeepney Terminal level select (8 worlds + practice, locks/stars), Simbahan story recap + save, Album via gallery
- ✅ Jeepney ride transition → loading → level; Level Complete & pause "Back to Plaza Silip"
- 🟡 Store / Studio / Workshop / Board panels show friendly "coming soon" lines until Phases 5–7
- ✅ G plays emotes (cycles until the emote wheel arrives in Phase 4)
## Phase 4: HUD & Floating UI ✅
- ✅ Floating name tags, bouncing "!" markers and speech bubbles above NPCs
- ✅ Collectibles: spinning Piso coins, glowing Liwanag orbs, film refills; sparkle bursts; saved per level
- ✅ Floating pop-up text at pickups ("+25 ₱", "+1 Liwanag")
- ✅ Toast notifications (top-right): info / achievement / unlock / reward / warning
- ✅ Mission tracker (top-left, with timers) + Tab mission log; mission data types for Phase 5
- ✅ Film counter, photo inventory bar, lens indicator; mini compass with goal/NPC/orb markers
- ✅ Tarsi hint bubble (H) with per-difficulty limits and per-level hint lists
- ✅ Emote wheel (hold G, flick the mouse, release)
- ✅ Dialogue system: typewriter text, portraits, numbered choices that trigger actions (Lola Remy, Mang Kanor, Aling Nena, Kuya Jun, Ate Bing)
- ✅ Interaction prompts + context crosshair (hand icon on usable things)
- ✅ First-time tutorial prompts (move, talk, camera, snap, hold, place, undo, hint, emote, view)
- ✅ Batikan speedrun timer
- ✅ Gameplay event bus (photo taken/placed, collect, talk, emote, hint...) ready for missions & achievements
## Phase 5: Missions & Economy ✅
- ✅ Data-driven mission engine: objectives reach / photograph (tag) / place-photo-in-zone (tag) / deliver-photo-to-NPC /
      collect / talk / emote / portal, plus end-of-level challenge checks (max photos, under time, no hints)
- ✅ Timed missions (only on difficulties with timers); a failed timed main mission restarts the level
- ✅ Liwanag Portal is locked (dimmed, warning toast) until the main mission is done
- ✅ 3 Kuha Challenges per level; stars: ★ finish · ★★ some challenges · ★★★ all (best across replays, saved)
- ✅ Economy: Piso (coins, first clears, new challenges, achievements) and Liwanag (orbs, first 3-star clear);
      wallet chip in the HUD; replayed coins appear as "ghosts" (count for challenges, don't pay again)
- ✅ 31 achievements with toasts + ₱ rewards, stats tracked from gameplay events; shown on the Bulletin Board
- ✅ Level Complete lists challenges (done now / done before); per-difficulty best times recorded (leaderboard data)
- ✅ Practice level missions: "Ang Tulay" + Matipid / Kolektor ng Piso / Walang Tulong
- ✅ Fixed: new games could spawn inside the fountain (menu flyover overwrote the spawn) — heavy physics + no movement
- ✅ Fixed: leaving during the loading screen's last moment could bounce you back into the game
- ✅ Tests: `npm run test:missions` (portal gating, poster solution, stars, rewards, achievements, retry, ghost coins, timers)
## Phase 6: Worlds 1–4 + lenses ✅
- ✅ World 1 **Intramuros** (Standard): drawbridge poster over the moat, copy the Plaza Roma fountain onto
      the empty pedestal, copy the stone stairs onto the bastion; tour guide Ate Tess; kalesa route
- ✅ World 2 **Banaue Rice Terraces** (Wide + Panorama): copy the farmers' stairs past the landslide,
      fix the irrigation channel, show Mang Ambo his carabao photo, bridge the gorge with the hanging bridge
- ✅ World 3 **Chocolate Hills** (Zoom): blow up Ranger Liza's toy bridge 3× to reach the lake island,
      carve away the boulder sealing the cave, copy the porch stairs up to the high rock; 3 baby tarsiers
- ✅ World 4 **Vigan** (Lumang Litrato): restore the old bridge from Lola's sepia photo, escape the
      **Tikbalang Loop** on Calle Crisologo by placing a photo of the way out, kalesa photo for the fiesta
- ✅ Lenses: **C** cycles unlocked lenses; Wide, Panorama (3.2:1 strip), Zoom (mouse wheel 0.5×–3× while
      aiming, placed photos change size), Lumang Litrato (only lens that can place Lola's old photos)
- ✅ Lenses unlock permanently when a world introduces them (toast + auto-equip)
- ✅ Hidden Tarsi in every world (E to find: +₱50, saved; he follows you afterwards)
- ✅ Pulsing markers show where "place a photo here" objectives want the photo
- ✅ New mission types: photograph with a specific lens, place a photo at a minimum/maximum size
- ✅ Fixed: carved pieces kept their old id, so a partly cut object kept its old mesh and collider
      (the cave boulder stayed solid; players could get stuck in "ghost" geometry)
- ✅ Fixed: switching levels could grant the previous world's lenses to a fresh save (stale effect run)
- ✅ Fixed: rare three.js `isReady` error from asynchronous shader precompilation
- ✅ Tests: `npm run test:worlds` plays every world's intended solution on Batikan (8 film, no hints)
## Phase 7: Shop, Customization, Skill Tree ✅
- ✅ **Sari-sari Store** (Aling Nena): Film Rolls (+3 film next level, auto-used, kept across restarts) and
      cosmetics, tried on in a live 3D preview before buying; "Wear it now" after buying
- ✅ **Photo Studio** (Kuya Jun): free base look (skin tone, hair color, hairstyle) + equip owned outfits,
      camera skins, frames, shutter sounds and Tarsi outfits on a rotating, draggable 3D platform
- ✅ **Lola's Workshop**: 9-skill tree in 3 branches, paid with Liwanag —
      Lente (zoom 0.4–3.5× → 0.33–4×, Wide +12° / longer Panorama), Film (+1, +1, 25% free shot),
      Katawan (steady aim, **ghost preview** of where a held photo lands, **slow-mo** while aiming)
- ✅ Cosmetics catalog (data-driven): 9 outfits, 6 camera skins (incl. glowing Parol), 5 frames/filters
      (Polaroid, Lola's Album sepia, Vaporwave Manila, Fiesta confetti), 4 shutter sounds
      (tricycle horn, rooster "tik-tilaok", "Cheese!"), 5 Tarsi outfits
- ✅ Unlock rules: buy with Piso, earn from achievements (Golden Batikan camera, Tarsi shades) or levels
      (Fiesta frame from Vigan), or seasonal (Paskong Pinoy items sold only in December)
- ✅ Everything shows in game: avatar outfit (third person), sleeves + camera skin (first person), Tarsi's
      outfit, frames drawn on photos (HUD, held card, album), shutter sound on every snap
- ✅ 4 new achievements (first purchase, new outfit, first skill, all skills)
- ✅ Fixed: delayed toasts ("Nasaan si Tarsi?", film roll) could leak into the next level
- ✅ Tests: `npm run test:shop` (buying, equipping, studio, skill tree, every skill and cosmetic effect)
## Phase 8: Worlds 5–8 + lenses + ending ✅
- ✅ World 5 **Bulkang Mayon** (timed escape): copy safe ground over two lava flows; **"Tabi-tabi po"** —
      ask the Nuno sa Punso (E) before photographing his mound, or the lens fogs for 30 s
- ✅ World 6 **Underground River**: ride Mang Islaw's **bangka** into the dark cave; **Flash lens** photos
      taken in daylight carry light; a sunbeam in the cave charges them; **Diwata paths** appear only in
      that light; the lonely **Kapre** trades the way out for a photo of the fireflies
- ✅ World 7 **Boracay Sunset**: a sunset postcard brings the sunset and the **low tide** (sandbar appears);
      the **Salamin (Mirror) lens** flips the lifeguard tower's stairs so they climb the islet
- ✅ World 8 **Manila: Jeepney Rush** (finale): place photos **while riding** Mang Kanor's jeepney (road over
      the Pasig, sky photo clears a barricade); **Double Exposure** merges Lola's old photo of the Arko with a
      photo of today's giant parol to free the last spirit
- ✅ **Ending**: Lola's album fills page by page, closing scene with Lola, Tarsi and Mang Kanor, "Wakas",
      then back to Plaza Silip; every world's first clear restores an **album page** and frees a spirit
      (shown on Level Complete and in the Simbahan)
- ✅ New systems: rideable vehicles (seat follows the path, camera stays usable, stops until the way is
      clear / bridged / lit), lava & tide water hazards with checkpoints, per-area lighting, level flags and
      scripted events, NPC size (giant Kapre)
- ✅ Finishing the campaign on Batikan unlocks the golden camera (achievement)
- ✅ Fixed: posters vanished when a level with posters followed another one (would have blocked the finale)
- ✅ Fixed: giant NPCs (the Kapre) could only be talked to from inside their own body
- ✅ Tests: `npm run test:worlds` now plays all 8 worlds (incl. Nuno fog, high-tide drowning, unmirrored
      stairs failing, the ending) on Batikan
## World Enhancement Pass (bigger, living worlds) 🔄
Done before Phase 9, at the user's request: every map gets real terrain, place-appropriate edges,
biodiversity, people with routines, a big Filipino prop library and three layers of depth.
- ✅ **Foundation** (shared by every level):
  - Heightmap terrain (`src/terrain/`): base shape + noise + hand-shaped features (flat pads, hills,
    roads that follow the land, carved rivers, painted trails); ground materials blend (grass, dirt,
    sand, gravel, cobblestone, concrete, asphalt, rice paddy...). Terrain is anchored: photos copy it but
    never erase it.
  - Scatter system for ground detail (grass tufts, wildflowers, pebbles, ferns, rice, reeds, shells),
    instanced + wind-animated, cleared cleanly inside a placed photo (back on undo/restart)
  - Per-level scenery: midground (simplified town/farms past the edge) + background (layered ridges,
    sea to the horizon, islands, boats, skyline, volcano with smoke) — no more generic hill ring
  - Ambient animals with behaviors (wander, nap/follow, perch, flock, swim, jump, hang); animals and
    vehicles tag photos ("chicken", "jeepney") for missions
  - Moving traffic (jeepneys in 6 color schemes, tricycles, pedicabs, cars, taxis, buses) that brake for you
  - Townsfolk routines: walk paths following the terrain, sit, work, play; far NPCs pause
  - Procedural ambient soundscapes (birds, insects, waves, river, wind, town, traffic, bells, roosters, cave)
  - Prop library: bahay kubo, concrete houses with GI roofs, bahay na bato, apartments, barangay hall,
    chapel, school, gas stop, lookout tower; electric posts + tangled wires, waiting sheds, lamps, traffic
    lights, palengke stalls, food carts (fishball, taho, sorbetes, balut), plastic tables, videoke, rooster
    cages, clotheslines, parols, belen; banana, acacia, mango, narra, bamboo, pine, gumamela,
    bougainvillea, sampaguita, cogon, mangrove...; text signs with original names
  - Performance: zone-merged props (one piece per 64 m zone), decor chunks with distance culling,
    graphics presets for decor density/distance and animal counts
- ✅ **Lobby: Plaza Silip** — a real town on gentle hills: the raised plaza, the church up on a stone
  platform with a grand stair, barangay streets with houses, the palengke street, carinderia + videoke,
  school, barangay hall, gas stop, a river with rapids and a stone bridge, terraced rice paddies with a
  carabao, ducks and egrets, a beach with bangkas, nets and a pier, a 12 m lookout tower on the hill.
  Edges: bamboo groves, treelines and the sea. Paskong Pinoy decorations in December.
  2 new achievements (Tanaw-Bayan, Kalabaw ng Bayan). Test: `npm run test:lobby`.
- ✅ **World 1: Intramuros (1880s)** — rebuilt from scratch (`src/levels/intramuros/`), about 2.5× bigger:
  the full walled city on uneven old cobbles with a walkable 7 m wall-walk (ramps up), corner bastions
  with garitas and cannons, a stone-lined moat (south/east/west), the Puerta Real with a 9 m gate tower,
  the raised Plaza de Roma (cathedral, belfry, Ayuntamiento, colegio), San Agustin with its cloister,
  Plaza San Luis + Casa Manila block, shops/homes/stalls/kalesas/gas lamps, Fort Santiago (gate,
  courtyard, Rizal shrine with glowing footsteps, Baluarte de Santa Barbara over the Pasig), the Pasig
  River with a barko, the Bagumbayan field and a beach into Manila Bay; Binondo + bay boats + ridges in
  the distance. Life: guardias, a wall bantay, a fraile, señoras on a stroll, kutsero, vendor, impresor,
  sipa kids; horses, pigeons, cats, lizards on the walls, chickens, an askal, moat fish.
  New puzzle (verticality): photograph the gate tower's stairs and paste them against the bastion to climb
  to the goal. Side mission *Mga Yapak ni Rizal* (₱150: photograph 4 landmarks + restore a ruined garita
  on the east wall). New challenges: photograph a kalesa horse, photograph the barko on the Pasig (plus
  the old 4-photo challenge).
  Densified (user feedback): ~25 rows of attached bahay na bato on every block (stone ground floors,
  overhanging capiz upper floors, iron balconies, tiendas with awnings), Palacio del Gobernador on
  Plaza de Roma, Museo de Intramuros, Casa Manila museum, a rideable kalesa tour (Paseo en Kalesa
  challenge, board at Mang Andoy on Calle del Cabildo), Guardia Civil patrols with slung rifles and
  shakos. Cathedral facade rebuilt (two tiers, volutes, solid pediment, closed gable roof); every
  hollow gable on the landmarks replaced with solid pediments.
- ✅ **World 4: Vigan (present day)** — rebuilt from scratch (`src/levels/vigan/`), ~2× bigger on real terrain:
  the Govantes river (strong current) with farmland south of it, Calle Crisologo between two closed blocks of
  bahay na bato (the only way to the plaza), Plaza Salcedo with the long fountain, St. Paul Cathedral (earthquake
  baroque buttresses) + octagonal belfry, Plaza Burgos empanadahan, the Pagburnayan (burnay kiln + jars), a
  Syquia-style mansion, and Bantay hill (cliff-sided mesa) with its brick bell tower. Main progression through
  3 gaps: Lola's 1958 photo of the kalesa bridge (Lumang Litrato lens), the stretch of Calle Crisologo the
  Tikbalang tore out (over a void), the middle of the Bantay stairway (postcard) — then the portal on the hill.
  Side missions: Ang Burnay ni Mang Pedring, Mga Pamana ng Vigan. Challenges: Paseo en Kalesa (ride),
  St. Paul Cathedral, Kolektor, Matipid. Tricycles, kalesas, tourists, vendors, pigeons, goats, egrets.
- ✅ **World 2: Banaue Rice Terraces** — rebuilt from scratch (`src/levels/banaue/`): real terraces carved along
  the mountain's contours (2.6 m stone risers you can't climb or jump; stone stairways at every riser are the
  way up), a deep swimmable gorge river with sheer walls, an Ifugao ridge village of bale houses with the Banaue
  Viewpoint and a waterfall down the cliff band, bulul guardians, pines. Main progression through 3 gaps: the
  hanging bridge across the gorge, the two terraces a landslide tore out (the old stairway now ends in the air),
  the irrigation channel's ledge up the cliff (verticality). Side missions: Ang Kalabaw ni Mang Ambo, Ang mga
  Bulul. Challenges: Panoramiko, Malawak na Kuha, Ang Talon, Matipid.
- ✅ **World 3: Bohol / Chocolate Hills** — rebuilt (`src/levels/bohol/`): rolling country studded with steep
  Chocolate Hills (domes you can't climb), a steep-banked river at the start, the Tarsier Sanctuary forest split
  by a ravine, and the big hill of the Chocolate Hills Complex whose stairway is cut into the hillside up to the
  viewing deck. Main progression: Ranger Liza's toy bridge blown up 3× with the Zoom lens across the river, then
  2 gaps — the boardwalk section over the ravine (old photo) and the collapsed middle of the hill stairway
  (postcard) — with a baby tarsier to rescue after each, and the portal on the deck. Side mission: Ang Kweba
  (swap the boulder for a photo of empty ground). Challenges: Higante, Maliit, Ang Burol, Matipid.
- ✅ **World 5: Bulkang Mayon** — rebuilt (`src/levels/mayon/`): the erupting volcano towers over the land
  (smoke + glow), a barangay at the start, a deep lahar channel (new flowing-mud `lahar` fluid: sends you back
  to safe ground), a lava flow across the road, the Cagsawa ruins (roofless belfry, church walls) with the Nuno's
  mound in front of the belfry, and the church on the hill as the evacuation center. Timed main progression
  through 3 gaps: the bridge the lahar swept away, the road to Cagsawa the lava buried, the collapsed middle of
  the church stairway — plus "Tabi-tabi po" before photographing the belfry for Lola Iska (delivered at the
  church). Side mission: Si Bantay (Nonoy's dog). Challenges: Magalang, Matipid, Kidlat sa Bulkan.
- ✅ **World 6: Underground River** — rebuilt (`src/levels/underground/`): Sabang town on the coast, the river
  mouth (strong current), a swimmable mangrove swamp under a karst shelf, a jungle trail (monkeys, monitor lizards,
  ranger station) down to the lagoon at the foot of the karst massif, then the cave (bangka ride, balete chamber).
  Main progression through 3 gaps: the Sabang pier, the elevated mangrove boardwalk up the shelf, the cave
  footbridge over a new fissure in the chamber — plus the Flash-lit ride, the Diwata stones and the Kapre's
  fireflies. Side mission: Mga Hayop ng Gubat (Ranger Joy). Challenges: Matipid, Kolektor, Mabilis na Bangkero.
- ✅ **World 7: Boracay** — rebuilt (`src/levels/boracay/`): a beach resort (start: cottages, pool, beach bar)
  cut off from White Beach by a rocky ridge that runs into the sea, White Beach (Ate Joy's shop, lifeguard tower,
  paraw sailboats, Lolo Ben's kubo), the sandbar to Willy's Rock (low tide) and a mesa-like hill with the viewpoint.
  Main progression through 3 gaps: the resort's cliff deck around the ridge, the stone path over the channel the
  waves washed out (after the sunset postcard's low tide), the plank bridge over the gully on the viewpoint trail —
  plus the mirrored tower-stairs climb up Willy's Rock, where the trail's old photo is kept. Side mission: Ang mga
  Paraw ni Lolo Ben. Challenges: Matipid, Kolektor, Habol sa Sunset.
- ✅ **World 8: Manila (finale)** — rebuilt (`src/levels/manila/`): the Pasig between stone quay walls, the
  Esplanade promenade below the street, Binondo-like blocks and the jeepney terminal on the north bank, Jones Bridge,
  the south avenue under a light-rail viaduct with its station, Plaza Liwanag and the city museum (portico, grand
  staircase), city traffic loops and a skyline. Main progression through 3 gaps: the collapsed Esplanade section,
  Jones Bridge's middle span (placed from Mang Kanor's jeep with an old postcard; a free road photo also works), the
  museum's entrance staircase — plus the barricade carve and the Arko + parol Double Exposure finale. Side mission:
  Ang Tren (the viaduct's missing segment, a 4th gap). Challenges: Matipid, Walang Tulong, Rush Hour.

## Fix & Polish round 1 (playtest feedback) ✅
- ✅ Guidance: location registry per level (every world + lobby), big decluttered floating labels, objective
  beacon + screen-edge arrow + distance, placement-slot labels, photo-target labels, map (M) with fast travel,
  Gabay guide book (H), welcome card with in-engine landmark previews + entry banner, tiered hints (T) with a
  90 s "stuck" offer, How to Play pages (title + main menu), lobby first-steps tutorial mission
- ✅ NPC talk is condition-based (before / during / after a task, one-time rewards, ✓ markers)
- ✅ Missing Object Slots: the fountain is placed whole, alone, grounded on the pedestal
- ✅ Gaps (Puwang) with alignment assist + snap; Intramuros: Puerta Real bridge + new Fort Santiago moat bridge
- ✅ Swimming (moats, rivers, sea), climb-out steps, underwater tint + muffled sound, safe-ground respawn,
  pause → Bumalik sa Checkpoint; puzzle waters (Boracay tide, Underground river, Manila Pasig) are currents
- ✅ Every moving vehicle has a driver (jeepney passengers + barker, tricycles, pedicabs, cars, buses, kalesa, bangka)
- ✅ Path validator: no route/NPC path/ride crosses a building (all levels fixed); traffic brakes for pedestrians
- ✅ Closed roofs everywhere (gable walls, ridge cap, fascia), Model Viewer (?viewer), floating-object check
- ✅ Liwanag Portal: locked (grey, shows what's missing) / open (gold + light beam)
- ✅ Time & weather: HUD clock, Auto cycle or locked period, fog/rain, announcements, Lola's Orasan
- ✅ Lobby: river as one continuous ribbon (rapids foam), thin volcano smoke + crater glow, establishment labels
- ✅ Intramuros: Yapak ni Rizal rebuilt (guide, 6 stops with story cards, continuous trail), dense town, museums
- ✅ Photo feedback ("Nakuha: ..."), dev F3 overlay / F8 bug report, settings for labels/text/colorblind/tutorials
- ✅ Gap-based main progression (3–5 gaps): Intramuros, Vigan, Banaue, Bohol, Mayon, Underground, Boracay, Manila
- ✅ Intramuros wall access (3.1): ramps rebuilt as a module (smooth surface, flush top landing, curb + sloped
  railing on the open side only, closed far end), labeled "Akyatan papuntang Pader"
- ✅ Performance on Medium: far LOD for characters/animals/vehicles (no outlines/shadows), per-preset NPC and
  outline distances, ambient townsfolk thinned by preset. `node scripts/fps-check.mjs` → all 8 worlds average
  58–60 FPS; the lobby (whole town in view from the plaza) averages ~47 (was 28)
- ✅ Regression: all 8 world playthroughs (152 checks) + photo, menu, missions, shop, lobby, swim, smoke,
  guide/how-to/boot checks pass; validator clean on all 9 levels; production build OK

## World Enhancement Pass 2 (full enhancement prompt, one world at a time) ✅
Order: Lobby ✅ → Intramuros ✅ → Vigan ✅ → Banaue ✅ → Bohol ✅ → Mayon ✅ → Underground ✅ → Boracay ✅ → Manila ✅
- ✅ **Manila (finale, the biggest map)** — a whole city along a **wide Pasig** (78 m quay to quay, bay to the
  east edge). 186 buildings packed block by block with small gaps (Binondo shophouses, mid-rises, houses, and
  23 office/condo towers up to ~92 m in the far blocks), a midground skyline ring and a far skyline; city
  windows (Pattern.windows / flats / shophouse) light up at sunset and at night. A street grid of 15 roads
  (Taft, Rizal Ave, Roxas Blvd, Kalaw, Escolta, Ongpin, Recto…) with lane lines, zebra crossings, stop lines,
  curbs and medians; 18 signalized junctions with animated traffic lights (life/signals) that traffic **and the
  jeep ride** obey; 7 traffic loops (jeepneys, buses, cars, taxis, tricycles, pedicabs) driving on lane-offset
  routes with rounded corners. Not flat: the Esplanade below the street, **Jones Bridge** rebuilt Italian-style
  (gently humped deck on three stone arches, balustrade "pillar fence", ornate three-globe lamps, statues at
  the ends), the elevated **LRT-1** on Taft with three stations (platforms, canopy, ticket gates, stairs and an
  escalator, hammerhead piers in the median), moving **trains**, and **fast travel** between Hidalgo, Sentral and
  Pamantasan; the Kalaw flyover over Taft, footbridges over Taft and Roxas, the Luneta underpass, park mounds,
  the raised monument plaza, the mall's rooftop parking and City Hall's clock-tower lookout.
  Landmarks: Manila City Hall + clock tower, Luneta (Rizal Monument with sentries, giant flag, lagoon fountains,
  gardens, pavilion, stage, playground), the baywalk with a sunset deck, the Museo ng Sining (gap 3), Museo ng
  Antropolohiya, the enterable Museo ng Kalikasan with the Tree of Life under a glass dome, Araw Mall (original
  name + sun logo), the Koreo Sentral post office, the Esplanade (Italian balustrade + lamps, murals, planters),
  Binondo (arches, red lanterns over Ongpin, pagoda plaza, tangled wires), a Quiapo-style church plaza with
  vendors, three universities (Pamantasan ng Lungsod, Pamantasang Normal, Teknolohikal na Kolehiyo). 64 shop
  signs and 5 billboards (original names and fake ads), street-name plates, station boards. ~90 NPCs:
  students, a field trip, office workers, guards, sentries, traffic enforcers, vendors (fishball, taho, balut,
  sorbetes, sampaguita, hopia), joggers, families, tourists, barkers, performers, train riders; pigeons, maya,
  egrets on the bridge piers, fish in the Pasig, cats, dogs. Ships at anchor on Manila Bay.
  The **Jeepney Rush** now runs through the city: over Jones Bridge (gap 2 from the seat), along the river,
  between Luneta and the museums, past the Pamantasan, north on Taft under the rail to the stalled traffic
  (carve it away) beside City Hall, to Plaza Liwanag. New side missions **Ang Naiwang Field Trip** (all three
  museums for Mika), **Padala sa Tren** (a photo of the post office to Ines at the Pamantasan, by train),
  **Paglubog ng Araw sa Manila Bay** (vista subject, afternoon only; Lola's Orasan on the baywalk), **Nasaan si
  Muning?** (the lost cat on the mall's rooftop parking), **Ang Watawat ni Lolo Pepe**; the LRT gap now opens the
  train to Hidalgo. Challenges: Huli sa Tren, Orasan ng Lungsod, Mga Parol ng Binondo, Ang Puno ng Buhay,
  Kolektor (8 piso), Matipid, Walang Tulong, Rush Hour. 16 collectibles. Welcome (14 landmark previews),
  places/map/Gabay updated.
- ✅ Shared: `LevelDef.trains / stations / signalHeads / junctions / vistas` (game/CityLife), traffic `lanes`,
  `signals`, `corner`, fixed `y`; `RideDef.cityDriving` (the ride waits at red lights and behind traffic);
  window-light patterns; Italian balustrade + lamp models; a **fog-distance draw cull** (pieces past the fog's far
  edge are skipped — Manila 34 → 41 FPS on Medium; map capture and previews still draw everything); grouped
  city props now spawn where they stand so the 64 m zone merge keeps them cullable.
- ✅ Shared: Manila traffic adds **motorcycles** (models/vehicles buildMotorcycle, also the tricycle's base); water
  hyacinth drifts along the Pasig's quays.
- ✅ **NPC progress lines (all worlds)**: audited every NPC tied to a mission. Side-quest NPCs no longer repeat
  their first request after you've done part of it — new in-between lines (reminders of what's left, "show me the
  photo" with a ? marker) for the Banaue woodcarver, Bining (Bohol), Ramon / Loleng / Pedring (Vigan), Lola Iska /
  Mang Tonyo / Dodong (Mayon; Dodong also says the animals are safe at the end), Ranger Joy and the Kapre
  (Underground), Lolo Ben (Boracay), and Mika / Kuya Dado / Ines / Mang Celso / Bea / Lolo Pepe (Manila).
  Every objective's beacon target (place / NPC / tagged thing) checked to exist in all worlds.
- ✅ **Boracay**: dry White Beach above high tide (it used to sit under the sea plane), low dunes, leaning
  coconut palms, talisay, sea grapes, beach morning glory; a beachfront row of five resorts/restaurants
  (original names) with string lights, loungers, a sandcastle; the **Plaza Bilihan** market alley inland; the
  quiet **Puka Beach** of shells under the hill with tide pools (dry only at low tide) and starfish; the ridge
  and the viewpoint hill as sheer rock faces with jungle; Willy's Rock dressed as natural rock; paraws sailing
  offshore (Sailboats), foam washing along the shoreline with the tide (Surf), footprints in the sand
  (Footprints), seagulls/terns, colorful fish, crabs, dogs; jungle hills inland and rocky headlands at the ends.
  The tide now also drops when the afternoon comes on its own; Lola's Orasan by Lolo Ben's kubo.
  New side missions **Paraw sa Takipsilim** (a sailing paraw at sunset for Lolo Ben) and **Mga Bituin sa Dagat**
  (three starfish in the low-tide pools for Ate Mila). Challenges: Ilaw ng Plaza Bilihan, Tahimik na Puka.
- ✅ Shared: water now shows on the map and the landmark previews (LAYER_MAP); light strings hang on a wire;
  palms can lean a chosen way; rivers stop at sea level (RiverDef.floor); water audit also checks for land
  under the sea plane and water below it (fixed the Lobby river mouth and the Underground cave waters).
- ✅ **Underground River**: jagged karst everywhere (46 limestone pinnacles on the massif and flank towers,
  fluted cliff faces with jungle ledges and hanging vines, hero karst towers, karst islets at sea), Sabang Beach
  sloping into the sea (bangkas on the sand and at anchor, nets, a beach hut, crabs, jumping fish), denser
  mangroves, a rainforest trail (buttressed giants with vines and orchids, giant leaves, ferns, roots and rocks
  across the path), hornbills (kalaw), kingfishers, swiftlets. Cave: named formations along the bangka ride
  (Kabute, Kabayo, Mais, Kandila), glowing mineral crystals, stalactites/stalagmites, bats hanging from the
  ceilings, dripping water (LevelDef.drips), cave soundscape inside (caveAmbience). New dark **Silid ng
  Katedral** west of the firefly grotto: a 30 m black chasm whose Diwata stones need two Flash photos placed one
  after another, and the Katedral + Kandila formations beyond. New side missions **Ang Pilyong Unggoy** (a
  macaque snatches Ranger Joy's hornbill photo on the trail — zone triggers; lure it down with a banana photo;
  the dropped photo is a flag-gated poster) and **Ang Silid ng Katedral**. New challenges: Mga Hugis sa Bato,
  Kalaw, Dalampasigan ng Sabang. 6 new collectibles. Welcome / places / map / Gabay updated.
- ✅ Shared: posters can appear/vanish on flags (showIf / hideIf), animal groups too; poster pictures always
  draw the sky (short-range posters used to keep stale canvas content); placement rings respect `after`.
- ✅ **Vigan**: Plaza Salcedo night fountain show (NightShows) + Lola's Orasan; Abelan weaving house, kalachuchi,
  tobacco fields + barn, riverside mirador; own-photo canal crossing (copy the farm ditch's bamboo bridge).
  Side missions Ang Palabas ng Plaza Salcedo, Ang Abel ni Manang Loleng; 3 new challenges.
- ✅ **Banaue**: Lihim na Talon (shelf + waterfall + plunge pool, reached by copying Manong Lito's workshop stair),
  woodcarving workshop + crafts market, morning fog (startWeather), golden rice; 2 new challenges.
- ✅ **Bohol**: 104 Chocolate Hills (85 generated), mahogany tree-tunnel road, Baclayon-style stone church across
  a creek (Zoom 3× log bridge), butterfly garden, Loboc floating restaurant, Tarsi's 3 relatives; 3 new challenges.
- ✅ **Mayon**: barrio on Daang Rizal (jeepney + tricycle traffic, palengke with a pili stall and a sili ice
  cream/laing stall, school, court, tricycle terminal, carabao with kariton), rice paddies + sili garden, Mang
  Tonyo's pasture and livestock corral, abaca + coconut plantation with drying racks, lava-rock ATV trail
  spiralling up Burol Tanawan to a volcano observatory + 8 m lookout (30 m up), creek + bamboo bridge to a pili
  orchard, Daraga-style baroque church (twisted columns, saints, side belfry) as the evacuation center, a Kuha
  Spot at Cagsawa. The volcano has a lava flow down its flank, a crater glow, falling ash and rumbles (sound +
  screen shake). Edges: farmland/town past the bamboo line, coast + Albay Gulf (boats, islands) east.
  New side missions: **Ilikas ang mga Hayop** (photograph the restored lahar bridge, paste the copy onto the farm
  crossing; Dodong leads the carabao and goats over it to the corral — new herd behavior), **Album ni Lola:
  Mayon sa Takipsilim** (Mayon behind the belfry at sunset; the Orasan brings the afternoon back). New
  challenges: Tanaw-Mayon, Anghang ng Bicol, Kalabaw at Kariton. 11 new collectibles.
- ✅ Shared: the scenery volcano counts as a photo subject (`volcanic.tags`, spot tags by part of day); objectives
  can wait for a prerequisite before showing labels (`after`); animal herding (`LifeDef.herd`).
- ✅ Welcome / Map / Gabay: every world's places registry and welcome card reviewed; Lobby and Intramuros welcome
  cards rewritten for their enhanced towns (more landmark previews). The map image is captured live.
- ✅ Water on slopes (all worlds): river ribbons never step like stairs (drops over 0.25 m per sample become ramps),
  a joining channel is no longer taken for a low bank (Bohol's river had dropped 3 m at the ravine), open sides
  stop at the river's width instead of a floating sheet; Bohol hills kept off the ravine; Mayon lava and
  Underground swamp/lagoon sheets tuck under their banks; a rock lip between the cave pool and the fissure.
  `node scripts/water-audit.mjs` checks every river and water area numerically (all 9 levels clean).

## Phase 9: Extras ⬜
## Phase 10: Polish & Release ⬜
