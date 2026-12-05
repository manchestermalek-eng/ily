import React, { useEffect, useState } from 'react';
import { Camera, Moon, Pencil } from 'lucide-react';
import { UserProfile } from '../types/launcher';
import { createDefaultBadges } from '../utils/badgeLogic';
import { BadgePill } from './BadgePill';

interface ProfileBannerProps {
  profile: UserProfile;
  bookmarkCount: number;
  onEditProfile: () => void;
}

const SAKURA_BRANCH_SRC = '/src/assets/images/sakura_branch_header_1796461407247.jpg';

export const ProfileBanner: React.FC<ProfileBannerProps> = ({
  profile,
  bookmarkCount,
  onEditProfile,
}) => {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [bannerFailed, setBannerFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [profile.avatarUrl]);

  useEffect(() => {
    setBannerFailed(false);
  }, [profile.bannerUrl]);

  const initials =
    profile.displayName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'B';

  const allBadges =
    profile.badges && profile.badges.length > 0
      ? profile.badges
      : createDefaultBadges();
  const visibleBadges = allBadges.filter((badge) => badge.enabled);

  const hasCustomBanner = Boolean(profile.bannerUrl?.trim()) && !bannerFailed;
  const activeBannerSrc = hasCustomBanner
    ? profile.bannerUrl!.trim()
    : SAKURA_BRANCH_SRC;

  return (
    <div
      id="profile"
      className="relative z-10 scroll-mt-20 pt-6 pb-6 border-b border-[#E6DADC] dark:border-[rgba(244,154,194,0.2)] transition-colors duration-300"
    >
      {/* Compact Social-Inspired Profile Card */}
      <div className="theme-surface max-w-lg rounded-2xl overflow-hidden border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] bg-[#FFFDFD]/88 dark:bg-[rgba(30,25,42,0.65)] backdrop-blur-md shadow-[0_10px_28px_-14px_rgba(44,37,40,0.12)] dark:shadow-[0_14px_34px_-14px_rgba(0,0,0,0.5)]">
        {/* Overhead Cherry Blossom or Custom Banner */}
        <div className="group/banner relative h-24 sm:h-28 w-full overflow-hidden bg-gradient-to-b from-[#F5E8ED] via-[#FAEFF3] to-[#FFF0F5] dark:from-[#211A2E] dark:via-[#1C1628] dark:to-[#191423] transition-colors duration-300">
          {hasCustomBanner || !bannerFailed ? (
            <img
              src={activeBannerSrc}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => setBannerFailed(true)}
              className={
                hasCustomBanner
                  ? 'w-full h-full object-cover object-center transition-all duration-300'
                  : 'w-full h-full object-cover object-top opacity-90 mix-blend-multiply dark:opacity-65 dark:invert dark:hue-rotate-180 dark:mix-blend-screen transition-all duration-300'
              }
            />
          ) : (
            <svg
              viewBox="0 0 800 160"
              fill="none"
              aria-hidden="true"
              className="w-full h-full opacity-45"
            >
              <path
                d="M800 18C680 34 570 68 430 74C320 79 235 55 150 62"
                stroke="#5C4E52"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="430" cy="72" r="10" fill="#F49AC2" />
              <circle cx="310" cy="64" r="9" fill="#FFF0F5" />
              <circle cx="190" cy="62" r="8" fill="#F49AC2" />
            </svg>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#FFFDFD]/65 dark:from-[#1E192A]/75 to-transparent pointer-events-none"
          />

          <button
            type="button"
            onClick={onEditProfile}
            aria-label="Customize profile banner"
            title="Customize banner"
            className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full inline-flex items-center justify-center bg-[#FFFDFD]/80 dark:bg-[#191524]/80 text-[#5C4E52] dark:text-[#D9CFE2] hover:text-[#2C2528] dark:hover:text-[#F5EFF2] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.28)] opacity-0 group-hover/banner:opacity-100 focus-visible:opacity-100 transition-opacity duration-200 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Profile Identity Row overlapping the bottom edge of the banner */}
        <div className="px-5 pb-4">
          <div className="flex items-end justify-between gap-4">
            {/* Circular PFP Slot with crisp ring + optional corner status emblem */}
            <div className="relative -mt-9 sm:-mt-10 shrink-0">
              <button
                type="button"
                onClick={onEditProfile}
                aria-label="Edit profile photo and details"
                className="group relative w-[72px] h-[72px] sm:w-20 sm:h-20 rounded-full ring-4 ring-[#FFFDFD] dark:ring-[#1E192A] bg-[#FFF0F5] dark:bg-[#272038] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.3)] overflow-hidden cursor-pointer shadow-[0_6px_16px_-6px_rgba(44,37,40,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C2528] dark:focus-visible:ring-[#F49AC2]"
              >
                {profile.avatarUrl && !avatarFailed ? (
                  <img
                    src={profile.avatarUrl}
                    alt={`${profile.displayName} avatar`}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#FFF0F5] to-[#F7DCE6] dark:from-[#2B233D] dark:to-[#1E192A] text-[#2C2528] dark:text-[#F5EFF2] font-serif text-xl sm:text-2xl font-medium">
                    {initials}
                  </div>
                )}

                <span className="absolute inset-0 bg-[#2C2528]/45 dark:bg-[#12101A]/55 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex items-center justify-center text-[#FFFFFF]">
                  <Camera className="w-4 h-4" aria-hidden="true" />
                </span>
              </button>

              {profile.statusEnabled && (
                <span
                  title={profile.statusText}
                  aria-hidden="true"
                  className="absolute bottom-0.5 right-0.5 w-5 h-5 rounded-full bg-[#FFFDFD] dark:bg-[#1E192A] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.35)] shadow-sm flex items-center justify-center text-[#D87EA6] dark:text-[#F49AC2]"
                >
                  <Moon className="w-3 h-3 fill-[#F49AC2] text-[#D87EA6] dark:text-[#F49AC2]" />
                </span>
              )}
            </div>

            {/* Pen-only Edit Profile icon button */}
            <button
              type="button"
              onClick={onEditProfile}
              aria-label="Edit profile"
              title="Edit profile"
              className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#5C4E52] dark:text-[#D9CFE2] hover:text-[#2C2528] dark:hover:text-[#F5EFF2] bg-[#FFFDFD] dark:bg-[#231D32] hover:bg-[#FFF0F5] dark:hover:bg-[#2E2640] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] hover:border-[#F49AC2] transition-colors duration-200 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C2528] dark:focus-visible:ring-[#F49AC2]"
            >
              <Pencil className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Display name, handle, optional status text, shortcut count, bio, and active badges */}
          <div className="mt-3">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#2C2528] dark:text-[#F5EFF2] tracking-tight">
                {profile.displayName}
              </h2>
              <span className="text-xs sm:text-sm text-[#8C7F82] dark:text-[#B5A9C4] font-normal">
                {profile.handle}
              </span>
              {profile.statusEnabled && profile.statusText && (
                <>
                  <span aria-hidden="true" className="text-[#F49AC2]">
                    ·
                  </span>
                  <span className="text-xs text-[#6E6266] dark:text-[#D9CFE2]">
                    {profile.statusText}
                  </span>
                </>
              )}
              <span aria-hidden="true" className="text-[#F49AC2]">
                ·
              </span>
              <span className="text-xs tabular-nums font-medium text-[#8C7F82] dark:text-[#B5A9C4]">
                {bookmarkCount} {bookmarkCount === 1 ? 'shortcut' : 'shortcuts'}
              </span>
            </div>

            {profile.bio && (
              <p className="text-xs sm:text-sm text-[#6E6266] dark:text-[#C5BAD3] mt-1 leading-relaxed">
                {profile.bio}
              </p>
            )}

            {visibleBadges.length > 0 && (
              <div
                aria-label="Profile badges"
                className="mt-2.5 flex flex-wrap items-center gap-1.5"
              >
                {visibleBadges.map((badge) => (
                  <BadgePill key={badge.id} badge={badge} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
