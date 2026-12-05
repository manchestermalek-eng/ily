import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { AuthGate } from './components/AuthGate';
import { EditWebsitesModal } from './components/EditWebsitesModal';
import { FooterBar } from './components/FooterBar';
import { Navbar } from './components/Navbar';
import { ProfileModal } from './components/ProfileModal';
import { SakuraAtmosphere } from './components/SakuraAtmosphere';
import { WebsiteModal } from './components/WebsiteModal';
import { WorkspaceSection } from './components/WorkspaceSection';
import { auth } from './firebase';
import {
  BookmarkItem,
  INITIAL_PROFILE,
  UserProfile,
} from './types/launcher';
import { AmbientSoundscapeEngine } from './utils/ambientAudio';
import {
  createBookmarkDoc,
  deleteBookmarkDoc,
  ensureUserProfileDoc,
  saveUserProfileDoc,
  saveUserThemeDoc,
  saveUserVolumeDoc,
  subscribeUserBookmarks,
  updateBookmarkDoc,
} from './utils/firestoreService';
import { collectCategories, filterBookmarks } from './utils/launcherLogic';
import {
  clampVolume,
  loadAmbientVolume,
  loadThemeMode,
  saveAmbientVolume,
  saveThemeMode,
  ThemeMode,
} from './utils/themeAndAudioState';

