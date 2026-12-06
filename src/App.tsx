import { useEffect, useMemo, useRef, useState } from 'react';
import { EditWebsitesModal } from './components/EditWebsitesModal';
import { FooterBar } from './components/FooterBar';
import { Navbar } from './components/Navbar';
import { ProfileModal } from './components/ProfileModal';
import { WebsiteModal } from './components/WebsiteModal';
import { WorkspaceSection } from './components/WorkspaceSection';
import { BookmarkItem, UserProfile } from './types/launcher';
import { AmbientSoundscapeEngine } from './utils/ambientAudio';
import { collectCategories, filterBookmarks } from './utils/launcherLogic';
import { loadLauncherState, saveLauncherState } from './utils/storage';
import {
  clampVolume,
  loadAmbientVolume,
  loadThemeMode,
  saveAmbientVolume,
  saveThemeMode,
  ThemeMode,
} from './utils/themeAndAudioState';

export default function App() {
  const initialStateRef = useRef(loadLauncherState());

  const [profile, setProfile] = useState<UserProfile>(
    () => initialStateRef.current.profile
  );
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(
    () => initialStateRef.current.bookmarks
  );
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

  // Persist workspace profile & shortcuts locally whenever updated
  useEffect(() => {
    saveLauncherState({
      version: 1,
      profile,
      bookmarks,
    });
  }, [profile, bookmarks]);

  // Sync Night Sakura (.dark) class on <html> and persist theme mode
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'night') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemeMode(theme);
  }, [theme]);

  useEffect(() => {
    saveAmbientVolume(audioVolume);
    audioEngineRef.current?.setVolume(audioVolume);
  }, [audioVolume]);

  useEffect(() => {
    return () => {
      audioEngineRef.current?.destroy();
      audioEngineRef.current = null;
    };
  }, []);

  // '/' keyboard shortcut focuses the workspace search filter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) {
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
  }, [websiteModalOpen, editWebsitesModalOpen, profileModalOpen]);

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
    setAudioVolume(clampVolume(nextVol));
  };

  const openAddWebsite = () => {
    setEditingBookmark(null);
    setWebsiteModalOpen(true);
  };

  const openEditWebsite = (bookmark: BookmarkItem) => {
    setEditingBookmark(bookmark);
    setWebsiteModalOpen(true);
  };

  const handleSaveWebsite = (payload: {
    id?: string;
    name: string;
    url: string;
    category: string;
    customIcon?: string;
    customImage?: string;
  }) => {
    setWebsiteModalOpen(false);
    setEditingBookmark(null);

    if (payload.id) {
      setBookmarks((prev) =>
        prev.map((item) =>
          item.id === payload.id
            ? {
                ...item,
                name: payload.name,
                url: payload.url,
                category: payload.category,
                customIcon: payload.customIcon,
                customImage: payload.customImage,
              }
            : item
        )
      );
    } else {
      const bookmarkId = `site-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}`;
      const nextItem: BookmarkItem = {
        id: bookmarkId,
        name: payload.name,
        url: payload.url,
        category: payload.category,
        customIcon: payload.customIcon,
        customImage: payload.customImage,
        createdAt: Date.now(),
      };
      setBookmarks((prev) => [nextItem, ...prev]);
    }
  };

  const handleUpdateBookmarkInEditModal = (payload: {
    id: string;
    name: string;
    url: string;
    category: string;
    customIcon?: string;
    customImage?: string;
  }) => {
    setBookmarks((prev) =>
      prev.map((item) =>
        item.id === payload.id
          ? {
              ...item,
              name: payload.name,
              url: payload.url,
              category: payload.category,
              customIcon: payload.customIcon,
              customImage: payload.customImage,
            }
          : item
      )
    );
  };

  const handleDeleteWebsite = (bookmark: BookmarkItem) => {
    setBookmarks((prev) => prev.filter((item) => item.id !== bookmark.id));
  };

  const handleSaveProfile = (updatedProfile: UserProfile) => {
    setProfile(updatedProfile);
    setProfileModalOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDFD] dark:bg-[#12101A] text-[#2C2528] dark:text-[#F5EFF2] transition-colors duration-300 ease-in-out">
      <Navbar onAddWebsite={openAddWebsite} />

      <main className="flex-1 flex flex-col">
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
      </main>

      <FooterBar
        theme={theme}
        onChangeTheme={setTheme}
        audioPlaying={audioPlaying}
        audioVolume={audioVolume}
        onToggleAudio={handleToggleAudio}
        onChangeVolume={handleVolumeChange}
      />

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
    </div>
  );
}
