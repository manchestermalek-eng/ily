import React from 'react';
import { Plus } from 'lucide-react';

interface NavbarProps {
  isAuthenticated: boolean;
  onAddWebsite: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  isAuthenticated,
  onAddWebsite,
}) => {
  return (
    <header className="theme-surface sticky top-0 z-30 h-16 w-full bg-[#FFFDFD]/92 dark:bg-[#12101A]/85 backdrop-blur-md border-b border-[#EFE4E6] dark:border-[rgba(244,154,194,0.18)]">
      <div className="max-w-6xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Custom geometric logo mark + personal brand title */}
        <a
          href="#top"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C2528] dark:focus-visible:ring-[#F49AC2] rounded-md py-1"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="2.5"
              y="2.5"
              width="8.5"
              height="8.5"
              rx="2.5"
              className="fill-[#2C2528] dark:fill-[#F5EFF2]"
            />
            <rect x="13" y="2.5" width="8.5" height="8.5" rx="4.25" fill="#F49AC2" />
            <rect
              x="2.5"
              y="13"
              width="8.5"
              height="8.5"
              rx="4.25"
              strokeWidth="1.2"
              className="fill-[#FFF0F5] stroke-[#F49AC2] dark:fill-[#1E192A] dark:stroke-[#F49AC2]"
            />
            <rect
              x="13"
              y="13"
              width="8.5"
              height="8.5"
              rx="2.5"
              className="fill-[#2C2528] dark:fill-[#F5EFF2]"
            />
          </svg>
          <span className="text-[17px] font-semibold tracking-tight text-[#2C2528] dark:text-[#F5EFF2]">
            bespoke
          </span>
        </a>

        {/* Zone 2: Minimal single-line editorial nav links (only when logged in) */}
        {isAuthenticated && (
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#8C7F82] dark:text-[#B5A9C4]"
          >
            <a
              href="#profile"
              className="hover:text-[#2C2528] dark:hover:text-[#F5EFF2] transition-colors duration-200 whitespace-nowrap shrink-0 py-1"
            >
              Profile
            </a>
            <a
              href="#shortcuts"
              className="hover:text-[#2C2528] dark:hover:text-[#F5EFF2] transition-colors duration-200 whitespace-nowrap shrink-0 py-1"
            >
              Shortcuts
            </a>
          </nav>
        )}

        {/* Zone 3: Compact '+' Add Website button (only when logged in) */}
        <div className="flex items-center shrink-0">
          {isAuthenticated && (
            <button
              type="button"
              onClick={onAddWebsite}
              aria-label="Add website"
              title="Add website"
              className="w-9 h-9 rounded-full inline-flex items-center justify-center bg-[#2C2528] hover:bg-[#3E3539] text-[#FFFDFD] dark:bg-[#F49AC2] dark:hover:bg-[#F7B1D0] dark:text-[#12101A] transition-colors duration-200 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C2528] dark:focus-visible:ring-[#F49AC2] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#12101A]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
