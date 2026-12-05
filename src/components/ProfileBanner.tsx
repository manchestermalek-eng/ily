import React, { useEffect, useState } from 'react';
import { Camera, Moon, Pencil } from 'lucide-react';
import { UserProfile } from '../types/launcher';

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

  const initials =
    profile.displayName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'B';

  return (
    <div id="profile" className="relative z-10 scroll-mt-20 pt-6 pb-6 border-b border-[#E6DADC]">
      {/* Compact Social-Inspired Profile Card */}
      <div className="max-w-lg rounded-2xl overflow-hidden border border-[#E6DADC] bg-[#FFFFFF]/88 backdrop-blur-md shadow-[0_10px_28px_-14px_rgba(38,33,36,0.12)]">
        {/* Overhead Cherry Blossom Banner */}
        <div className="relative h-24 sm:h-28 w-full overflow-hidden bg-gradient-to-b from-[#EAE1E3] via-[#F2EAEC] to-[#F7ECEE]">
          {!bannerFailed ? (
            <img
              src={SAKURA_BRANCH_SRC}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => setBannerFailed(true)}
              className="w-full h-full object-cover object-top opacity-90 mix-blend-multiply"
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
              <circle cx="430" cy="72" r="10" fill="#D8B4B8" />
              <circle cx="310" cy="64" r="9" fill="#EFE4E6" />
              <circle cx="190" cy="62" r="8" fill="#D8B4B8" />
            </svg>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#FFFFFF]/65 to-transparent"
          />
        </div>

        {/* Profile Identity Row overlapping the bottom edge of the sakura canopy */}
        <div className="px-5 pb-4">
          <div className="flex items-end justify-between gap-4">
            {/* Circular PFP Slot with crisp white ring + optional corner status emblem */}
            <div className="relative -mt-9 sm:-mt-10 shrink-0">
              <button
                type="button"
                onClick={onEditProfile}
                aria-label="Edit profile photo and details"
                className="group relative w-[72px] h-[72px] sm:w-20 sm:h-20 rounded-full ring-4 ring-[#FFFFFF] bg-[#EFE4E6] border border-[#E6DADC] overflow-hidden cursor-pointer shadow-[0_6px_16px_-6px_rgba(38,33,36,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#262124]"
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
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#EFE4E6] to-[#E6DADC] text-[#262124] font-serif text-xl sm:text-2xl font-medium">
                    {initials}
                  </div>
                )}

                <span className="absolute inset-0 bg-[#262124]/45 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex items-center justify-center text-[#FFFFFF]">
                  <Camera className="w-4 h-4" aria-hidden="true" />
                </span>
              </button>

              {profile.statusEnabled && (
                <span
                  title={profile.statusText}
                  aria-hidden="true"
                  className="absolute bottom-0.5 right-0.5 w-5 h-5 rounded-full bg-[#FFFFFF] border border-[#E6DADC] shadow-sm flex items-center justify-center text-[#B88990]"
                >
                  <Moon className="w-3 h-3 fill-[#D8B4B8] text-[#B88990]" />
                </span>
              )}
            </div>

            {/* Pen-only Edit Profile icon button */}
            <button
              type="button"
              onClick={onEditProfile}
              aria-label="Edit profile"
              title="Edit profile"
              className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#5C4E52] hover:text-[#1E1B1D] bg-[#FFFFFF] hover:bg-[#F5F3F4] border border-[#E6DADC] hover:border-[#D8B4B8] transition-colors duration-200 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#262124]"
            >
              <Pencil className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Display name, handle, optional status text, and shortcut count */}
          <div className="mt-3">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#1E1B1D] tracking-tight">
                {profile.displayName}
              </h2>
              <span className="text-xs sm:text-sm text-[#8C7F82] font-normal">
                {profile.handle}
              </span>
              {profile.statusEnabled && profile.statusText && (
                <>
                  <span aria-hidden="true" className="text-[#D8B4B8]">
                    ·
                  </span>
                  <span className="text-xs text-[#6E6266]">
                    {profile.statusText}
                  </span>
                </>
              )}
              <span aria-hidden="true" className="text-[#D8B4B8]">
                ·
              </span>
              <span className="text-xs tabular-nums font-medium text-[#8C7F82]">
                {bookmarkCount} {bookmarkCount === 1 ? 'shortcut' : 'shortcuts'}
              </span>
            </div>

            {profile.bio && (
              <p className="text-xs sm:text-sm text-[#6E6266] mt-1 leading-relaxed">
                {profile.bio}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
