# SILIP: Lente ng Kapuluan

A web-based 3D first-person photo-puzzle game set in a cartoony, blocky Philippines.
Take a photo with Lola Remy's enchanted camera, then place it back into the world:
whatever is in the photo becomes real 3D space.

Everything (models, sounds, music) is generated in code. There are no asset files to download.

---

## 1. One-time setup (beginner friendly)

1. **Install Node.js (LTS version)** from <https://nodejs.org>. Pick the big green "LTS" button,
   run the installer and keep clicking *Next* with the default options.
2. *(Optional)* Install **VS Code** from <https://code.visualstudio.com> to look at or edit the code.
3. Check that Node works: open **PowerShell** (Windows key → type "PowerShell") and run:
   ```
   node -v
   ```
   You should see something like `v22.x.x`.

## 2. Run the game

Open PowerShell **in the game folder** (in File Explorer, open the `Silip game` folder,
click the address bar, type `powershell` and press Enter). Then run:

```
npm install      # first time only: downloads the libraries (takes a minute)
npm run dev      # starts the game
```

Now open **http://localhost:5173** in **Chrome** (or Edge). Click the screen to play.
To stop the game server, press `Ctrl + C` in PowerShell.

## 3. Build a version you can put online

```
npm run build    # creates the "dist" folder
npm run preview  # (optional) test the built version at http://localhost:4173
```

The `dist/` folder is a normal static website. Deploy instructions are in section 7.

## 4. Controls

| Key | Action |
| --- | --- |
| **W A S D** | Move |
| **Shift** | Run |
| **Space** | Jump |
| **Mouse** | Look around |
| **V** | Switch first-person / third-person |
| **Right Click (hold)** | Raise camera |
| **Left Click** | Snap photo (camera raised) / place photo (photo held) |
| **1–5 / Mouse wheel** | Hold a photo |
| **C** | Switch lens (Standard, Wide, Panorama, Zoom, Lumang Litrato, Flash, Salamin, Double Exposure) |
| **Mouse wheel (camera raised, Zoom lens)** | Zoom 0.5×–3×: placed photos grow or shrink |
| **Q** | Put photo away |
| **R** | Undo the last placement |
| **E** | Interact / talk (in dialogue: E / Space / Click to continue, 1–3 to choose) |
| **Tab** | Mission log |
| **G (hold)** | Emote wheel: flick the mouse toward an emote, release |
| **T** | Ask Tarsi for a hint (1: where, 2: what, 3: how) |
| **H** | Gabay guide book: welcome, controls, goals, landmarks |
| **M** | Map: places, you, the current objective, fast travel to visited viewpoints |
| **Space (swimming)** | Swim up / climb out at a low edge |
| **Ctrl or C (swimming)** | Dive a little |
| **F** | Photo mode |
| **Esc** | Pause / free the mouse |
| **`** (backtick, left of 1) | Developer panel (lighting, graphics presets, physics debug) |
| **F3** *(dev)* | Debug overlay: colliders, water volumes, gaps, routes/paths, registry places |
| **F8** *(dev)* | Bug report: downloads a screenshot + position + mission state |

### Finding your way
- Every place has a big floating name (Settings → Gabay & Oras: Always / Nearby / Off, text size, colorblind markers).
- The current objective has a pillar of light, an arrow at the screen edge with the distance, and a 📍 line in the tracker.
- Missing parts of a world (*puwang*) glow purple. Find their old photo, hold it, stand on the green ring: when the
  frame turns green, click — it snaps into place.
- "Paano Maglaro" (How to Play) is on the title screen and main menu.

### Lenses (press C to switch)
- **Wide / Panorama**: capture bigger areas or long strips. **Zoom**: scroll while aiming; placed photos grow or shrink.
- **Lumang Litrato**: the only lens that can place Lola's old (sepia) photos.
- **Flash**: a photo taken in daylight (or in a sunbeam) carries its light into dark places.
- **Salamin**: places photos mirrored left-to-right.
- **Double Exposure**: place one photo (it becomes the "1st exposure"), then pick a second photo and place
  it: both appear together in a single placement.

### Getting around Manila (the finale, the biggest map)
- **The jeep** (Mang Kanor, at the terminal by Jones Bridge): the Jeepney Rush crosses the city, stopping at red
  lights. You can take and place photos from your seat.
- **The train (LRT)**: climb the stairs or escalator of a station on Taft Avenue and press **E** on the platform
  to ride to the next station (Sentral ↔ Pamantasan; Hidalgo once its broken track is restored).
- **Rooftops**: the mall's rooftop parking (stair on its north wall) and City Hall's clock-tower lookout.
- **Manila Bay sunset**: only in the afternoon. Lola's Orasan on the baywalk brings the afternoon back.

### Plaza Silip buildings
- **Sari-sari Store** (Aling Nena): Film Rolls and cosmetics — try them on in the 3D preview first.
- **Photo Studio** (Kuya Jun): change your look and wear what you own (drag the preview to spin it).
- **Lola's Workshop**: spend Liwanag fragments (orbs in each world + first 3-star clears) on camera skills.

## 5. Project structure

```
src/
  main.tsx, App.tsx     app entry + screen shell
  art/                  ART TOOLKIT: shape builders, ModelBuilder (merges parts), toon materials,
                        procedural patterns, outlines, palette, lighting presets, sky, clouds,
                        water, ambient life (birds, butterflies, fireflies), backdrop
  models/               procedural models: jeepney, fountain, palms/trees, sari-sari store,
                        nipa hut, gazebo, props, bridges, walls, roads
  characters/           blocky avatar rig, faces, outfits
  engine/               renderer canvas, world pieces + physics colliders, player controller,
                        cameras, input/bindings, interactions, graphics presets, post-processing
  photo/                THE PHOTO MECHANIC: capture, placement, convex clipper + CSG workers,
                        undo history, safety push-out, thumbnails, posters, lenses, first-person viewmodel
  audio/                procedural sound effects (Web Audio)
  terrain/              heightmap terrain, ground-detail scatter, scenery layers, invisible bounds
  life/                 animals, traffic (lanes, traffic lights), photo subjects (things that tag photos)
  levels/lobby/         Plaza Silip (terrain.ts, town.ts, life.ts, index.ts): one folder per rebuilt level
  levels/manila/        the finale city: terrain.ts (roads, river, bridge), layout.ts, city.ts (blocks,
                        streets, signals), landmarks.ts, world.ts (core builds, gaps), ride.ts (jeep route)
  levels/               level layouts: Plaza Silip hub, practice plaza and the 8 worlds
                        (Intramuros, Banaue, Chocolate Hills, Vigan, Mayon, Underground River,
                        Boracay, Manila)
  store/                zustand stores (settings are saved in the browser)
  ui/                   HUD and menus (React + Tailwind + Framer Motion)
  i18n/                 all text (English UI, Taglish dialogue)
