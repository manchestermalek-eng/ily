import type { BookmarkItem, ProfileBadge, UserProfile } from '../types/launcher.ts';
import { createDefaultBadges, sanitizeBadgesList } from './badgeLogic.ts';
import {
  normalizeUrl,
  sanitizeAvatarUrl,
  sanitizeMediaUrl,
} from './launcherLogic.ts';
import {
  clampVolume,
  DEFAULT_AMBIENT_VOLUME,
  parseThemeMode,
  type ThemeMode,
} from './themeAndAudioState.ts';

// Mirrors firebase-blueprint.json schema limits verbatim
export const SCHEMA_LIMITS = {
  ID_MAX: 128,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  DISPLAY_NAME_MIN: 1,
  DISPLAY_NAME_MAX: 60,
  HANDLE_MIN: 1,
  HANDLE_MAX: 40,
  BIO_MAX: 140,
  STATUS_TEXT_MAX: 32,
  BOOKMARK_NAME_MIN: 1,
  BOOKMARK_NAME_MAX: 60,
  BOOKMARK_URL_MAX: 2048,
  CATEGORY_MIN: 1,
  CATEGORY_MAX: 32,
  CUSTOM_ICON_MAX: 16,
  MAX_MEDIA_LENGTH: 120000,
  MAX_BANNER_LENGTH: 150000,
} as const;

export interface FirestoreUserProfilePayload {
  uid: string;
  displayName: string;
  handle: string;
  bio: string;
  avatarUrl: string;
  bannerUrl: string;
  statusText: string;
  statusEnabled: boolean;
  badges: ProfileBadge[];
  theme: ThemeMode;
  ambientVolume: number;
}

export interface FirestoreBookmarkPayload {
  ownerId: string;
  name: string;
  url: string;
  category: string;
  customIcon: string;
  customImage: string;
  clientCreatedAt: number;
}

function clampBoundedMedia(
  url: string,
  maxLen: number = SCHEMA_LIMITS.MAX_MEDIA_LENGTH
): string {
  const sanitized = sanitizeMediaUrl(url);
  if (!sanitized || sanitized.length > maxLen) {
    return '';
  }
  return sanitized;
}

export function clampBoundedAvatar(url: string): string {
  const sanitized = sanitizeAvatarUrl(url);
  if (!sanitized || sanitized.length > SCHEMA_LIMITS.MAX_MEDIA_LENGTH) {
    return '';
  }
  return sanitized;
}

export function clampBoundedBanner(url: string): string {
  return clampBoundedMedia(url, SCHEMA_LIMITS.MAX_BANNER_LENGTH);
}

export function sanitizeUserProfileDocInput(
  uid: string,
  input: Partial<UserProfile> & { theme?: string; ambientVolume?: number }
): FirestoreUserProfilePayload {
  const rawName = (input.displayName ?? '').trim() || 'Personal Workspace';
  const displayName = rawName.slice(0, SCHEMA_LIMITS.DISPLAY_NAME_MAX);

  const rawHandle = (input.handle ?? '').trim() || '@curated';
  const normalizedHandle = rawHandle.startsWith('@')
    ? rawHandle
    : `@${rawHandle}`;
  const handle = normalizedHandle.slice(0, SCHEMA_LIMITS.HANDLE_MAX);

  const bio = (input.bio ?? '').trim().slice(0, SCHEMA_LIMITS.BIO_MAX);
  const avatarUrl = clampBoundedAvatar(input.avatarUrl ?? '');
  const bannerUrl = clampBoundedBanner(input.bannerUrl ?? '');
  const statusText = (input.statusText ?? 'In Focus')
    .trim()
    .slice(0, SCHEMA_LIMITS.STATUS_TEXT_MAX);
  const statusEnabled =
    typeof input.statusEnabled === 'boolean' ? input.statusEnabled : true;
  const badges = input.badges
    ? sanitizeBadgesList(input.badges)
    : createDefaultBadges();

  return {
    uid: uid.slice(0, SCHEMA_LIMITS.ID_MAX),
    displayName,
    handle,
    bio,
    avatarUrl,
    bannerUrl,
    statusText,
    statusEnabled,
    badges,
    theme: parseThemeMode(input.theme),
    ambientVolume:
      typeof input.ambientVolume === 'number'
        ? clampVolume(input.ambientVolume)
        : DEFAULT_AMBIENT_VOLUME,
  };
}

