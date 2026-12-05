import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { BookmarkItem, ProfileBadge, UserProfile } from '../types/launcher';
import { createDefaultBadges, sanitizeBadgesList } from './badgeLogic';
import {
  docToBookmarkItem,
  docToUserProfile,
  sanitizeBookmarkDocInput,
  sanitizeUserProfileDocInput,
} from './firestoreData';
import { clampVolume, parseThemeMode, ThemeMode } from './themeAndAudioState';

export interface HydratedUserWorkspace {
  profile: UserProfile;
  theme: ThemeMode;
  ambientVolume: number;
}

function buildDefaultHandle(user: User): string {
  const base = (user.displayName || user.email?.split('@')[0] || 'curated')
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 24);
  return base ? `@${base}` : '@curated';
}

export async function ensureUserProfileDoc(
  user: User,
  fallbackTheme: ThemeMode,
  fallbackVolume: number
): Promise<HydratedUserWorkspace> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (snap.exists()) {
    return docToUserProfile(
      snap.data() as Record<string, unknown>,
      user.displayName || 'Personal Workspace'
    );
  }

  const clean = sanitizeUserProfileDocInput(user.uid, {
    displayName: user.displayName || 'Personal Workspace',
    handle: buildDefaultHandle(user),
    bio: '',
    avatarUrl: user.photoURL || '',
    bannerUrl: '',
    statusText: 'In Focus',
    statusEnabled: true,
    badges: createDefaultBadges(),
    theme: fallbackTheme,
    ambientVolume: fallbackVolume,
  });

  try {
    await setDoc(userRef, {
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, userPath);
  }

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

export function subscribeUserBookmarks(
  uid: string,
  onUpdate: (bookmarks: BookmarkItem[]) => void
): () => void {
  const path = `users/${uid}/bookmarks`;
  const bookmarksQuery = query(
    collection(db, path),
    where('ownerId', '==', uid),
    limit(100)
  );

  return onSnapshot(
    bookmarksQuery,
    (snapshot) => {
      const items: BookmarkItem[] = [];
      snapshot.forEach((docSnap) => {
        const mapped = docToBookmarkItem(
          docSnap.id,
          docSnap.data() as Record<string, unknown>
        );
        if (mapped) {
          items.push(mapped);
        }
      });
      items.sort((a, b) => b.createdAt - a.createdAt);
      onUpdate(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveUserProfileDoc(
  uid: string,
  profile: UserProfile
): Promise<void> {
  const path = `users/${uid}`;
  const clean = sanitizeUserProfileDocInput(uid, profile);

  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: clean.displayName,
      handle: clean.handle,
      bio: clean.bio,
      avatarUrl: clean.avatarUrl,
      bannerUrl: clean.bannerUrl,
      statusText: clean.statusText,
      statusEnabled: clean.statusEnabled,
      badges: clean.badges,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveUserBadgesDoc(
  uid: string,
  badges: ProfileBadge[]
): Promise<void> {
  const path = `users/${uid}`;
  const cleanBadges = sanitizeBadgesList(badges);
  try {
    await updateDoc(doc(db, 'users', uid), {
      badges: cleanBadges,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveUserThemeDoc(
  uid: string,
  theme: ThemeMode
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      theme: parseThemeMode(theme),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveUserVolumeDoc(
  uid: string,
  ambientVolume: number
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      ambientVolume: clampVolume(ambientVolume),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createBookmarkDoc(
  uid: string,
  bookmarkId: string,
  payload: {
    name: string;
    url: string;
    category: string;
    customIcon?: string;
    customImage?: string;
    clientCreatedAt: number;
  }
): Promise<void> {
  const path = `users/${uid}/bookmarks/${bookmarkId}`;
  const clean = sanitizeBookmarkDocInput(uid, payload);

  try {
    await setDoc(doc(db, 'users', uid, 'bookmarks', bookmarkId), {
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateBookmarkDoc(
  uid: string,
  bookmarkId: string,
  payload: {
    name: string;
    url: string;
    category: string;
    customIcon?: string;
    customImage?: string;
  }
): Promise<void> {
  const path = `users/${uid}/bookmarks/${bookmarkId}`;
  const clean = sanitizeBookmarkDocInput(uid, payload);

  try {
    await updateDoc(doc(db, 'users', uid, 'bookmarks', bookmarkId), {
      name: clean.name,
      url: clean.url,
      category: clean.category,
      customIcon: clean.customIcon,
      customImage: clean.customImage,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBookmarkDoc(
  uid: string,
  bookmarkId: string
): Promise<void> {
  const path = `users/${uid}/bookmarks/${bookmarkId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'bookmarks', bookmarkId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
