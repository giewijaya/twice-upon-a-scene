// shots.js — deterministic staging for the entry screenshots (?shot=cover etc.).
// Each preset drops the game into a real mid-hunt moment: some differences already
// ringed, several still hiding, the counter showing how many remain. The same
// presets double as a smoke test: ?test=1 plays a scripted hunt and reports.

export const SHOT_PRESETS = {
  cover: { scene: 2, found: 4, score: 1850, combo: 3, timeLeft: 128, hints: 2, message: 'Four found in Mushroom Hollow — five still hide in the firefly light.' },
  station: { scene: 0, found: 3, score: 720, combo: 2, timeLeft: 104, hints: 3, message: 'Three found at the Brassbound Station. The clock looks… different.' },
  observatory: { scene: 4, found: 5, score: 2640, combo: 4, timeLeft: 161, hints: 1, message: 'Five found in the Observatory — the planet is missing something.' },
  menu: { scene: 0, found: 0, score: 0, combo: 0, timeLeft: 150, hints: 3, menu: true, message: '' },
  oasis: { scene: 1, found: 3, score: 980, combo: 2, timeLeft: 121, hints: 2, message: 'Three found at the oasis — the sun is not where it was.' },
  kites: { scene: 3, found: 4, score: 1520, combo: 3, timeLeft: 143, hints: 2, message: 'Four found over the rooftops — a sock has gone with the wind.' },
};

export function readShotPreset() {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot');
  if (name && SHOT_PRESETS[name]) return { name, ...SHOT_PRESETS[name] };
  return null;
}

export function isTestRun() {
  return new URLSearchParams(window.location.search).get('test') === '1';
}
