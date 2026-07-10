const KEY = 'stack-save-v1';
const PREFS_KEY = 'stack-prefs-v1';

export function loadGame() {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; }
}

export function saveGame(game) {
  try { localStorage.setItem(KEY, JSON.stringify(game)); return true; } catch { return false; }
}

export function loadPrefs() {
  const defaults = { palette: 'classic', sound: true, haptics: true, reducedMotion: false, tutorialDone: false, tapMode: true };
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') }; } catch { return defaults; }
}

export function savePrefs(prefs) {
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); return true; } catch { return false; }
}
