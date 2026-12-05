import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import { BookmarkItem } from '../types/launcher';
import {
  extractDomain,
  getFaviconUrl,
  validateBookmarkInput,
} from '../utils/launcherLogic';
import { readImageOrGifAsDataUrl } from '../utils/mediaUpload';

interface EditWebsitesModalProps {
  isOpen: boolean;
  bookmarks: BookmarkItem[];
  onClose: () => void;
  onAddNew: () => void;
  onSaveBookmark: (payload: {
    id: string;
    name: string;
    url: string;
    category: string;
    customIcon?: string;
    customImage?: string;
  }) => void;
  onDeleteBookmark: (bookmark: BookmarkItem) => void;
}

export const EditWebsitesModal: React.FC<EditWebsitesModalProps> = ({
  isOpen,
  bookmarks,
  onClose,
  onAddNew,
  onSaveBookmark,
  onDeleteBookmark,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState('');
  const [customImage, setCustomImage] = useState('');
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const selectedBookmark =
    bookmarks.find((b) => b.id === selectedId) ?? bookmarks[0] ?? null;

  useEffect(() => {
    if (!isOpen) return;
    if (bookmarks.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !bookmarks.some((b) => b.id === selectedId)) {
      setSelectedId(bookmarks[0].id);
    }
  }, [isOpen, bookmarks, selectedId]);

  useEffect(() => {
    if (!selectedBookmark) return;
    setName(selectedBookmark.name);
    setUrl(selectedBookmark.url);
    setCategory(selectedBookmark.category);
    setCustomImage(selectedBookmark.customImage ?? '');
    setError('');
    setSavedNotice(false);
  }, [selectedBookmark?.id]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleUploadMedia = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const dataUrl = await readImageOrGifAsDataUrl(file);
      setCustomImage(dataUrl);
      setSavedNotice(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not load that picture or GIF.'
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookmark) return;

    const validation = validateBookmarkInput({
      name,
      url,
      category: category || selectedBookmark.category,
      customIcon: selectedBookmark.customIcon,
      customImage,
    });

    if (!validation.valid || !validation.normalized) {
      const firstErr =
        validation.errors.name ||
        validation.errors.customImage ||
        validation.errors.url ||
        validation.errors.category ||
        'Please check the fields and try again.';
      setError(firstErr);
      return;
    }

    onSaveBookmark({
      id: selectedBookmark.id,
      ...validation.normalized,
    });
    setError('');
    setSavedNotice(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C2528]/55 dark:bg-[#0A0810]/70"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-websites-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FFFDFD] dark:bg-[#191524] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] shadow-2xl"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#EFE4E6] dark:border-[rgba(244,154,194,0.18)]">
          <div>
            <h2
              id="edit-websites-modal-title"
              className="font-serif text-xl font-medium text-[#2C2528] dark:text-[#F5EFF2]"
            >
              Edit Websites
            </h2>
            <p className="text-xs text-[#8C7F82] dark:text-[#B5A9C4] mt-0.5">
              Update the name, animated GIF, or picture for any saved website.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit websites modal"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#8C7F82] dark:text-[#B5A9C4] hover:text-[#2C2528] dark:hover:text-[#F5EFF2] hover:bg-[#FFF0F5] dark:hover:bg-[#261F36] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {bookmarks.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-[#6E6266] dark:text-[#C5BAD3]">
              No websites saved yet. Add a website first to customize its name, picture, or GIF.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onAddNew();
              }}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#FFFDFD] bg-[#2C2528] hover:bg-[#3E3539] dark:bg-[#F49AC2] dark:hover:bg-[#F7B1D0] dark:text-[#12101A] rounded-full cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Website</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] min-h-[360px]">
            {/* Left site selector list */}
            <div className="border-b md:border-b-0 md:border-r border-[#EFE4E6] dark:border-[rgba(244,154,194,0.18)] p-3 space-y-1 bg-[#FFF0F5]/45 dark:bg-[#14101D]">
              {bookmarks.map((site) => {
                const isSelected = selectedBookmark?.id === site.id;
                const thumbSrc = site.customImage || getFaviconUrl(site.url);
                return (
                  <button
                    key={site.id}
                    type="button"
                    onClick={() => setSelectedId(site.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? 'bg-[#FFFDFD] dark:bg-[#261F36] border border-[#F49AC2] shadow-xs text-[#2C2528] dark:text-[#F5EFF2]'
                        : 'hover:bg-[#FFFDFD]/70 dark:hover:bg-[#211B2E] text-[#5C4E52] dark:text-[#C5BAD3] border border-transparent'
                    }`}
                  >
                    <span className="w-7 h-7 rounded-md bg-[#FFF0F5] dark:bg-[#191524] border border-[#EFE4E6] dark:border-[rgba(244,154,194,0.2)] overflow-hidden flex items-center justify-center shrink-0">
                      <img
                        src={thumbSrc}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className={
                          site.customImage
                            ? 'w-full h-full object-cover'
                            : 'w-4 h-4 object-contain'
                        }
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold truncate">
                        {site.name}
                      </span>
                      <span className="block text-[11px] text-[#8C7F82] dark:text-[#9D90B0] truncate">
                        {extractDomain(site.url)}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right site editor form */}
            {selectedBookmark && (
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Live Picture / GIF Preview */}
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-[#FFF0F5]/75 dark:bg-[#261F36] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] overflow-hidden flex items-center justify-center shrink-0">
                    {customImage.trim() ? (
                      <img
                        src={customImage.trim()}
                        alt={`${name || selectedBookmark.name} preview`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={getFaviconUrl(selectedBookmark.url)}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="w-7 h-7 object-contain"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#2C2528] dark:text-[#F5EFF2]">
                      Picture or GIF Preview
                    </p>
                    <p className="text-xs text-[#8C7F82] dark:text-[#B5A9C4] mt-0.5">
                      Supports animated .gif, .png, .jpg, .webp files or URLs.
                    </p>
                  </div>
                </div>

                {/* Edit Website Name */}
                <div>
                  <label
                    htmlFor="edit-site-name"
                    className="block text-xs font-semibold text-[#2C2528] dark:text-[#F5EFF2] mb-1.5"
                  >
                    Website Name
                  </label>
                  <input
                    id="edit-site-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSavedNotice(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-sm text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#12101A] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] focus:border-[#2C2528] dark:focus:border-[#F49AC2] rounded-xl focus:outline-none"
                  />
                </div>

                {/* Edit Website Picture or GIF */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="edit-site-media"
                      className="block text-xs font-semibold text-[#2C2528] dark:text-[#F5EFF2]"
                    >
                      Website Picture or GIF
                    </label>
                    {customImage && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomImage('');
                          setSavedNotice(false);
                        }}
                        className="text-xs text-[#8C7F82] dark:text-[#B5A9C4] hover:text-[#2C2528] dark:hover:text-[#F5EFF2] cursor-pointer"
                      >
                        Reset to favicon
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      id="edit-site-media"
                      type="text"
                      value={customImage.startsWith('data:') ? '' : customImage}
                      onChange={(e) => {
                        setCustomImage(e.target.value);
                        setSavedNotice(false);
                      }}
                      placeholder={
                        customImage.startsWith('data:')
                          ? 'Uploaded picture / GIF active'
                          : 'Paste image or .gif URL'
                      }
                      className="flex-1 px-3.5 py-2.5 text-sm text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#12101A] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] focus:border-[#2C2528] dark:focus:border-[#F49AC2] rounded-xl focus:outline-none"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFF0F5] dark:bg-[#261F36] hover:bg-[#F7DCE6] dark:hover:bg-[#312845] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] rounded-xl cursor-pointer whitespace-nowrap shrink-0">
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Upload GIF / Pic</span>
                      <input
                        type="file"
                        accept="image/*,.gif"
                        onChange={handleUploadMedia}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                {/* Edit Website URL */}
                <div>
                  <label
                    htmlFor="edit-site-url"
                    className="block text-xs font-semibold text-[#2C2528] dark:text-[#F5EFF2] mb-1.5"
                  >
                    Website URL
                  </label>
                  <input
                    id="edit-site-url"
                    type="text"
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value);
                      setSavedNotice(false);
                    }}
                    className="w-full px-3.5 py-2 text-sm text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#12101A] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] focus:border-[#2C2528] dark:focus:border-[#F49AC2] rounded-xl focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs text-[#9E2A3B] dark:text-[#F49AC2]">
                    {error}
                  </p>
                )}

                {savedNotice && (
                  <p
                    role="status"
                    className="text-xs px-3 py-2 rounded-xl bg-[#FFF0F5] dark:bg-[#261F36] border border-[#F49AC2]/50 text-[#2C2528] dark:text-[#F5EFF2]"
                  >
                    Saved changes to {name.trim()}.
                  </p>
                )}

                <div className="pt-3 flex items-center justify-between gap-2 border-t border-[#EFE4E6] dark:border-[rgba(244,154,194,0.18)]">
                  <button
                    type="button"
                    onClick={() => onDeleteBookmark(selectedBookmark)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#9E2A3B] dark:text-[#F49AC2] hover:bg-[#FFF0F5] dark:hover:bg-[#2B233D] rounded-full cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 text-xs font-medium text-[#5C4E52] dark:text-[#D9CFE2] hover:text-[#2C2528] dark:hover:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#231D32] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] rounded-full cursor-pointer"
                    >
                      Done
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 text-xs font-semibold text-[#FFFDFD] bg-[#2C2528] hover:bg-[#3E3539] dark:bg-[#F49AC2] dark:hover:bg-[#F7B1D0] dark:text-[#12101A] rounded-full cursor-pointer"
                    >
                      Save Website
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