export default function App() {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [workspaceReady, setWorkspaceReady] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [profile, setProfile] = useState<UserProfile>({
    ...INITIAL_PROFILE,
    bio: '',
  });
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [theme, setTheme] = useState<ThemeMode>(() => loadThemeMode());
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioVolume, setAudioVolume] = useState<number>(() =>
    loadAmbientVolume()
  );

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [websiteModalOpen, setWebsiteModalOpen] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<BookmarkItem | null>(
    null
  );
  const [editWebsitesModalOpen, setEditWebsitesModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const audioEngineRef = useRef<AmbientSoundscapeEngine | null>(null);
  const volumeDebounceRef = useRef<number | null>(null);
  const lastSyncedVolumeRef = useRef<number>(audioVolume);
  const initialThemeRef = useRef<ThemeMode>(theme);
  const initialVolumeRef = useRef<number>(audioVolume);

  if (fatalError) {
    throw fatalError;
  }

  // Subscribe to persistent Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!user) {
        setWorkspaceReady(false);
        setBookmarks([]);
        setProfile({ ...INITIAL_PROFILE, bio: '' });
      }
    });
    return unsubscribe;
  }, []);

  // Hydrate profile from Firestore and attach scoped bookmarks listener once signed in
  useEffect(() => {
    if (!authReady || !authUser) return;

    let cancelled = false;
    let unsubscribeBookmarks: (() => void) | null = null;

    const uid = authUser.uid;
    setWorkspaceReady(false);

    ensureUserProfileDoc(
      authUser,
      initialThemeRef.current,
      initialVolumeRef.current
    )
      .then((hydrated) => {
        if (cancelled) return;
        setProfile(hydrated.profile);
        setTheme(hydrated.theme);
        setAudioVolume(hydrated.ambientVolume);
        lastSyncedVolumeRef.current = hydrated.ambientVolume;
        setWorkspaceReady(true);

        unsubscribeBookmarks = subscribeUserBookmarks(uid, (nextBookmarks) => {
          if (!cancelled) {
            setBookmarks(nextBookmarks);
          }
        });
      })
      .catch((err) => {
        if (!cancelled) {
          setFatalError(
            err instanceof Error ? err : new Error(String(err))
          );
        }
      });

    return () => {
      cancelled = true;
      if (unsubscribeBookmarks) {
        unsubscribeBookmarks();
      }
    };
  }, [authReady, authUser]);

  // Sync Night Sakura (.dark) class on <html> and mirror theme to pre-paint storage key
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'night') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemeMode(theme);
    initialThemeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    saveAmbientVolume(audioVolume);
    initialVolumeRef.current = audioVolume;
    audioEngineRef.current?.setVolume(audioVolume);
  }, [audioVolume]);

  useEffect(() => {
    return () => {
      if (volumeDebounceRef.current !== null) {
        window.clearTimeout(volumeDebounceRef.current);
      }
      audioEngineRef.current?.destroy();
      audioEngineRef.current = null;
    };
  }, []);

  // '/' keyboard shortcut focuses the workspace search filter when logged in
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        !authUser ||
        !workspaceReady ||
        e.key !== '/' ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (
        isTyping ||
        websiteModalOpen ||
        editWebsitesModalOpen ||
        profileModalOpen
      ) {
        return;
      }

      e.preventDefault();
      searchInputRef.current?.focus();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    authUser,
    workspaceReady,
    websiteModalOpen,
    editWebsitesModalOpen,
    profileModalOpen,
  ]);

  const categories = useMemo(() => collectCategories(bookmarks), [bookmarks]);

  useEffect(() => {
    if (!categories.includes(activeCategory)) {
      setActiveCategory('All');
    }
  }, [categories, activeCategory]);

  const filteredBookmarks = useMemo(
    () => filterBookmarks(bookmarks, activeCategory, searchQuery),
    [bookmarks, activeCategory, searchQuery]
  );

  const handleChangeTheme = (nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    if (authUser && workspaceReady) {
      saveUserThemeDoc(authUser.uid, nextTheme).catch((err) => {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      });
    }
  };

  const handleLogout = async () => {
    setWebsiteModalOpen(false);
    setEditWebsitesModalOpen(false);
    setProfileModalOpen(false);
    setEditingBookmark(null);
    setActiveCategory('All');
    setSearchQuery('');
    await signOut(auth);
  };

  const handleToggleAudio = async () => {
    if (!audioEngineRef.current) {
      audioEngineRef.current = new AmbientSoundscapeEngine();
    }
    if (audioPlaying) {
      audioEngineRef.current.stop();
      setAudioPlaying(false);
    } else {
      try {
        await audioEngineRef.current.start(audioVolume);
        setAudioPlaying(true);
      } catch {
        setAudioPlaying(false);
      }
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    const clamped = clampVolume(nextVol);
    setAudioVolume(clamped);

    if (authUser && workspaceReady) {
      if (volumeDebounceRef.current !== null) {
        window.clearTimeout(volumeDebounceRef.current);
      }
      volumeDebounceRef.current = window.setTimeout(() => {
        if (lastSyncedVolumeRef.current === clamped) return;
        lastSyncedVolumeRef.current = clamped;
        saveUserVolumeDoc(authUser.uid, clamped).catch((err) => {
          setFatalError(err instanceof Error ? err : new Error(String(err)));
        });
      }, 1200);
    }
  };

  const openAddWebsite = () => {
    setEditingBookmark(null);
    setWebsiteModalOpen(true);
  };

  const openEditWebsite = (bookmark: BookmarkItem) => {
    setEditingBookmark(bookmark);
    setWebsiteModalOpen(true);
  };

  const handleSaveWebsite = async (payload: {
    id?: string;
    name: string;
    url: string;
    category: string;
    customIcon?: string;
    customImage?: string;
  }) => {
    if (!authUser) return;
    setWebsiteModalOpen(false);
    setEditingBookmark(null);

    try {
      if (payload.id) {
        await updateBookmarkDoc(authUser.uid, payload.id, {
          name: payload.name,
          url: payload.url,
          category: payload.category,
          customIcon: payload.customIcon,
          customImage: payload.customImage,
        });
      } else {
        const bookmarkId = `site-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 7)}`;
        await createBookmarkDoc(authUser.uid, bookmarkId, {
          name: payload.name,
          url: payload.url,
          category: payload.category,
          customIcon: payload.customIcon,
          customImage: payload.customImage,
          clientCreatedAt: Date.now(),
        });
      }
    } catch (err) {
      setFatalError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleUpdateBookmarkInEditModal = async (payload: {
    id: string;
    name: string;
    url: string;
    category: string;
    customIcon?: string;
    customImage?: string;
  }) => {
    if (!authUser) return;
    try {
      await updateBookmarkDoc(authUser.uid, payload.id, {
        name: payload.name,
        url: payload.url,
        category: payload.category,
        customIcon: payload.customIcon,
        customImage: payload.customImage,
      });
    } catch (err) {
      setFatalError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleDeleteWebsite = async (bookmark: BookmarkItem) => {
    if (!authUser) return;
    try {
      await deleteBookmarkDoc(authUser.uid, bookmark.id);
    } catch (err) {
      setFatalError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleSaveProfile = async (updatedProfile: UserProfile) => {
    if (!authUser) return;
    setProfile(updatedProfile);
    setProfileModalOpen(false);
    try {
      await saveUserProfileDoc(authUser.uid, updatedProfile);
    } catch (err) {
      setFatalError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const isAuthenticated = Boolean(authUser);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDFD] dark:bg-[#12101A] text-[#2C2528] dark:text-[#F5EFF2] transition-colors duration-300 ease-in-out">
      <Navbar
        isAuthenticated={isAuthenticated && workspaceReady}
        onAddWebsite={openAddWebsite}
      />

      <main className="flex-1 flex flex-col">
        {!authReady || (authUser && !workspaceReady) ? (
          <section
            aria-label="Loading workspace"
            className="relative flex-1 w-full flex items-center justify-center px-5 py-14"
          >
            <SakuraAtmosphere />
            <div className="theme-surface relative z-10 rounded-2xl border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] bg-[#FFFDFD]/85 dark:bg-[rgba(30,25,42,0.65)] backdrop-blur-[12px] px-7 py-5 text-center shadow-sm">
              <p className="font-serif text-lg text-[#2C2528] dark:text-[#F5EFF2]">
                Opening your space...
              </p>
            </div>
          </section>
        ) : authUser ? (
          <WorkspaceSection
            profile={profile}
            bookmarks={bookmarks}
            filteredBookmarks={filteredBookmarks}
            categories={categories}
            activeCategory={activeCategory}
            searchQuery={searchQuery}
            searchInputRef={searchInputRef}
            onSelectCategory={setActiveCategory}
            onSearchChange={setSearchQuery}
            onAddWebsite={openAddWebsite}
            onEditWebsites={() => setEditWebsitesModalOpen(true)}
            onEditWebsite={openEditWebsite}
            onDeleteWebsite={handleDeleteWebsite}
            onEditProfile={() => setProfileModalOpen(true)}
            onResetFilters={() => {
              setActiveCategory('All');
              setSearchQuery('');
            }}
          />
        ) : (
          <AuthGate />
        )}
      </main>

      <FooterBar
        theme={theme}
        onChangeTheme={handleChangeTheme}
        audioPlaying={audioPlaying}
        audioVolume={audioVolume}
        onToggleAudio={handleToggleAudio}
        onChangeVolume={handleVolumeChange}
        isAuthenticated={isAuthenticated}
        username={profile.displayName}
        onLogout={handleLogout}
      />

      {isAuthenticated && workspaceReady && (
        <>
          <WebsiteModal
            isOpen={websiteModalOpen}
            editingBookmark={editingBookmark}
            existingCategories={categories}
            onClose={() => {
              setWebsiteModalOpen(false);
              setEditingBookmark(null);
            }}
            onSave={handleSaveWebsite}
          />

          <EditWebsitesModal
            isOpen={editWebsitesModalOpen}
            bookmarks={bookmarks}
            onClose={() => setEditWebsitesModalOpen(false)}
            onAddNew={openAddWebsite}
            onSaveBookmark={handleUpdateBookmarkInEditModal}
            onDeleteBookmark={handleDeleteWebsite}
          />

          <ProfileModal
            isOpen={profileModalOpen}
            profile={profile}
            onClose={() => setProfileModalOpen(false)}
            onSave={handleSaveProfile}
          />
        </>
      )}
    </div>
  );
}
