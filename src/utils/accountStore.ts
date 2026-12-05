import {
  BookmarkItem,
  INITIAL_PROFILE,
  UserProfile,
} from '../types/launcher';
import {
  parseImportedLauncherState,
  serializeLauncherState,
} from './launcherLogic';
import {
  clampVolume,
  DEFAULT_AMBIENT_VOLUME,
  parseThemeMode,
  ThemeMode,
} from './themeAndAudioState';

export const USERS_STORAGE_KEY = 'sakura_users';
export const ACTIVE_SESSION_KEY = 'sakura_active_session';

export interface StoredUserData {
  version: number;
  profile: UserProfile;
  bookmarks: BookmarkItem[];
  theme: ThemeMode;
  ambientVolume: number;
}

export interface StoredAccountRecord {
  username: string;
  normalizedUsername: string;
  salt: string;
  passwordHash: string;
  createdAt: number;
  data: StoredUserData;
}

export type UsersRegistry = Record<string, StoredAccountRecord>;

export interface StorageBackend {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  account?: StoredAccountRecord;
}

function getDefaultStorage(): StorageBackend | null {
  if (typeof window === 'undefined' || !window.localStorage) {
    return null;
  }
  return window.localStorage;
}

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

// Pure deterministic hash (FNV-1a 256-bit multi-round mix) so credential hashing
// works synchronously and reliably in both browser and Node/HTTP test contexts,
// enhanced by per-account random salt.
export function hashPasswordWithSalt(password: string, salt: string): string {
  const input = `${salt}:${password}`;
  const seeds = [0x811c9dc5, 0x9e3779b9, 0x85ebca6b, 0xc2b2ae35];
  const rounds = 64;
  const parts = seeds.map((seed, lane) => {
    let h = seed >>> 0;
    for (let r = 0; r < rounds; r += 1) {
      for (let i = 0; i < input.length; i += 1) {
        h ^= input.charCodeAt(i) + ((r + lane) & 0xff);
        h = Math.imul(h, 0x01000193) >>> 0;
      }
      h ^= (h >>> 13) ^ (r * 0x27d4eb2d);
      h = Math.imul(h, 0x165667b1) >>> 0;
    }
    return h.toString(16).padStart(8, '0');
  });
  return parts.join('');
}

function generateSalt(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;
}

function sanitizeStoredUserData(raw: unknown, fallbackUsername: string): StoredUserData {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const parsedCore = parseImportedLauncherState(
    serializeLauncherState({
      version: 1,
      profile:
        obj.profile && typeof obj.profile === 'object'
          ? (obj.profile as UserProfile)
          : {
              ...INITIAL_PROFILE,
              displayName: fallbackUsername,
              handle: `@${normalizeUsername(fallbackUsername)}`,
              bio: '',
            },
      bookmarks: Array.isArray(obj.bookmarks) ? (obj.bookmarks as BookmarkItem[]) : [],
    })
  );

  const core =
    parsedCore.ok && parsedCore.state
      ? parsedCore.state
      : {
          version: 1,
          profile: {
            ...INITIAL_PROFILE,
            displayName: fallbackUsername,
            handle: `@${normalizeUsername(fallbackUsername)}`,
            bio: '',
          },
          bookmarks: [],
        };

  return {
    version: 1,
    profile: core.profile,
    bookmarks: core.bookmarks,
    theme: parseThemeMode(typeof obj.theme === 'string' ? obj.theme : undefined),
    ambientVolume:
      typeof obj.ambientVolume === 'number'
        ? clampVolume(obj.ambientVolume)
        : DEFAULT_AMBIENT_VOLUME,
  };
}

export function loadUsersRegistry(
  storage: StorageBackend | null = getDefaultStorage()
): UsersRegistry {
  if (!storage) return {};
  try {
    const raw = storage.getItem(USERS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }

    const cleanRegistry: UsersRegistry = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!value || typeof value !== 'object') continue;
      const rec = value as Record<string, unknown>;
      const username =
        typeof rec.username === 'string' && rec.username.trim()
          ? rec.username.trim()
          : key;
      const normalizedUsername = normalizeUsername(username);
      if (
        !normalizedUsername ||
        typeof rec.salt !== 'string' ||
        typeof rec.passwordHash !== 'string'
      ) {
        continue;
      }

      cleanRegistry[normalizedUsername] = {
        username,
        normalizedUsername,
        salt: rec.salt,
        passwordHash: rec.passwordHash,
        createdAt:
          typeof rec.createdAt === 'number' && Number.isFinite(rec.createdAt)
            ? rec.createdAt
            : Date.now(),
        data: sanitizeStoredUserData(rec.data, username),
      };
    }
    return cleanRegistry;
  } catch {
    return {};
  }
}

