import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Pencil, Trash2 } from 'lucide-react';
import { BookmarkItem } from '../types/launcher';
import { extractDomain, getFaviconUrl } from '../utils/launcherLogic';

interface BookmarkCardProps {
  bookmark: BookmarkItem;
  onEdit: (bookmark: BookmarkItem) => void;
  onDelete: (bookmark: BookmarkItem) => void;
}

export const BookmarkCard: React.FC<BookmarkCardProps> = ({
  bookmark,
  onEdit,
  onDelete,
}) => {
  const [customImageFailed, setCustomImageFailed] = useState(false);
  const [faviconFailed, setFaviconFailed] = useState(false);
  const domain = extractDomain(bookmark.url);
  const faviconSrc = getFaviconUrl(bookmark.url);
  const fallbackLetter = bookmark.name.trim()[0]?.toUpperCase() || '?';

  useEffect(() => {
    setCustomImageFailed(false);
    setFaviconFailed(false);
  }, [bookmark.url, bookmark.customImage]);

  const showCustomImage = Boolean(bookmark.customImage) && !customImageFailed;

  return (
    <article className="group relative bg-[#FFFFFF]/90 backdrop-blur-md border border-[#E6DADC] hover:border-[#D8B4B8] rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(38,33,36,0.16)]">
      <a
        href={bookmark.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-4 p-5 pr-20 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#262124]"
      >
        {/* Custom Picture/GIF, Emoji, Favicon, or Monogram Tile */}
        <div className="w-11 h-11 rounded-lg bg-[#F5F3F4] border border-[#EFE4E6] flex items-center justify-center shrink-0 overflow-hidden">
          {showCustomImage ? (
            <img
              src={bookmark.customImage}
              alt={`${bookmark.name} preview`}
              referrerPolicy="no-referrer"
              onError={() => setCustomImageFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : bookmark.customIcon ? (
            <span className="text-xl leading-none select-none" aria-hidden="true">
              {bookmark.customIcon}
            </span>
          ) : !faviconFailed ? (
            <img
              src={faviconSrc}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => setFaviconFailed(true)}
              className="w-6 h-6 object-contain"
            />
          ) : (
            <span
              aria-hidden="true"
              className="font-serif text-base font-semibold text-[#262124]"
            >
              {fallbackLetter}
            </span>
          )}
        </div>

        {/* Title & unboxed typographic metadata */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="text-[15px] font-semibold text-[#1E1B1D] truncate">
              {bookmark.name}
            </h3>
            <ArrowUpRight
              className="w-3.5 h-3.5 text-[#8C7F82] opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200 shrink-0"
              aria-hidden="true"
            />
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#8C7F82] mt-1 truncate">
            <span className="truncate">{bookmark.category}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{domain}</span>
          </div>
        </div>
      </a>

      {/* Discreet hover / focus-within Edit & Delete controls */}
      <div className="absolute top-3.5 right-3.5 flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity duration-200">
        <button
          type="button"
          onClick={() => onEdit(bookmark)}
          aria-label={`Edit ${bookmark.name}`}
          title={`Edit ${bookmark.name}`}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8C7F82] hover:text-[#1E1B1D] hover:bg-[#F5F3F4] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#262124]"
        >
          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(bookmark)}
          aria-label={`Delete ${bookmark.name}`}
          title={`Delete ${bookmark.name}`}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8C7F82] hover:text-[#9E2A3B] hover:bg-[#F7ECEE] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#262124]"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};
