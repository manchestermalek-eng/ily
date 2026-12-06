import {
  type BookmarkItem,
  DEFAULT_CATEGORIES,
  INITIAL_PROFILE,
  type LauncherState,
  type UserProfile,
} from '../types/launcher.ts';
import { sanitizeBadgesList } from './badgeLogic.ts';

export interface BookmarkValidationResult {
  valid: boolean;
  errors: {
    name?: string;
    url?: string;
    category?: string;
    customImage?: string;
  };
  normalized?: {
    name: string;
    url: string;
    category: string;
    customIcon?: string;
    customImage?: string;
  };
}

export interface ImportParseResult {
  ok: boolean;
  error?: string;
  state?: LauncherState;
}

const DISALLOWED_PROTOCOLS = ['javascript:', 'data:', 'vbscript:', 'file:'];

export function normalizeUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }

  const lower = trimmed.toLowerCase();
  for (const proto of DISALLOWED_PROTOCOLS) {
    if (lower.startsWith(proto)) {
      return null;
    }
  }

  const hasProtocol = /^https?:\/\//i.test(trimmed);
  if (!hasProtocol && /^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
    return null;
  }

  const candidate = hasProtocol ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    const host = parsed.hostname;
    if (!host || (!host.includes('.') && host !== 'localhost')) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function extractDomain(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./i, '');
  } catch {
    return url;
  }
}

export function getFaviconUrl(url: string): string {
  const domain = extractDomain(url);
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
}

export function sanitizeMediaUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return '';
  }
  if (/^data:image\/(gif|png|jpeg|jpg|webp|svg\+xml);base64,/i.test(trimmed)) {
    return trimmed;
  }
  const normalized = normalizeUrl(trimmed);
  return normalized ?? '';
}

export function sanitizeAvatarUrl(rawUrl: string): string {
  return sanitizeMediaUrl(rawUrl);
}

export function validateBookmarkInput(input: {
  name: string;
  url: string;
  category: string;
  customIcon?: string;
  customImage?: string;
}): BookmarkValidationResult {
  const errors: BookmarkValidationResult['errors'] = {};
  const trimmedName = input.name.trim();
  const trimmedCategory = input.category.trim();
  const trimmedIcon = input.customIcon?.trim() || undefined;
  const rawImage = input.customImage?.trim() || '';

  if (!trimmedName) {
    errors.name = 'Please enter a website name.';
  } else if (trimmedName.length > 64) {
    errors.name = 'Name must be 64 characters or fewer.';
  }

  const normalizedUrl = normalizeUrl(input.url);
  if (!normalizedUrl) {
    errors.url = 'Enter a valid web address (e.g. github.com or https://linear.app).';
  }

  if (!trimmedCategory) {
    errors.category = 'Choose or enter a category tag.';
  } else if (trimmedCategory.length > 32) {
    errors.category = 'Category must be 32 characters or fewer.';
  }

  let normalizedImage: string | undefined;
  if (rawImage) {
    const sanitized = sanitizeMediaUrl(rawImage);
    if (!sanitized) {
      errors.customImage = 'Enter a valid image or GIF URL, or upload an image file.';
    } else {
      normalizedImage = sanitized;
    }
  }

  if (Object.keys(errors).length > 0 || !normalizedUrl) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    normalized: {
      name: trimmedName,
      url: normalizedUrl,
      category: trimmedCategory,
      customIcon: trimmedIcon,
      customImage: normalizedImage,
    },
  };
}

export function collectCategories(
  bookmarks: BookmarkItem[],
  baseCategories: readonly string[] = DEFAULT_CATEGORIES
): string[] {
  const seen = new Set<string>(['All']);
  const ordered: string[] = ['All'];

  for (const cat of baseCategories) {
    const clean = cat.trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      ordered.push(clean);
    }
  }

  for (const site of bookmarks) {
    const clean = site.category.trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      ordered.push(clean);
    }
  }

  return ordered;
}

