import { INITIAL_LAUNCHER_STATE, LauncherState } from '../types/launcher';
import { parseImportedLauncherState, serializeLauncherState } from './launcherLogic';

const STORAGE_KEY = 'hanami_launcher_state_v1';

export function loadLauncherState(): LauncherState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...INITIAL_LAUNCHER_STATE,
        profile: { ...INITIAL_LAUNCHER_STATE.profile },
        bookmarks: [],
      };
    }
    const parsed = parseImportedLauncherState(raw);
    if (!parsed.ok || !parsed.state) {
      return {
        ...INITIAL_LAUNCHER_STATE,
        profile: { ...INITIAL_LAUNCHER_STATE.profile },
        bookmarks: [],
      };
    }
    return parsed.state;
  } catch {
    return {
      ...INITIAL_LAUNCHER_STATE,
      profile: { ...INITIAL_LAUNCHER_STATE.profile },
      bookmarks: [],
    };
  }
}

export function saveLauncherState(state: LauncherState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, serializeLauncherState(state));
  } catch {
    // Ignore storage quota errors cleanly in restricted contexts
  }
}
