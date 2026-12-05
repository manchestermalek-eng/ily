export interface BookmarkItem {
  id: string;
  name: string;
  url: string;
  category: string;
  customIcon?: string;
  customImage?: string;
  createdAt: number;
}

export interface UserProfile {
  displayName: string;
  handle: string;
  bio: string;
  avatarUrl: string;
  statusText: string;
  statusEnabled: boolean;
}

export interface LauncherState {
  version: number;
  profile: UserProfile;
  bookmarks: BookmarkItem[];
}

export const DEFAULT_CATEGORIES = ['Most Visited', 'Favorites'] as const;

export const INITIAL_PROFILE: UserProfile = {
  displayName: 'Personal Workspace',
  handle: '@curated',
  bio: 'A quiet editorial space for the corners of the web you visit most.',
  avatarUrl: '',
  statusText: 'In Focus',
  statusEnabled: true,
};

export const INITIAL_LAUNCHER_STATE: LauncherState = {
  version: 1,
  profile: INITIAL_PROFILE,
  bookmarks: [],
};