export function sanitizeBookmarkDocInput(
  ownerId: string,
  input: {
    name: string;
    url: string;
    category: string;
    customIcon?: string;
    customImage?: string;
    clientCreatedAt?: number;
  }
): FirestoreBookmarkPayload {
  const cleanName =
    input.name.trim().slice(0, SCHEMA_LIMITS.BOOKMARK_NAME_MAX) || 'Shortcut';
  const normalizedUrl = normalizeUrl(input.url) ?? 'https://example.com';
  const url = normalizedUrl.slice(0, SCHEMA_LIMITS.BOOKMARK_URL_MAX);
  const category =
    input.category.trim().slice(0, SCHEMA_LIMITS.CATEGORY_MAX) || 'Favorites';
  const customIcon = (input.customIcon ?? '')
    .trim()
    .slice(0, SCHEMA_LIMITS.CUSTOM_ICON_MAX);
  const customImage = clampBoundedMedia(input.customImage ?? '');
  const clientCreatedAt =
    typeof input.clientCreatedAt === 'number' &&
    Number.isFinite(input.clientCreatedAt) &&
    input.clientCreatedAt >= 0
      ? input.clientCreatedAt
      : Date.now();

  return {
    ownerId: ownerId.slice(0, SCHEMA_LIMITS.ID_MAX),
    name: cleanName,
    url,
    category,
    customIcon,
    customImage,
    clientCreatedAt,
  };
}

export function docToUserProfile(
  data: Record<string, unknown>,
  fallbackName = 'Personal Workspace'
): {
  profile: UserProfile;
  theme: ThemeMode;
  ambientVolume: number;
} {
  const clean = sanitizeUserProfileDocInput(
    typeof data.uid === 'string' ? data.uid : 'user',
    {
      displayName:
        typeof data.displayName === 'string' ? data.displayName : fallbackName,
      handle: typeof data.handle === 'string' ? data.handle : '@curated',
      bio: typeof data.bio === 'string' ? data.bio : '',
      avatarUrl: typeof data.avatarUrl === 'string' ? data.avatarUrl : '',
      bannerUrl: typeof data.bannerUrl === 'string' ? data.bannerUrl : '',
      statusText:
        typeof data.statusText === 'string' ? data.statusText : 'In Focus',
      statusEnabled:
        typeof data.statusEnabled === 'boolean' ? data.statusEnabled : true,
      badges: Array.isArray(data.badges)
        ? (data.badges as ProfileBadge[])
        : createDefaultBadges(),
      theme: typeof data.theme === 'string' ? data.theme : undefined,
      ambientVolume:
        typeof data.ambientVolume === 'number'
          ? data.ambientVolume
          : DEFAULT_AMBIENT_VOLUME,
    }
  );

  return {
    profile: {
      displayName: clean.displayName,
      handle: clean.handle,
      bio: clean.bio,
      avatarUrl: clean.avatarUrl,
      bannerUrl: clean.bannerUrl,
      statusText: clean.statusText,
      statusEnabled: clean.statusEnabled,
      badges: clean.badges,
    },
    theme: clean.theme,
    ambientVolume: clean.ambientVolume,
  };
}

export function docToBookmarkItem(
  id: string,
  data: Record<string, unknown>
): BookmarkItem | null {
  const rawUrl = typeof data.url === 'string' ? data.url : '';
  const normalizedUrl = normalizeUrl(rawUrl);
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const category =
    typeof data.category === 'string' && data.category.trim()
      ? data.category.trim()
      : 'Favorites';

  if (!id || !name || !normalizedUrl) return null;

  const customIcon =
    typeof data.customIcon === 'string' && data.customIcon.trim()
      ? data.customIcon.trim()
      : undefined;
  const customImage =
    typeof data.customImage === 'string' && data.customImage.trim()
      ? clampBoundedMedia(data.customImage) || undefined
      : undefined;

  return {
    id,
    name: name.slice(0, SCHEMA_LIMITS.BOOKMARK_NAME_MAX),
    url: normalizedUrl.slice(0, SCHEMA_LIMITS.BOOKMARK_URL_MAX),
    category: category.slice(0, SCHEMA_LIMITS.CATEGORY_MAX),
    customIcon,
    customImage,
    createdAt:
      typeof data.clientCreatedAt === 'number' &&
      Number.isFinite(data.clientCreatedAt)
        ? data.clientCreatedAt
        : Date.now(),
  };
}