scripts/smoke-test.mjs  automated test: drives the game in a headless browser and saves screenshots
```

### How the world is built (for the curious)
Every object is built from code with the **ModelBuilder**: small bevelled boxes, cylinders,
arches and so on are merged into a few meshes. All world geometry carries the same vertex data
(color, wind sway, surface pattern), so the photo mechanic can cut and copy anything.
Surface details like cobblestones, bricks, woven banig and thatch are drawn by the shader in
world space, so they look right even after a photo cuts an object in half.

## 6. Testing

```
npm run dev       # in one PowerShell window
npm run smoke     # in another: plays the game automatically, saves screenshots to test-shots/
npm run test:photo # photo mechanic test: bridge across a gap, undo, posters, 20+ placements
npm run test:menu  # menus + saving: new game, pause, settings, level complete, reload
npm run test:missions # missions, challenges, stars, rewards, achievements
npm run test:shop     # store, studio, skill tree and their effects in game
npm run test:lobby    # Plaza Silip: real walking on the terrain (stairs, tower, bridge), water, edges
npm run test:swim     # swimming in the moat, climbing out, falling out of the world → last safe ground
npm run test:worlds   # plays all 8 worlds' solutions + the ending on Batikan (8 film, no hints)
                      # one world / another difficulty: node scripts/world-test.mjs vigan chill
npm run typecheck # checks the TypeScript code for mistakes
node scripts/validate-levels.mjs   # no route/NPC path/ride runs into a building; nothing floats
node scripts/model-viewer-shots.mjs # every model from 3 angles (open http://localhost:5173/?viewer to inspect)
node scripts/guide-check.mjs lobby  # welcome card, map and Gabay screenshots for a level
node scripts/water-audit.mjs        # every river / water area: no stair steps, no floating edges
node scripts/level-tour.mjs mayon   # screenshots + FPS from a level's key spots
node scripts/probe-shots.mjs mayon "x,z,yaw,pitch,first|third,dy;..." name  # screenshots from any spots
node scripts/eval-level.mjs mayon "g.groundAt(0, 0)"  # load a level and print a debug expression
```

## 7. Deploying for free *(filled in fully in the final phase)*

- **Netlify**: drag the `dist` folder onto <https://app.netlify.com/drop>.
- **Vercel / GitHub Pages**: upload the project; build command `npm run build`, output folder `dist`.