export function filterBookmarks(
  bookmarks: BookmarkItem[],
  activeCategory: string,
  searchQuery: string
): BookmarkItem[] {
  const query = searchQuery.trim().toLowerCase();
  return bookmarks.filter((item) => {
    const matchesCategory =
      activeCategory === 'All' ||
      item.category.toLowerCase() === activeCategory.toLowerCase();
    if (!matchesCategory) {
      return false;
    }
    if (!query) {
      return true;
    }
    const domain = extractDomain(item.url).toLowerCase();
    return (
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      domain.includes(query) ||
      item.url.toLowerCase().includes(query)
    );
  });
}

export function serializeLauncherState(state: LauncherState): string {
  return JSON.stringify(state, null, 2);
}

function sanitizeProfile(raw: unknown): UserProfile {
  if (!raw || typeof raw !== 'object') {
    return { ...INITIAL_PROFILE };
  }
  const obj = raw as Record<string, unknown>;
  return {
    displayName:
      typeof obj.displayName === 'string' && obj.displayName.trim()
        ? obj.displayName.trim().slice(0, 60)
        : INITIAL_PROFILE.displayName,
    handle:
      typeof obj.handle === 'string' && obj.handle.trim()
        ? obj.handle.trim().slice(0, 40)
        : INITIAL_PROFILE.handle,
    bio:
      typeof obj.bio === 'string'
        ? obj.bio.trim().slice(0, 140)
        : INITIAL_PROFILE.bio,
    avatarUrl:
      typeof obj.avatarUrl === 'string' ? sanitizeMediaUrl(obj.avatarUrl) : '',
    bannerUrl:
      typeof obj.bannerUrl === 'string' ? sanitizeMediaUrl(obj.bannerUrl) : '',
    statusText:
      typeof obj.statusText === 'string' && obj.statusText.trim()
        ? obj.statusText.trim().slice(0, 32)
        : INITIAL_PROFILE.statusText,
    statusEnabled:
      typeof obj.statusEnabled === 'boolean'
        ? obj.statusEnabled
        : INITIAL_PROFILE.statusEnabled,
    badges: sanitizeBadgesList(obj.badges),
  };
}

export function parseImportedLauncherState(jsonText: string): ImportParseResult {
  const trimmed = jsonText.trim();
  if (!trimmed) {
    return { ok: false, error: 'Paste or upload a JSON backup first.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax. Please check the file contents.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Backup JSON must be an object with bookmarks and profile.' };
  }

  const record = parsed as Record<string, unknown>;
  if (!Array.isArray(record.bookmarks)) {
    return { ok: false, error: 'Missing a valid "bookmarks" array in backup JSON.' };
  }

  const sanitizedBookmarks: BookmarkItem[] = [];
  for (let i = 0; i < record.bookmarks.length; i += 1) {
    const entry = record.bookmarks[i];
    if (!entry || typeof entry !== 'object') {
      return { ok: false, error: `Bookmark entry #${i + 1} is malformed.` };
    }
    const item = entry as Record<string, unknown>;
    const validation = validateBookmarkInput({
      name: typeof item.name === 'string' ? item.name : '',
      url: typeof item.url === 'string' ? item.url : '',
      category:
        typeof item.category === 'string' && item.category.trim()
          ? item.category
          : 'Favorites',
      customIcon: typeof item.customIcon === 'string' ? item.customIcon : undefined,
      customImage: typeof item.customImage === 'string' ? item.customImage : undefined,
    });

    if (!validation.valid || !validation.normalized) {
      return {
        ok: false,
        error: `Bookmark #${i + 1} has an invalid name, URL, or picture.`,
      };
    }

    sanitizedBookmarks.push({
      id:
        typeof item.id === 'string' && item.id.trim()
          ? item.id.trim()
          : `site-${Date.now()}-${i}`,
      name: validation.normalized.name,
      url: validation.normalized.url,
      category: validation.normalized.category,
      customIcon: validation.normalized.customIcon,
      customImage: validation.normalized.customImage,
      createdAt:
        typeof item.createdAt === 'number' && Number.isFinite(item.createdAt)
          ? item.createdAt
          : Date.now() + i,
    });
  }

  return {
    ok: true,
    state: {
      version: 1,
      profile: sanitizeProfile(record.profile),
      bookmarks: sanitizedBookmarks,
    },
  };
}
