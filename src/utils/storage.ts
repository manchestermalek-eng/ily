import { INITIAL_PROFILE, LauncherState } from '../types/launcher';
import { createDefaultBadges } from './badgeLogic';
import {
  parseImportedLauncherState,
  serializeLauncherState,
} from './launcherLogic';

const STORAGE_KEY = 'hanami_launcher_state_v1';

function createEmptyWorkspaceState(): LauncherState {
  return {
    version: 1,
    profile: {
      ...INITIAL_PROFILE,
      bio: '',
      badges: createDefaultBadges(),
    },
    bookmarks: [],
  };
}

export function loadLauncherState(): LauncherState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createEmptyWorkspaceState();
    }
    const parsed = parseImportedLauncherState(raw);
    if (!parsed.ok || !parsed.state) {
      return createEmptyWorkspaceState();
    }
    return parsed.state;
  } catch {
    return createEmptyWorkspaceState();
  }
}

export function saveLauncherState(state: LauncherState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, serializeLauncherState(state));
  } catch {
    // Ignore storage quota errors cleanly in restricted contexts
  }
}
