/**
 * All player-facing text lives here so it can be translated later.
 * UI/menus: English. NPC dialogue, flavor text and Tarsi hints: Taglish.
 */
export const STR = {
  gameTitle: 'SILIP',
  gameSubtitle: 'Lente ng Kapuluan',
  clickToPlay: 'Click to play',
  paused: 'Paused',
  resume: 'Resume',
  controls: 'Controls',
  graphicsReset: 'Graphics were reset by the browser.',
  reload: 'Reload',
  devPanel: 'Dev Panel',
  lighting: 'Lighting',
  graphics: 'Graphics',
  respawn: 'Respawn',
  restartLevel: 'Restart level',
  unlimitedFilm: 'Unlimited film',
  physicsDebug: 'Physics debug',
  fps: 'FPS',
  controlList: [
    ['WASD', 'Move'],
    ['Shift', 'Run'],
    ['Space', 'Jump'],
    ['Mouse', 'Look'],
    ['V', 'First / third person'],
    ['Right Click', 'Raise camera'],
    ['Left Click', 'Snap / place'],
    ['1–5 / Wheel', 'Hold a photo'],
    ['Q', 'Put photo away'],
    ['R', 'Undo placement'],
    ['E', 'Interact'],
    ['Esc', 'Pause'],
    ['`', 'Dev panel'],
  ] as [string, string][],
  tips: [
    'Tip: Pindutin ang V para lumipat sa first-person. Mas astig kapag kukuha ka ng litrato!',
    'Tip: Hold Shift para tumakbo — parang hinahabol ng aso ni Aling Nena.',
    'Tip: Akyatin mo ang gazebo, ang ganda ng view mula doon!',
    'Tip: May tulay sa may pond... baka magamit mo \'yan mamaya. Hmm.',
  ],
};
