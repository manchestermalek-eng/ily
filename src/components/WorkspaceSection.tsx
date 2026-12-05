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
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#262124] ${
                    isActive
                      ? 'bg-[#262124] text-[#FFFFFF]'
                      : 'bg-[#FFFFFF]/88 backdrop-blur-sm text-[#5C4E52] border border-[#E6DADC] hover:border-[#D8B4B8] hover:text-[#1E1B1D]'
                  }`}
                >
                  <span>{category}</span>
                  {count > 0 && (
                    <span
                      className={`tabular-nums text-[11px] ${
                        isActive ? 'text-[#D8B4B8]' : 'text-[#8C7F82]'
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
                className="w-4 h-4 text-[#8C7F82] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id="workspace-search"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search shortcuts..."
                className="w-full pl-9 pr-10 py-2 text-sm bg-[#FFFFFF]/90 backdrop-blur-sm text-[#1E1B1D] placeholder:text-[#8C7F82] border border-[#E6DADC] focus:border-[#262124] rounded-full focus:outline-none transition-colors duration-200"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-[#8C7F82] hover:text-[#1E1B1D] hover:bg-[#F5F3F4] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : (
                <kbd
                  aria-hidden="true"
                  className="hidden sm:inline-flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-medium text-[#8C7F82] bg-[#F5F3F4] border border-[#E6DADC] rounded"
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
              className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#FFFFFF] bg-[#262124] hover:bg-[#362F33] transition-colors duration-200 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#262124]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onEditWebsites}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#1E1B1D] bg-[#FFFFFF]/90 backdrop-blur-sm hover:bg-[#F5F3F4] border border-[#E6DADC] hover:border-[#D8B4B8] rounded-full transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#262124]"
            >
              <Pencil className="w-3.5 h-3.5 text-[#8C7F82]" aria-hidden="true" />
              <span>Edit</span>
            </button>
          </div>
        </div>

        {/* Bento Bookmark Grid or Intentional Empty State */}
        {bookmarks.length === 0 ? (
          <div
            data-testid="empty-workspace-state"
            className="mt-2 rounded-2xl border border-[#E6DADC] bg-[#FFFFFF]/88 backdrop-blur-md py-16 px-6 text-center"
          >
            <div className="mx-auto w-12 h-12 rounded-full bg-[#EFE4E6]/70 border border-[#E6DADC] flex items-center justify-center mb-5">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 3C14.2 6.2 15.8 9.2 15.2 12.2C14.8 14.5 13.5 16 12 17C10.5 16 9.2 14.5 8.8 12.2C8.2 9.2 9.8 6.2 12 3Z"
                  fill="#D8B4B8"
                />
                <circle cx="12" cy="18.5" r="1.5" fill="#262124" />
              </svg>
            </div>
            <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#1E1B1D]">
              Your space is ready
            </h3>
            <p className="text-sm text-[#6E6266] mt-2 max-w-md mx-auto leading-relaxed">
              No shortcuts added yet. Click &apos;+&apos; to curate your space.
            </p>
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={onAddWebsite}
                aria-label="Add website"
                title="Add website"
                className="w-11 h-11 rounded-full inline-flex items-center justify-center bg-[#262124] hover:bg-[#362F33] text-[#FFFFFF] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#262124] focus-visible:ring-offset-2"
              >
                <Plus className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : filteredBookmarks.length === 0 ? (
          <div className="mt-2 rounded-2xl border border-[#E6DADC] bg-[#FFFFFF]/88 backdrop-blur-md py-14 px-6 text-center">
            <h3 className="font-serif text-xl font-medium text-[#1E1B1D]">
              No matching shortcuts
            </h3>
            <p className="text-sm text-[#6E6266] mt-1.5">
              Try another search term or switch back to all categories.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 inline-flex items-center px-4 py-2 text-xs font-medium text-[#1E1B1D] bg-[#FFFFFF] hover:bg-[#F5F3F4] border border-[#E6DADC] rounded-full transition-colors duration-200 cursor-pointer"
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
