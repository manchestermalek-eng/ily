import React, { useState } from 'react';
import { LogOut, Moon, Pause, Play, Volume2 } from 'lucide-react';
import { ThemeMode } from '../utils/themeAndAudioState';

interface FooterBarProps {
  theme: ThemeMode;
  onChangeTheme: (next: ThemeMode) => void;
  audioPlaying: boolean;
  audioVolume: number;
  onToggleAudio: () => void;
  onChangeVolume: (nextVolume: number) => void;
  isAuthenticated?: boolean;
  username?: string;
  onLogout?: () => void;
}

const SakuraPetalIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M12 2.5C15.8 5.4 18.2 9.6 17.5 14.2C16.9 17.8 14.5 20.6 12 21.6C9.5 20.6 7.1 17.8 6.5 14.2C5.8 9.6 8.2 5.4 12 2.5ZM12 2.5L11.2 5.3L12.8 5.3L12 2.5Z"
      fill="currentColor"
    />
  </svg>
);

export const FooterBar: React.FC<FooterBarProps> = ({
  theme,
  onChangeTheme,
  audioPlaying,
  audioVolume,
  onToggleAudio,
  onChangeVolume,
  isAuthenticated = false,
  username,
  onLogout,
}) => {
  const [volumeOpen, setVolumeOpen] = useState(false);

  return (
    <footer className="theme-surface relative z-20 bg-[#FFF0F5]/85 dark:bg-[#151220]/85 backdrop-blur-md border-t border-[#E6DADC] dark:border-[rgba(244,154,194,0.2)] px-5 py-5">
      <div className="max-w-5xl mx-auto flex flex-col items-center justify-center gap-3">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {/* 1. Dual Theme Pill Toggle: Day Blossom vs. Night Sakura */}
          <div
            role="group"
            aria-label="Theme mode"
            className="inline-flex items-center p-1 rounded-full bg-[#FFFDFD]/90 dark:bg-[rgba(30,25,42,0.75)] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] shadow-xs"
          >
            <button
              type="button"
              onClick={() => onChangeTheme('day')}
              aria-pressed={theme === 'day'}
              aria-label="Day Blossom theme"
              title="Day Blossom"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C2528] dark:focus-visible:ring-[#F49AC2] ${
                theme === 'day'
                  ? 'bg-[#2C2528] text-[#FFFDFD]'
                  : 'text-[#8C7F82] dark:text-[#B5A9C4] hover:text-[#2C2528] dark:hover:text-[#F5EFF2]'
              }`}
            >
              <SakuraPetalIcon
                className={`w-3.5 h-3.5 ${
                  theme === 'day' ? 'text-[#F49AC2]' : 'text-current'
                }`}
              />
              <span>Day</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeTheme('night')}
              aria-pressed={theme === 'night'}
              aria-label="Night Sakura theme"
              title="Night Sakura"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C2528] dark:focus-visible:ring-[#F49AC2] ${
                theme === 'night'
                  ? 'bg-[#F49AC2] text-[#12101A]'
                  : 'text-[#8C7F82] dark:text-[#B5A9C4] hover:text-[#2C2528] dark:hover:text-[#F5EFF2]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Night</span>
            </button>
          </div>

          {/* 2. Minimalist Lo-Fi / Ambient Audio Control */}
          <div
            className="relative inline-flex items-center rounded-full bg-[#FFFDFD]/90 dark:bg-[rgba(30,25,42,0.75)] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] shadow-xs p-1"
            onMouseEnter={() => setVolumeOpen(true)}
            onMouseLeave={() => setVolumeOpen(false)}
          >
            <button
              type="button"
              onClick={onToggleAudio}
              aria-pressed={audioPlaying}
              aria-label={
                audioPlaying ? 'Pause ambient sound' : 'Play ambient sound'
              }
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium text-[#2C2528] dark:text-[#F5EFF2] hover:bg-[#FFF0F5] dark:hover:bg-[#261F36] transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C2528] dark:focus-visible:ring-[#F49AC2]"
            >
              {audioPlaying ? (
                <Pause
                  className="w-3.5 h-3.5 text-[#2C2528] dark:text-[#F49AC2]"
                  aria-hidden="true"
                />
              ) : (
                <Play
                  className="w-3.5 h-3.5 text-[#8C7F82] dark:text-[#B5A9C4]"
                  aria-hidden="true"
                />
              )}
              <span>{audioPlaying ? 'Ambient On' : 'Ambient'}</span>

              {/* Subtle animated soundwave bars when active */}
              <span
                aria-hidden="true"
                className="inline-flex items-end gap-[2px] h-3 w-3.5"
              >
                <span
                  className={`w-[2px] rounded-full bg-[#F49AC2] transition-all duration-200 ${
                    audioPlaying ? 'h-3 soundwave-bar' : 'h-1 opacity-55'
                  }`}
                  style={{ animationDelay: '0s' }}
                />
                <span
                  className={`w-[2px] rounded-full bg-[#F49AC2] transition-all duration-200 ${
                    audioPlaying ? 'h-3 soundwave-bar' : 'h-2 opacity-55'
                  }`}
                  style={{ animationDelay: '0.25s' }}
                />
                <span
                  className={`w-[2px] rounded-full bg-[#F49AC2] transition-all duration-200 ${
                    audioPlaying ? 'h-3 soundwave-bar' : 'h-1.5 opacity-55'
                  }`}
                  style={{ animationDelay: '0.45s' }}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setVolumeOpen((prev) => !prev)}
              aria-expanded={volumeOpen}
              aria-label="Adjust ambient volume"
              title="Volume"
              className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[#8C7F82] dark:text-[#B5A9C4] hover:text-[#2C2528] dark:hover:text-[#F5EFF2] hover:bg-[#FFF0F5] dark:hover:bg-[#261F36] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C2528] dark:focus-visible:ring-[#F49AC2]"
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            {volumeOpen && (
              <div className="flex items-center gap-2 pl-1.5 pr-2.5">
                <label htmlFor="ambient-volume-slider" className="sr-only">
                  Ambient sound volume
                </label>
                <input
                  id="ambient-volume-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={audioVolume}
                  onChange={(e) => onChangeVolume(Number(e.target.value))}
                  className="w-20 h-1.5 accent-[#2C2528] dark:accent-[#F49AC2] cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* 3. Subtle Log Out pill when signed in */}
          {isAuthenticated && onLogout && (
            <button
              type="button"
              onClick={onLogout}
              aria-label={username ? `Log out ${username}` : 'Log out'}
              title="Log out"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-[#FFFDFD]/90 dark:bg-[rgba(30,25,42,0.75)] text-[#6E6266] dark:text-[#C5BAD3] hover:text-[#2C2528] dark:hover:text-[#F5EFF2] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] hover:border-[#F49AC2] transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C2528] dark:focus-visible:ring-[#F49AC2]"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Log Out</span>
            </button>
          )}
        </div>

        <p className="text-[11px] text-[#8C7F82] dark:text-[#9D90B0]">
          bespoke · Personal Web Launcher
        </p>
      </div>
    </footer>
  );
};
