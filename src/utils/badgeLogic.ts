import type { BadgeTone, ProfileBadge } from '../types/launcher.ts';

export const MAX_PROFILE_BADGES = 24;
export const MAX_BADGE_LABEL_LENGTH = 24;
export const MAX_BADGE_SYMBOL_LENGTH = 8;

export const BADGE_TONES: readonly BadgeTone[] = [
  'gold',
  'ice',
  'blue',
  'sakura',
  'xmas',
  'rose',
  'lavender',
  'sage',
] as const;

export interface BadgeToneOption {
  tone: BadgeTone;
  label: string;
  swatchClass: string;
  pillClass: string;
}

export const BADGE_TONE_STYLES: Record<BadgeTone, BadgeToneOption> = {
  gold: {
    tone: 'gold',
    label: 'Champagne Gold',
    swatchClass:
      'bg-[#FEF3C7] border-[#E5C97B] dark:bg-[rgba(251,191,36,0.22)] dark:border-[rgba(251,191,36,0.45)]',
    pillClass:
      'bg-[#FEF3C7]/85 border-[#E6CA82]/80 text-[#735312] dark:bg-[rgba(251,191,36,0.14)] dark:border-[rgba(251,191,36,0.34)] dark:text-[#FDE68A]',
  },
  ice: {
    tone: 'ice',
    label: 'Frost Ice',
    swatchClass:
      'bg-[#E0F2FE] border-[#93C5FD] dark:bg-[rgba(125,211,252,0.2)] dark:border-[rgba(125,211,252,0.45)]',
    pillClass:
      'bg-[#E0F2FE]/85 border-[#93C5FD]/70 text-[#1B4D72] dark:bg-[rgba(125,211,252,0.14)] dark:border-[rgba(125,211,252,0.32)] dark:text-[#BAE6FD]',
  },
  blue: {
    tone: 'blue',
    label: 'Periwinkle Blue',
    swatchClass:
      'bg-[#DBEAFE] border-[#93B4F5] dark:bg-[rgba(147,197,253,0.2)] dark:border-[rgba(147,197,253,0.45)]',
    pillClass:
      'bg-[#DBEAFE]/85 border-[#93B4F5]/75 text-[#1E3A8A] dark:bg-[rgba(147,197,253,0.14)] dark:border-[rgba(147,197,253,0.32)] dark:text-[#BFDBFE]',
  },
  sakura: {
    tone: 'sakura',
    label: 'Sakura Pink',
    swatchClass:
      'bg-[#FADADD] border-[#F49AC2] dark:bg-[rgba(244,154,194,0.24)] dark:border-[rgba(244,154,194,0.5)]',
    pillClass:
      'bg-[#FADADD]/85 border-[#F49AC2]/75 text-[#7A294E] dark:bg-[rgba(244,154,194,0.16)] dark:border-[rgba(244,154,194,0.38)] dark:text-[#FBCFE8]',
  },
  xmas: {
    tone: 'xmas',
    label: 'Pine & Cranberry',
    swatchClass:
      'bg-gradient-to-r from-[#DCFCE7] to-[#FCE7F3] border-[#C7D3C5] dark:from-[rgba(74,222,128,0.2)] dark:to-[rgba(244,114,182,0.2)] dark:border-[rgba(244,154,194,0.42)]',
    pillClass:
      'bg-gradient-to-r from-[#DCFCE7]/85 to-[#FCE7F3]/85 border-[#C8D3C4] text-[#354A39] dark:from-[rgba(74,222,128,0.13)] dark:to-[rgba(244,114,182,0.15)] dark:border-[rgba(244,154,194,0.3)] dark:text-[#E2F6E9]',
  },
  rose: {
    tone: 'rose',
    label: 'Blush Rose',
    swatchClass:
      'bg-[#FFE4E6] border-[#FDA4AF] dark:bg-[rgba(251,113,133,0.2)] dark:border-[rgba(251,113,133,0.45)]',
    pillClass:
      'bg-[#FFE4E6]/85 border-[#FDA4AF]/70 text-[#88223C] dark:bg-[rgba(251,113,133,0.15)] dark:border-[rgba(251,113,133,0.32)] dark:text-[#FECDD3]',
  },
  lavender: {
    tone: 'lavender',
    label: 'Soft Lavender',
    swatchClass:
      'bg-[#EDE9FE] border-[#C4B5FD] dark:bg-[rgba(196,181,253,0.2)] dark:border-[rgba(196,181,253,0.45)]',
    pillClass:
      'bg-[#EDE9FE]/85 border-[#C4B5FD]/75 text-[#4C1D95] dark:bg-[rgba(196,181,253,0.14)] dark:border-[rgba(196,181,253,0.32)] dark:text-[#DDD6FE]',
  },
  sage: {
    tone: 'sage',
    label: 'Muted Sage',
    swatchClass:
      'bg-[#ECFDF5] border-[#A7F3D0] dark:bg-[rgba(110,231,183,0.18)] dark:border-[rgba(110,231,183,0.42)]',
    pillClass:
      'bg-[#ECFDF5]/85 border-[#A7F3D0]/80 text-[#14532D] dark:bg-[rgba(110,231,183,0.13)] dark:border-[rgba(110,231,183,0.3)] dark:text-[#A7F3D0]',
  },
};

