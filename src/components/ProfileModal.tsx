import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, Upload, X } from 'lucide-react';
import { BadgeTone, ProfileBadge, UserProfile } from '../types/launcher';
import {
  BADGE_TONES,
  BADGE_TONE_STYLES,
  createCustomBadge,
  createDefaultBadges,
  deleteCustomBadge,
  MAX_BADGE_LABEL_LENGTH,
  moveBadgeByOffset,
  sanitizeBadgesList,
  toggleBadgeVisibility,
} from '../utils/badgeLogic';
import { sanitizeAvatarUrl, sanitizeMediaUrl } from '../utils/launcherLogic';
import {
  readBannerImageOrGifAsDataUrl,
  readImageOrGifAsDataUrl,
} from '../utils/mediaUpload';
import { BadgePill } from './BadgePill';

interface ProfileModalProps {
  isOpen: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSave: (updated: UserProfile) => void;
}

const SYMBOL_PRESETS = ['✦', '♡', '❄', '✧', '♛', '✿', '☾', ''];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  profile,
  onClose,
  onSave,
}) => {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [handle, setHandle] = useState(profile.handle);
  const [bio, setBio] = useState(profile.bio);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  const [bannerUrl, setBannerUrl] = useState(profile.bannerUrl ?? '');
  const [statusText, setStatusText] = useState(profile.statusText);
  const [statusEnabled, setStatusEnabled] = useState(profile.statusEnabled);
  const [badges, setBadges] = useState<ProfileBadge[]>(() =>
    profile.badges && profile.badges.length > 0
      ? sanitizeBadgesList(profile.badges)
      : createDefaultBadges()
  );

  const [newBadgeLabel, setNewBadgeLabel] = useState('');
  const [newBadgeSymbol, setNewBadgeSymbol] = useState('✦');
  const [newBadgeTone, setNewBadgeTone] = useState<BadgeTone>('sakura');
  const [badgeError, setBadgeError] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setDisplayName(profile.displayName);
    setHandle(profile.handle);
    setBio(profile.bio);
    setAvatarUrl(profile.avatarUrl);
    setBannerUrl(profile.bannerUrl ?? '');
    setStatusText(profile.statusText);
    setStatusEnabled(profile.statusEnabled);
    setBadges(
      profile.badges && profile.badges.length > 0
        ? sanitizeBadgesList(profile.badges)
        : createDefaultBadges()
    );
    setNewBadgeLabel('');
    setNewBadgeSymbol('✦');
    setNewBadgeTone('sakura');
    setBadgeError('');
    setError('');
  }, [isOpen, profile]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const dataUrl = await readImageOrGifAsDataUrl(file);
      setAvatarUrl(dataUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not process that image. Please try another PNG, JPG, or GIF.'
      );
    }
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const dataUrl = await readBannerImageOrGifAsDataUrl(file);
      setBannerUrl(dataUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not process that banner. Try another image or paste an image URL.'
      );
    }
  };

  const handleAddCustomBadge = () => {
    setBadgeError('');
    const result = createCustomBadge(badges, {
      label: newBadgeLabel,
      symbol: newBadgeSymbol,
      tone: newBadgeTone,
    });
    if (!result.ok || !result.badges) {
      setBadgeError(result.error ?? 'Could not create badge.');
      return;
    }
    setBadges(result.badges);
    setNewBadgeLabel('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = displayName.trim();
    if (!cleanName) {
      setError('Display name cannot be empty.');
      return;
    }

    const cleanHandle = handle.trim() || '@curated';
    const normalizedHandle = cleanHandle.startsWith('@')
      ? cleanHandle
      : `@${cleanHandle}`;

    onSave({
      displayName: cleanName.slice(0, 60),
      handle: normalizedHandle.slice(0, 40),
      bio: bio.trim().slice(0, 140),
      avatarUrl: sanitizeAvatarUrl(avatarUrl),
      bannerUrl: sanitizeMediaUrl(bannerUrl),
      statusText: statusText.trim().slice(0, 32) || 'In Focus',
      statusEnabled,
      badges: sanitizeBadgesList(badges),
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
        aria-labelledby="profile-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FFFDFD] dark:bg-[#191524] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] shadow-2xl"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#EFE4E6] dark:border-[rgba(244,154,194,0.18)]">
          <div>
            <h2
              id="profile-modal-title"
              className="font-serif text-xl font-medium text-[#2C2528] dark:text-[#F5EFF2]"
            >
              Edit Profile
            </h2>
            <p className="text-xs text-[#8C7F82] dark:text-[#B5A9C4] mt-0.5">
              Saved to your account across sessions.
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Avatar URL + File Upload */}
          <div>
            <label
              htmlFor="profile-avatar-url"
              className="block text-xs font-semibold text-[#2C2528] dark:text-[#F5EFF2] mb-1.5"
            >
              Profile Picture (Upload or Image URL)
            </label>
            <div className="flex items-center gap-2.5">
              <input
                id="profile-avatar-url"
                type="text"
                value={avatarUrl.startsWith('data:') ? '' : avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder={
                  avatarUrl.startsWith('data:')
                    ? 'Uploaded custom image active'
                    : 'https://example.com/avatar.jpg'
                }
                className="flex-1 px-3.5 py-2.5 text-sm text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#12101A] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] focus:border-[#2C2528] dark:focus:border-[#F49AC2] rounded-xl focus:outline-none"
              />
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFF0F5] dark:bg-[#261F36] hover:bg-[#F7DCE6] dark:hover:bg-[#312845] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] rounded-xl cursor-pointer whitespace-nowrap shrink-0">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*,.gif"
                  onChange={handleAvatarUpload}
                  className="sr-only"
                />
              </label>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl('')}
                  className="px-3 py-2.5 text-xs text-[#8C7F82] dark:text-[#B5A9C4] hover:text-[#2C2528] dark:hover:text-[#F5EFF2] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Custom Banner Upload or Image/GIF URL */}
          <div>
            <label
              htmlFor="profile-banner-url"
              className="block text-xs font-semibold text-[#2C2528] dark:text-[#F5EFF2] mb-1.5"
            >
              Profile Banner <span className="font-normal text-[#8C7F82] dark:text-[#B5A9C4]">(Upload, Image/GIF URL, or leave blank for Sakura branch)</span>
            </label>
            <div className="flex items-center gap-2.5">
              <input
                id="profile-banner-url"
                type="text"
                value={bannerUrl.startsWith('data:') ? '' : bannerUrl}
                onChange={(e) => setBannerUrl(e.target.value)}
                placeholder={
                  bannerUrl.startsWith('data:')
                    ? 'Uploaded custom banner active'
                    : 'https://example.com/banner.jpg or .gif'
                }
                className="flex-1 px-3.5 py-2.5 text-sm text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#12101A] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] focus:border-[#2C2528] dark:focus:border-[#F49AC2] rounded-xl focus:outline-none"
              />
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFF0F5] dark:bg-[#261F36] hover:bg-[#F7DCE6] dark:hover:bg-[#312845] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] rounded-xl cursor-pointer whitespace-nowrap shrink-0">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*,.gif"
                  onChange={handleBannerUpload}
                  className="sr-only"
                />
              </label>
              {bannerUrl && (
                <button
                  type="button"
                  onClick={() => setBannerUrl('')}
                  className="px-3 py-2.5 text-xs text-[#8C7F82] dark:text-[#B5A9C4] hover:text-[#2C2528] dark:hover:text-[#F5EFF2] cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
            {bannerUrl && (
              <div className="mt-2 h-14 w-full rounded-xl overflow-hidden border border-[#EFE4E6] dark:border-[rgba(244,154,194,0.2)] bg-[#FFF0F5]/50 dark:bg-[#12101A]">
                <img
                  src={bannerUrl}
                  alt="Custom banner preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="profile-display-name"
                className="block text-xs font-semibold text-[#2C2528] dark:text-[#F5EFF2] mb-1.5"
              >
                Display Name
              </label>
              <input
                id="profile-display-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#12101A] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] focus:border-[#2C2528] dark:focus:border-[#F49AC2] rounded-xl focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="profile-handle"
                className="block text-xs font-semibold text-[#2C2528] dark:text-[#F5EFF2] mb-1.5"
              >
                Handle
              </label>
              <input
                id="profile-handle"
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#12101A] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] focus:border-[#2C2528] dark:focus:border-[#F49AC2] rounded-xl focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-bio"
              className="block text-xs font-semibold text-[#2C2528] dark:text-[#F5EFF2] mb-1.5"
            >
              Short Note
            </label>
            <input
              id="profile-bio"
              type="text"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="A brief description for your dashboard"
              className="w-full px-3.5 py-2.5 text-sm text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#12101A] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] focus:border-[#2C2528] dark:focus:border-[#F49AC2] rounded-xl focus:outline-none"
            />
          </div>

          {/* Status badge configuration */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div className="flex-1">
              <label
                htmlFor="profile-status-text"
                className="block text-xs font-semibold text-[#2C2528] dark:text-[#F5EFF2] mb-1.5"
              >
                Status Label
              </label>
              <input
                id="profile-status-text"
                type="text"
                value={statusText}
                onChange={(e) => setStatusText(e.target.value)}
                placeholder="In Focus, Reading, Deep Work..."
                className="w-full px-3.5 py-2 text-sm text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#12101A] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] focus:border-[#2C2528] dark:focus:border-[#F49AC2] rounded-xl focus:outline-none"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2C2528] dark:text-[#F5EFF2] sm:pt-5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={statusEnabled}
                onChange={(e) => setStatusEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#2C2528] dark:accent-[#F49AC2] rounded cursor-pointer"
              />
              <span>Show status badge</span>
            </label>
          </div>

          {/* Profile Badges Management (toggle, reorder, create custom) */}
          <div className="pt-3 border-t border-[#EFE4E6] dark:border-[rgba(244,154,194,0.18)] space-y-3">
            <div>
              <p className="text-xs font-semibold text-[#2C2528] dark:text-[#F5EFF2]">
                Profile Badges
              </p>
              <p className="text-[11px] text-[#8C7F82] dark:text-[#B5A9C4] mt-0.5">
                Choose which badges show beneath your bio, reorder them, or craft custom pills.
              </p>
            </div>

            <ul className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
              {badges.map((badge, index) => (
                <li
                  key={badge.id}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-[#FFF0F5]/45 dark:bg-[#12101A]/75 border border-[#EFE4E6] dark:border-[rgba(244,154,194,0.16)]"
                >
                  <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={badge.enabled}
                      onChange={() =>
                        setBadges((prev) => toggleBadgeVisibility(prev, badge.id))
                      }
                      aria-label={`Toggle ${badge.label} badge`}
                      className="w-3.5 h-3.5 accent-[#2C2528] dark:accent-[#F49AC2] rounded cursor-pointer shrink-0"
                    />
                    <BadgePill badge={badge} />
                  </label>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() =>
                        setBadges((prev) => moveBadgeByOffset(prev, badge.id, -1))
                      }
                      aria-label={`Move ${badge.label} badge earlier`}
                      title="Move earlier"
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[#8C7F82] dark:text-[#B5A9C4] hover:text-[#2C2528] dark:hover:text-[#F5EFF2] hover:bg-[#FFFDFD] dark:hover:bg-[#2B233D] disabled:opacity-30 cursor-pointer disabled:cursor-default"
                    >
                      <ArrowUp className="w-3 h-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={index === badges.length - 1}
                      onClick={() =>
                        setBadges((prev) => moveBadgeByOffset(prev, badge.id, 1))
                      }
                      aria-label={`Move ${badge.label} badge later`}
                      title="Move later"
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[#8C7F82] dark:text-[#B5A9C4] hover:text-[#2C2528] dark:hover:text-[#F5EFF2] hover:bg-[#FFFDFD] dark:hover:bg-[#2B233D] disabled:opacity-30 cursor-pointer disabled:cursor-default"
                    >
                      <ArrowDown className="w-3 h-3" aria-hidden="true" />
                    </button>
                    {!badge.isPreset && (
                      <button
                        type="button"
                        onClick={() =>
                          setBadges((prev) => deleteCustomBadge(prev, badge.id))
                        }
                        aria-label={`Delete ${badge.label} badge`}
                        title="Delete custom badge"
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[#8C7F82] dark:text-[#B5A9C4] hover:text-[#9E2A3B] dark:hover:text-[#F49AC2] hover:bg-[#FFF0F5] dark:hover:bg-[#312238] cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            {/* Create custom badge */}
            <div className="rounded-xl p-3 bg-[#FFF0F5]/40 dark:bg-[#12101A]/60 border border-[#EFE4E6] dark:border-[rgba(244,154,194,0.16)] space-y-2.5">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={MAX_BADGE_LABEL_LENGTH}
                  value={newBadgeLabel}
                  onChange={(e) => {
                    setNewBadgeLabel(e.target.value);
                    if (badgeError) setBadgeError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomBadge();
                    }
                  }}
                  placeholder="Create custom badge (e.g. cozy)"
                  aria-label="Custom badge label"
                  className="flex-1 min-w-0 px-3 py-1.5 text-xs text-[#2C2528] dark:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#191524] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] focus:border-[#2C2528] dark:focus:border-[#F49AC2] rounded-full focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCustomBadge}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-[#FFFDFD] bg-[#2C2528] hover:bg-[#3E3539] dark:bg-[#F49AC2] dark:hover:bg-[#F7B1D0] dark:text-[#12101A] cursor-pointer shrink-0"
                >
                  <Plus className="w-3 h-3" aria-hidden="true" />
                  <span>Add Badge</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1" role="group" aria-label="Badge symbol">
                  {SYMBOL_PRESETS.map((sym, i) => (
                    <button
                      key={sym || `none-${i}`}
                      type="button"
                      onClick={() => setNewBadgeSymbol(sym)}
                      aria-label={sym ? `Select symbol ${sym}` : 'No symbol'}
                      className={`w-6 h-6 rounded-full text-[11px] flex items-center justify-center border cursor-pointer transition-colors ${
                        newBadgeSymbol === sym
                          ? 'bg-[#2C2528] text-[#FFFDFD] border-[#2C2528] dark:bg-[#F49AC2] dark:text-[#12101A] dark:border-[#F49AC2]'
                          : 'bg-[#FFFDFD] dark:bg-[#1B1626] text-[#6E6266] dark:text-[#C5BAD3] border-[#E6DADC] dark:border-[rgba(244,154,194,0.22)]'
                      }`}
                    >
                      {sym || '—'}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5" role="group" aria-label="Badge color tint">
                  {BADGE_TONES.map((tone) => {
                    const info = BADGE_TONE_STYLES[tone];
                    return (
                      <button
                        key={tone}
                        type="button"
                        onClick={() => setNewBadgeTone(tone)}
                        aria-label={`${info.label} tint`}
                        title={info.label}
                        className={`w-4 h-4 rounded-full border cursor-pointer transition-transform ${
                          info.swatchClass
                        } ${
                          newBadgeTone === tone
                            ? 'ring-2 ring-offset-1 ring-[#2C2528] dark:ring-[#F49AC2] dark:ring-offset-[#191524] scale-110'
                            : 'opacity-80 hover:opacity-100'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {badgeError && (
                <p role="alert" className="text-[11px] text-[#9E2A3B] dark:text-[#F49AC2]">
                  {badgeError}
                </p>
              )}
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs text-[#9E2A3B] dark:text-[#F49AC2]">
              {error}
            </p>
          )}

          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[#EFE4E6] dark:border-[rgba(244,154,194,0.18)]">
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
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