function saveUsersRegistry(
  registry: UsersRegistry,
  storage: StorageBackend | null = getDefaultStorage()
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(USERS_STORAGE_KEY, JSON.stringify(registry));
    return true;
  } catch {
    return false;
  }
}

export function getActiveSessionAccount(
  storage: StorageBackend | null = getDefaultStorage()
): StoredAccountRecord | null {
  if (!storage) return null;
  try {
    const activeKey = storage.getItem(ACTIVE_SESSION_KEY);
    if (!activeKey) return null;
    const normalized = normalizeUsername(activeKey);
    const registry = loadUsersRegistry(storage);
    return registry[normalized] ?? null;
  } catch {
    return null;
  }
}

export function createAccount(
  usernameRaw: string,
  password: string,
  initialTheme: ThemeMode = 'day',
  storage: StorageBackend | null = getDefaultStorage()
): AuthActionResult {
  const username = usernameRaw.trim();
  const normalized = normalizeUsername(username);

  if (username.length < 2 || username.length > 32) {
    return {
      ok: false,
      error: 'Username must be between 2 and 32 characters.',
    };
  }
  if (!/^[a-zA-Z0-9._-]+$/.test(username)) {
    return {
      ok: false,
      error: 'Username can only use letters, numbers, dots, underscores, or hyphens.',
    };
  }
  if (password.length < 4) {
    return {
      ok: false,
      error: 'Password must be at least 4 characters.',
    };
  }

  const registry = loadUsersRegistry(storage);
  if (registry[normalized]) {
    return {
      ok: false,
      error: 'That username is already taken. Try signing in instead.',
    };
  }

  const salt = generateSalt();
  const passwordHash = hashPasswordWithSalt(password, salt);

  const account: StoredAccountRecord = {
    username,
    normalizedUsername: normalized,
    salt,
    passwordHash,
    createdAt: Date.now(),
    data: {
      version: 1,
      profile: {
        displayName: username,
        handle: `@${normalized}`,
        bio: '',
        avatarUrl: '',
        statusText: 'In Focus',
        statusEnabled: true,
      },
      bookmarks: [],
      theme: initialTheme,
      ambientVolume: DEFAULT_AMBIENT_VOLUME,
    },
  };

  registry[normalized] = account;
  const saved = saveUsersRegistry(registry, storage);
  if (!saved) {
    return {
      ok: false,
      error: 'Could not save account to browser storage.',
    };
  }

  storage?.setItem(ACTIVE_SESSION_KEY, normalized);
  return { ok: true, account };
}

export function signInAccount(
  usernameRaw: string,
  password: string,
  storage: StorageBackend | null = getDefaultStorage()
): AuthActionResult {
  const username = usernameRaw.trim();
  const normalized = normalizeUsername(username);

  if (!username || !password) {
    return {
      ok: false,
      error: 'Enter both your username and password.',
    };
  }

  const registry = loadUsersRegistry(storage);
  const existing = registry[normalized];
  if (!existing) {
    return {
      ok: false,
      error: 'Incorrect username or password.',
    };
  }

  const attemptedHash = hashPasswordWithSalt(password, existing.salt);
  if (attemptedHash !== existing.passwordHash) {
    return {
      ok: false,
      error: 'Incorrect username or password.',
    };
  }

  storage?.setItem(ACTIVE_SESSION_KEY, normalized);
  return { ok: true, account: existing };
}

export function updateAccountData(
  normalizedUsername: string,
  data: StoredUserData,
  storage: StorageBackend | null = getDefaultStorage()
): boolean {
  if (!storage || !normalizedUsername) return false;
  const registry = loadUsersRegistry(storage);
  const existing = registry[normalizedUsername];
  if (!existing) return false;

  registry[normalizedUsername] = {
    ...existing,
    data: {
      ...data,
      version: 1,
    },
  };
  return saveUsersRegistry(registry, storage);
}

export function signOutSession(
  storage: StorageBackend | null = getDefaultStorage()
): void {
  try {
    storage?.removeItem(ACTIVE_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}