export const PRESET_BADGES: readonly ProfileBadge[] = [
  {
    id: 'owner',
    label: 'owner',
    symbol: '♛',
    tone: 'gold',
    enabled: false,
    isPreset: true,
  },
  {
    id: 'winter',
    label: 'winter',
    symbol: '❄',
    tone: 'ice',
    enabled: false,
    isPreset: true,
  },
  {
    id: 'blue',
    label: 'blue',
    symbol: '✦',
    tone: 'blue',
    enabled: false,
    isPreset: true,
  },
  {
    id: 'sak',
    label: 'sak',
    symbol: '✿',
    tone: 'sakura',
    enabled: true,
    isPreset: true,
  },
  {
    id: 'xmas',
    label: 'xmas',
    symbol: '✧',
    tone: 'xmas',
    enabled: false,
    isPreset: true,
  },
  {
    id: 'ily',
    label: 'ily',
    symbol: '♡',
    tone: 'rose',
    enabled: false,
    isPreset: true,
  },
];

export function createDefaultBadges(): ProfileBadge[] {
  return PRESET_BADGES.map((b) => ({ ...b }));
}

export function isValidBadgeTone(tone: unknown): tone is BadgeTone {
  return typeof tone === 'string' && (BADGE_TONES as readonly string[]).includes(tone);
}

export function sanitizeBadgesList(raw: unknown): ProfileBadge[] {
  if (!Array.isArray(raw)) {
    return createDefaultBadges();
  }

  const presetMap = new Map<string, ProfileBadge>(
    PRESET_BADGES.map((preset) => [preset.id, preset])
  );
  const seenIds = new Set<string>();
  const clean: ProfileBadge[] = [];

  for (const item of raw) {
    if (clean.length >= MAX_PROFILE_BADGES) break;
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;

    const rawId = typeof obj.id === 'string' ? obj.id.trim() : '';
    const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
    if (!safeId || seenIds.has(safeId)) continue;

    const preset = presetMap.get(safeId);
    const label = preset
      ? preset.label
      : (typeof obj.label === 'string' ? obj.label.trim() : '').slice(
          0,
          MAX_BADGE_LABEL_LENGTH
        );
    if (!label) continue;

    const symbol = preset
      ? preset.symbol
      : (typeof obj.symbol === 'string' ? obj.symbol.trim() : '').slice(
          0,
          MAX_BADGE_SYMBOL_LENGTH
        );
    const tone: BadgeTone = preset
      ? preset.tone
      : isValidBadgeTone(obj.tone)
      ? obj.tone
      : 'sakura';
    const enabled = typeof obj.enabled === 'boolean' ? obj.enabled : Boolean(preset?.enabled);

    seenIds.add(safeId);
    clean.push({
      id: safeId,
      label,
      symbol,
      tone,
      enabled,
      isPreset: Boolean(preset),
    });
  }

  // Ensure every preset exists in the user's badge checklist even if missing from older data
  for (const preset of PRESET_BADGES) {
    if (!seenIds.has(preset.id) && clean.length < MAX_PROFILE_BADGES) {
      seenIds.add(preset.id);
      clean.push({ ...preset, enabled: false });
    }
  }

  return clean;
}

export function toggleBadgeVisibility(
  badges: ProfileBadge[],
  badgeId: string
): ProfileBadge[] {
  return badges.map((badge) =>
    badge.id === badgeId ? { ...badge, enabled: !badge.enabled } : badge
  );
}

export function moveBadgeByOffset(
  badges: ProfileBadge[],
  badgeId: string,
  offset: -1 | 1
): ProfileBadge[] {
  const index = badges.findIndex((b) => b.id === badgeId);
  if (index === -1) return badges;
  const targetIndex = index + offset;
  if (targetIndex < 0 || targetIndex >= badges.length) return badges;

  const next = [...badges];
  const [moved] = next.splice(index, 1);
  next.splice(targetIndex, 0, moved);
  return next;
}

export function reorderBadgesByIds(
  badges: ProfileBadge[],
  draggedId: string,
  targetId: string
): ProfileBadge[] {
  if (draggedId === targetId) return badges;
  const fromIndex = badges.findIndex((b) => b.id === draggedId);
  const toIndex = badges.findIndex((b) => b.id === targetId);
  if (fromIndex === -1 || toIndex === -1) return badges;

  const next = [...badges];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function createCustomBadge(
  badges: ProfileBadge[],
  input: { label: string; symbol?: string; tone: BadgeTone }
): { ok: boolean; error?: string; badges?: ProfileBadge[]; created?: ProfileBadge } {
  const label = input.label.trim().slice(0, MAX_BADGE_LABEL_LENGTH);
  if (!label) {
    return { ok: false, error: 'Enter a short badge label.' };
  }
  if (badges.length >= MAX_PROFILE_BADGES) {
    return {
      ok: false,
      error: `Maximum of ${MAX_PROFILE_BADGES} badges reached.`,
    };
  }
  const duplicate = badges.some(
    (b) => b.label.toLowerCase() === label.toLowerCase()
  );
  if (duplicate) {
    return { ok: false, error: 'A badge with that label already exists.' };
  }

  const symbol = (input.symbol ?? '').trim().slice(0, MAX_BADGE_SYMBOL_LENGTH);
  const tone = isValidBadgeTone(input.tone) ? input.tone : 'sakura';
  const id = `custom-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;

  const created: ProfileBadge = {
    id,
    label,
    symbol,
    tone,
    enabled: true,
    isPreset: false,
  };

  return {
    ok: true,
    created,
    badges: [...badges, created],
  };
}

export function deleteCustomBadge(
  badges: ProfileBadge[],
  badgeId: string
): ProfileBadge[] {
  return badges.filter((badge) => badge.isPreset || badge.id !== badgeId);
}
