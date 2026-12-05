import React from 'react';
import { Plus } from 'lucide-react';

interface NavbarProps {
  onAddWebsite: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onAddWebsite }) => {
  return (
    <header className="sticky top-0 z-30 h-16 w-full bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#EFE4E6]">
      <div className="max-w-6xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Custom geometric logo mark + personal brand title */}
        <a
          href="#top"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#262124] rounded-md py-1"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect x="2.5" y="2.5" width="8.5" height="8.5" rx="2.5" fill="#262124" />
            <rect x="13" y="2.5" width="8.5" height="8.5" rx="4.25" fill="#D8B4B8" />
            <rect x="2.5" y="13" width="8.5" height="8.5" rx="4.25" fill="#EFE4E6" stroke="#D8B4B8" strokeWidth="1.2" />
            <rect x="13" y="13" width="8.5" height="8.5" rx="2.5" fill="#262124" />
          </svg>
          <span className="text-[17px] font-semibold tracking-tight text-[#1E1B1D]">
            bespoke
          </span>
        </a>

        {/* Zone 2: Minimal single-line editorial nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#8C7F82]"
        >
          <a
            href="#profile"
            className="hover:text-[#1E1B1D] transition-colors duration-200 whitespace-nowrap shrink-0 py-1"
          >
            Profile
          </a>
          <a
            href="#shortcuts"
            className="hover:text-[#1E1B1D] transition-colors duration-200 whitespace-nowrap shrink-0 py-1"
          >
            Shortcuts
          </a>
        </nav>

        {/* Zone 3: Compact '+' Add Website button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onAddWebsite}
            aria-label="Add website"
            title="Add website"
            className="w-9 h-9 rounded-full inline-flex items-center justify-center bg-[#262124] hover:bg-[#362F33] text-[#FFFFFF] transition-colors duration-200 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#262124] focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
};
