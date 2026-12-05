import React from 'react';
import { Pencil, Plus, Search, X } from 'lucide-react';
import { BookmarkItem, UserProfile } from '../types/launcher';
import { BookmarkCard } from './BookmarkCard';
import { ProfileBanner } from './ProfileBanner';
import { SakuraAtmosphere } from './SakuraAtmosphere';

interface WorkspaceSectionProps {
  profile: UserProfile;
  bookmarks: BookmarkItem[];
  filteredBookmarks: BookmarkItem[];
  categories: string[];
  activeCategory: string;
  searchQuery: string;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onSelectCategory: (category: string) => void;
  onSearchChange: (value: string) => void;
  onAddWebsite: () => void;
  onEditWebsites: () => void;
  onEditWebsite: (bookmark: BookmarkItem) => void;
  onDeleteWebsite: (bookmark: BookmarkItem) => void;
  onEditProfile: () => void;
  onResetFilters: () => void;
}

export const WorkspaceSection: React.FC<WorkspaceSectionProps> = ({
  profile,
  bookmarks,
  filteredBookmarks,
  categories,
  activeCategory,
  searchQuery,
  searchInputRef,
  onSelectCategory,
  onSearchChange,
  onAddWebsite,
  onEditWebsites,
  onEditWebsite,
  onDeleteWebsite,
  onEditProfile,
  onResetFilters,
}) => {
  return (
    <section
      id="workspace"
      aria-label="Personal bookmark workspace"
      className="relative flex-1 w-full scroll-mt-16 px-5 sm:px-8 pb-20"
    >
      <SakuraAtmosphere />

      <div className="relative z-10 max-w-5xl mx-auto">
        <ProfileBanner
          profile={profile}
          bookmarkCount={bookmarks.length}
          onEditProfile={onEditProfile}
        />

        {/* Workspace Controls: Category Filters + Search + Compact '+' & 'Edit' */}
        <div
          id="shortcuts"
          className="scroll-mt-20 pt-8 pb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          {/* Category Filter Bar */}
          <div
            role="tablist"
            aria-label="Filter shortcuts by category"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          >
            {categories.map((category) => {
              const isActive = activeCategory === category;
              const count =
                category === 'All'
                  ? bookmarks.length
                  : bookmarks.filter(
                      (b) => b.category.toLowerCase() === category.toLowerCase()
                    ).length;

              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => onSelectCategory(category)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C2528] dark:focus-visible:ring-[#F49AC2] ${
                    isActive
                      ? 'bg-[#2C2528] text-[#FFFDFD] dark:bg-[#F49AC2] dark:text-[#12101A]'
                      : 'bg-[#FFFDFD]/88 dark:bg-[rgba(30,25,42,0.65)] backdrop-blur-md text-[#5C4E52] dark:text-[#D9CFE2] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] hover:border-[#F49AC2] dark:hover:border-[rgba(244,154,194,0.5)] hover:text-[#2C2528] dark:hover:text-[#F5EFF2]'
                  }`}
                >
                  <span>{category}</span>
                  {count > 0 && (
                    <span
                      className={`tabular-nums text-[11px] ${
                        isActive
                          ? 'text-[#F49AC2] dark:text-[#2C2528]/80'
                          : 'text-[#8C7F82] dark:text-[#B5A9C4]'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Search + Compact '+' Add Website + 'Edit' Button */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <label htmlFor="workspace-search" className="sr-only">
                Search shortcuts
              </label>
              <Search
                className="w-4 h-4 text-[#8C7F82] dark:text-[#B5A9C4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id="workspace-search"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search shortcuts..."
                className="w-full pl-9 pr-10 py-2 text-sm bg-[#FFFDFD]/90 dark:bg-[rgba(30,25,42,0.65)] backdrop-blur-md text-[#2C2528] dark:text-[#F5EFF2] placeholder:text-[#8C7F82] dark:placeholder:text-[#9D90B0] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] focus:border-[#2C2528] dark:focus:border-[#F49AC2] rounded-full focus:outline-none transition-colors duration-200"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-[#8C7F82] dark:text-[#B5A9C4] hover:text-[#2C2528] dark:hover:text-[#F5EFF2] hover:bg-[#FFF0F5] dark:hover:bg-[#2B233D] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : (
                <kbd
                  aria-hidden="true"
                  className="hidden sm:inline-flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-medium text-[#8C7F82] dark:text-[#B5A9C4] bg-[#FFF0F5] dark:bg-[#241E34] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] rounded"
                >
                  /
                </kbd>
              )}
            </div>

            <button
              type="button"
              onClick={onAddWebsite}
              aria-label="Add website"
              title="Add website"
              className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#FFFDFD] bg-[#2C2528] hover:bg-[#3E3539] dark:bg-[#F49AC2] dark:hover:bg-[#F7B1D0] dark:text-[#12101A] transition-colors duration-200 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C2528] dark:focus-visible:ring-[#F49AC2]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onEditWebsites}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFFDFD]/90 dark:bg-[rgba(30,25,42,0.65)] backdrop-blur-md hover:bg-[#FFF0F5] dark:hover:bg-[#2B233D] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] hover:border-[#F49AC2] dark:hover:border-[rgba(244,154,194,0.5)] rounded-full transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C2528] dark:focus-visible:ring-[#F49AC2]"
            >
              <Pencil className="w-3.5 h-3.5 text-[#8C7F82] dark:text-[#F49AC2]" aria-hidden="true" />
              <span>Edit</span>
            </button>
          </div>
        </div>

        {/* Bento Bookmark Grid or Intentional Empty State */}
        {bookmarks.length === 0 ? (
          <div
            data-testid="empty-workspace-state"
            className="theme-surface mt-2 rounded-2xl border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] bg-[#FFFDFD]/88 dark:bg-[rgba(30,25,42,0.65)] backdrop-blur-md py-16 px-6 text-center"
          >
            <div className="mx-auto w-12 h-12 rounded-full bg-[#FFF0F5] dark:bg-[#261F36] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] flex items-center justify-center mb-5">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 3C14.2 6.2 15.8 9.2 15.2 12.2C14.8 14.5 13.5 16 12 17C10.5 16 9.2 14.5 8.8 12.2C8.2 9.2 9.8 6.2 12 3Z"
                  fill="#F49AC2"
                />
                <circle
                  cx="12"
                  cy="18.5"
                  r="1.5"
                  className="fill-[#2C2528] dark:fill-[#F5EFF2]"
                />
              </svg>
            </div>
            <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#2C2528] dark:text-[#F5EFF2]">
              Your space is ready
            </h3>
            <p className="text-sm text-[#6E6266] dark:text-[#C5BAD3] mt-2 max-w-md mx-auto leading-relaxed">
              No shortcuts added yet. Click &apos;+&apos; to curate your space.
            </p>
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={onAddWebsite}
                aria-label="Add website"
                title="Add website"
                className="w-11 h-11 rounded-full inline-flex items-center justify-center bg-[#2C2528] hover:bg-[#3E3539] text-[#FFFDFD] dark:bg-[#F49AC2] dark:hover:bg-[#F7B1D0] dark:text-[#12101A] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C2528] dark:focus-visible:ring-[#F49AC2] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#12101A]"
              >
                <Plus className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : filteredBookmarks.length === 0 ? (
          <div className="theme-surface mt-2 rounded-2xl border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] bg-[#FFFDFD]/88 dark:bg-[rgba(30,25,42,0.65)] backdrop-blur-md py-14 px-6 text-center">
            <h3 className="font-serif text-xl font-medium text-[#2C2528] dark:text-[#F5EFF2]">
              No matching shortcuts
            </h3>
            <p className="text-sm text-[#6E6266] dark:text-[#C5BAD3] mt-1.5">
              Try another search term or switch back to all categories.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 inline-flex items-center px-4 py-2 text-xs font-medium text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#231D32] hover:bg-[#FFF0F5] dark:hover:bg-[#2B233D] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] rounded-full transition-colors duration-200 cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div
            data-testid="bookmarks-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-2"
          >
            {filteredBookmarks.map((bookmark) => (
              <BookmarkCard
                key={bookmark.id}
                bookmark={bookmark}
                onEdit={onEditWebsite}
                onDelete={onDeleteWebsite}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
