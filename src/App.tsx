import { useEffect, useMemo, useRef, useState } from 'react';
import { EditWebsitesModal } from './components/EditWebsitesModal';
import { Navbar } from './components/Navbar';
import { ProfileModal } from './components/ProfileModal';
import { WebsiteModal } from './components/WebsiteModal';
import { WorkspaceSection } from './components/WorkspaceSection';
import { BookmarkItem, LauncherState, UserProfile } from './types/launcher';
import { collectCategories, filterBookmarks } from './utils/launcherLogic';
import { loadLauncherState, saveLauncherState } from './utils/storage';

export default function App() {
  const [state, setState] = useState<LauncherState>(() => loadLauncherState());
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [websiteModalOpen, setWebsiteModalOpen] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<BookmarkItem | null>(null);
  const [editWebsitesModalOpen, setEditWebsitesModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    saveLauncherState(state);
  }, [state]);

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

  const categories = useMemo(
    () => collectCategories(state.bookmarks),
    [state.bookmarks]
  );

  // Reset active category to 'All' if a custom category no longer exists
  useEffect(() => {
    if (!categories.includes(activeCategory)) {
      setActiveCategory('All');
    }
  }, [categories, activeCategory]);

  const filteredBookmarks = useMemo(
    () => filterBookmarks(state.bookmarks, activeCategory, searchQuery),
    [state.bookmarks, activeCategory, searchQuery]
  );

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
    setState((prev) => {
      if (payload.id) {
        return {
          ...prev,
          bookmarks: prev.bookmarks.map((item) =>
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
          ),
        };
      }

      const newBookmark: BookmarkItem = {
        id: `site-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: payload.name,
        url: payload.url,
        category: payload.category,
        customIcon: payload.customIcon,
        customImage: payload.customImage,
        createdAt: Date.now(),
      };

      return {
        ...prev,
        bookmarks: [newBookmark, ...prev.bookmarks],
      };
    });

    setWebsiteModalOpen(false);
    setEditingBookmark(null);
  };

  const handleUpdateBookmarkInEditModal = (payload: {
    id: string;
    name: string;
    url: string;
    category: string;
    customIcon?: string;
    customImage?: string;
  }) => {
    setState((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.map((item) =>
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
      ),
    }));
  };

  const handleDeleteWebsite = (bookmark: BookmarkItem) => {
    setState((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.filter((item) => item.id !== bookmark.id),
    }));
  };

  const handleSaveProfile = (updatedProfile: UserProfile) => {
    setState((prev) => ({
      ...prev,
      profile: updatedProfile,
    }));
    setProfileModalOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#1E1B1D]">
      <Navbar onAddWebsite={openAddWebsite} />

      <main className="flex-1 flex flex-col">
        <WorkspaceSection
          profile={state.profile}
          bookmarks={state.bookmarks}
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

      <footer className="relative z-10 bg-[#F7ECEE]/85 backdrop-blur-sm border-t border-[#E6DADC] px-6 py-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8C7F82]">
          <span>bespoke · Personal Web Launcher</span>
          <span>Stored privately in your browser</span>
        </div>
      </footer>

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
        bookmarks={state.bookmarks}
        onClose={() => setEditWebsitesModalOpen(false)}
        onAddNew={openAddWebsite}
        onSaveBookmark={handleUpdateBookmarkInEditModal}
        onDeleteBookmark={handleDeleteWebsite}
      />

      <ProfileModal
        isOpen={profileModalOpen}
        profile={state.profile}
        onClose={() => setProfileModalOpen(false)}
        onSave={handleSaveProfile}
      />
    </div>
  );
}
