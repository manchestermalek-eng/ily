import React, { useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { BookmarkItem, DEFAULT_CATEGORIES } from '../types/launcher';
import {
  getFaviconUrl,
  normalizeUrl,
  validateBookmarkInput,
} from '../utils/launcherLogic';
import { readImageOrGifAsDataUrl } from '../utils/mediaUpload';

interface WebsiteModalProps {
  isOpen: boolean;
  editingBookmark: BookmarkItem | null;
  existingCategories: string[];
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    name: string;
    url: string;
    category: string;
    customIcon?: string;
    customImage?: string;
  }) => void;
}

const QUICK_SYMBOLS = ['✦', '⌘', '✿', '◈', '☕', '📖', '🎧', '🌿'];

export const WebsiteModal: React.FC<WebsiteModalProps> = ({
  isOpen,
  editingBookmark,
  existingCategories,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<string>('Favorites');
  const [customIcon, setCustomIcon] = useState('');
  const [customImage, setCustomImage] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    url?: string;
    category?: string;
    customImage?: string;
  }>({});
  const [previewFaviconFailed, setPreviewFaviconFailed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingBookmark) {
      setName(editingBookmark.name);
      setUrl(editingBookmark.url);
      setCategory(editingBookmark.category);
      setCustomIcon(editingBookmark.customIcon ?? '');
      setCustomImage(editingBookmark.customImage ?? '');
    } else {
      setName('');
      setUrl('');
      setCategory('Favorites');
      setCustomIcon('');
      setCustomImage('');
    }
    setErrors({});
    setPreviewFaviconFailed(false);
  }, [isOpen, editingBookmark]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const suggestedCategories = Array.from(
    new Set([
      ...DEFAULT_CATEGORIES,
      ...existingCategories.filter((c) => c !== 'All'),
    ])
  );

  const normalizedPreviewUrl = normalizeUrl(url);
  const previewFavicon = normalizedPreviewUrl
    ? getFaviconUrl(normalizedPreviewUrl)
    : null;

  const handleUploadImageOrGif = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrors((prev) => ({ ...prev, customImage: undefined }));
    try {
      const dataUrl = await readImageOrGifAsDataUrl(file);
      setCustomImage(dataUrl);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        customImage:
          err instanceof Error ? err.message : 'Could not load image or GIF.',
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBookmarkInput({
      name,
      url,
      category,
      customIcon,
      customImage,
    });
    if (!validation.valid || !validation.normalized) {
      setErrors(validation.errors);
      return;
    }

    onSave({
      id: editingBookmark?.id,
      ...validation.normalized,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C2528]/55 dark:bg-[#0A0810]/70"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="website-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FFFDFD] dark:bg-[#191524] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] shadow-2xl"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#EFE4E6] dark:border-[rgba(244,154,194,0.18)]">
          <div>
            <h2
              id="website-modal-title"
              className="font-serif text-xl font-medium text-[#2C2528] dark:text-[#F5EFF2]"
            >
              {editingBookmark ? 'Edit Website' : 'Add Website'}
            </h2>
            <p className="text-xs text-[#8C7F82] dark:text-[#B5A9C4] mt-0.5">
              Curate a direct shortcut with an optional picture or animated GIF.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#8C7F82] dark:text-[#B5A9C4] hover:text-[#2C2528] dark:hover:text-[#F5EFF2] hover:bg-[#FFF0F5] dark:hover:bg-[#261F36] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-5">
          {/* Name */}
          <div>
            <label
              htmlFor="site-name"
              className="block text-xs font-semibold text-[#2C2528] dark:text-[#F5EFF2] mb-1.5"
            >
              Website Name
            </label>
            <input
              id="site-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="e.g. Linear, Are.na, GitHub"
              autoFocus
              className="w-full px-3.5 py-2.5 text-sm text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#12101A] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] focus:border-[#2C2528] dark:focus:border-[#F49AC2] rounded-xl focus:outline-none"
            />
            {errors.name && (
              <p role="alert" className="text-xs text-[#9E2A3B] dark:text-[#F49AC2] mt-1.5">
                {errors.name}
              </p>
            )}
          </div>

          {/* URL */}
          <div>
            <label
              htmlFor="site-url"
              className="block text-xs font-semibold text-[#2C2528] dark:text-[#F5EFF2] mb-1.5"
            >
              URL
            </label>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#FFF0F5]/75 dark:bg-[#261F36] border border-[#EFE4E6] dark:border-[rgba(244,154,194,0.22)] flex items-center justify-center shrink-0 overflow-hidden">
                {customImage.trim() ? (
                  <img
                    src={customImage.trim()}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : customIcon.trim() ? (
                  <span className="text-lg leading-none" aria-hidden="true">
                    {customIcon.trim()}
                  </span>
                ) : previewFavicon && !previewFaviconFailed ? (
                  <img
                    src={previewFavicon}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    onError={() => setPreviewFaviconFailed(true)}
                    className="w-5 h-5 object-contain"
                  />
                ) : (
                  <span className="text-xs font-serif font-semibold text-[#8C7F82] dark:text-[#B5A9C4]">
                    {name.trim()[0]?.toUpperCase() || 'W'}
                  </span>
                )}
              </div>
              <input
                id="site-url"
                type="url"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setPreviewFaviconFailed(false);
                  if (errors.url) setErrors((prev) => ({ ...prev, url: undefined }));
                }}
                placeholder="https://example.com or example.com"
                className="flex-1 px-3.5 py-2.5 text-sm text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#12101A] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] focus:border-[#2C2528] dark:focus:border-[#F49AC2] rounded-xl focus:outline-none"
              />
            </div>
            {errors.url && (
              <p role="alert" className="text-xs text-[#9E2A3B] dark:text-[#F49AC2] mt-1.5">
                {errors.url}
              </p>
            )}
          </div>

          {/* Picture or GIF */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="site-custom-image"
                className="block text-xs font-semibold text-[#2C2528] dark:text-[#F5EFF2]"
              >
                Picture or GIF <span className="font-normal text-[#8C7F82] dark:text-[#B5A9C4]">(optional)</span>
              </label>
              {customImage && (
                <button
                  type="button"
                  onClick={() => setCustomImage('')}
                  className="text-xs text-[#8C7F82] dark:text-[#B5A9C4] hover:text-[#2C2528] dark:hover:text-[#F5EFF2] cursor-pointer"
                >
                  Clear picture
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                id="site-custom-image"
                type="text"
                value={customImage.startsWith('data:') ? '' : customImage}
                onChange={(e) => {
                  setCustomImage(e.target.value);
                  if (errors.customImage) {
                    setErrors((prev) => ({ ...prev, customImage: undefined }));
                  }
                }}
                placeholder={
                  customImage.startsWith('data:')
                    ? 'Uploaded picture / GIF active'
                    : 'Paste image or .gif URL'
                }
                className="flex-1 px-3.5 py-2 text-sm text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#12101A] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] focus:border-[#2C2528] dark:focus:border-[#F49AC2] rounded-xl focus:outline-none"
              />
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFF0F5] dark:bg-[#261F36] hover:bg-[#F7DCE6] dark:hover:bg-[#312845] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] rounded-xl cursor-pointer whitespace-nowrap shrink-0">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*,.gif"
                  onChange={handleUploadImageOrGif}
                  className="sr-only"
                />
              </label>
            </div>
            {errors.customImage && (
              <p role="alert" className="text-xs text-[#9E2A3B] dark:text-[#F49AC2] mt-1.5">
                {errors.customImage}
              </p>
            )}
          </div>

          {/* Category */}
          <div>
            <label
              htmlFor="site-category"
              className="block text-xs font-semibold text-[#2C2528] dark:text-[#F5EFF2] mb-1.5"
            >
              Category Tag
            </label>
            <input
              id="site-category"
              type="text"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (errors.category)
                  setErrors((prev) => ({ ...prev, category: undefined }));
              }}
              placeholder="e.g. Favorites, Most Visited, Reading"
              className="w-full px-3.5 py-2.5 text-sm text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#12101A] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] focus:border-[#2C2528] dark:focus:border-[#F49AC2] rounded-xl focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {suggestedCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setErrors((prev) => ({ ...prev, category: undefined }));
                  }}
                  className={`px-3 py-1 rounded-full text-xs border transition-colors duration-150 cursor-pointer ${
                    category.trim().toLowerCase() === cat.toLowerCase()
                      ? 'bg-[#2C2528] text-[#FFFDFD] border-[#2C2528] dark:bg-[#F49AC2] dark:text-[#12101A] dark:border-[#F49AC2]'
                      : 'bg-[#FFF0F5]/75 dark:bg-[#261F36] text-[#5C4E52] dark:text-[#D9CFE2] border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] hover:border-[#F49AC2]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            {errors.category && (
              <p role="alert" className="text-xs text-[#9E2A3B] dark:text-[#F49AC2] mt-1.5">
                {errors.category}
              </p>
            )}
          </div>

          {/* Optional Custom Icon / Emoji */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="site-icon"
                className="block text-xs font-semibold text-[#2C2528] dark:text-[#F5EFF2]"
              >
                Custom Icon or Emoji <span className="font-normal text-[#8C7F82] dark:text-[#B5A9C4]">(optional)</span>
              </label>
              {customIcon && (
                <button
                  type="button"
                  onClick={() => setCustomIcon('')}
                  className="text-xs text-[#8C7F82] dark:text-[#B5A9C4] hover:text-[#2C2528] dark:hover:text-[#F5EFF2] cursor-pointer"
                >
                  Use auto favicon
                </button>
              )}
            </div>
            <input
              id="site-icon"
              type="text"
              maxLength={4}
              value={customIcon}
              onChange={(e) => setCustomIcon(e.target.value)}
              placeholder="Leave blank for automatic site favicon"
              className="w-full px-3.5 py-2 text-sm text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#12101A] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] focus:border-[#2C2528] dark:focus:border-[#F49AC2] rounded-xl focus:outline-none"
            />
            <div className="flex items-center gap-1.5 mt-2">
              {QUICK_SYMBOLS.map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => setCustomIcon(sym)}
                  aria-label={`Use ${sym} icon`}
                  className="w-8 h-8 rounded-lg border border-[#E6DADC] dark:border-[rgba(244,154,194,0.22)] bg-[#FFF0F5]/75 dark:bg-[#261F36] hover:border-[#F49AC2] flex items-center justify-center text-sm cursor-pointer"
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[#EFE4E6] dark:border-[rgba(244,154,194,0.18)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-medium text-[#5C4E52] dark:text-[#D9CFE2] hover:text-[#2C2528] dark:hover:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#231D32] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] rounded-full cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold text-[#FFFDFD] bg-[#2C2528] hover:bg-[#3E3539] dark:bg-[#F49AC2] dark:hover:bg-[#F7B1D0] dark:text-[#12101A] rounded-full cursor-pointer"
            >
              {editingBookmark ? 'Save Changes' : 'Add Shortcut'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
