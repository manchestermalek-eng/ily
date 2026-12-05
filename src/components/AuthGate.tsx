import React, { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { SakuraAtmosphere } from './SakuraAtmosphere';

export const AuthGate: React.FC = () => {
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setError('Sign-in popup was closed before completing.');
      } else if (code === 'auth/popup-blocked') {
        setError(
          'Your browser blocked the sign-in popup. Allow popups for this site and try again.'
        );
      } else {
        setError('Could not sign in with Google. Please try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <section
      aria-label="Account authentication"
      className="relative flex-1 w-full flex items-center justify-center px-5 py-14"
    >
      <SakuraAtmosphere />

      <div className="theme-surface relative z-10 w-full max-w-md rounded-2xl border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] bg-[#FFFDFD]/85 dark:bg-[rgba(30,25,42,0.65)] backdrop-blur-[12px] shadow-[0_18px_48px_-18px_rgba(44,37,40,0.16)] dark:shadow-[0_20px_50px_-16px_rgba(0,0,0,0.6)] p-7 sm:p-8 text-center">
        {/* Brand emblem & editorial heading */}
        <div className="mx-auto mb-4 w-10 h-10 rounded-xl bg-[#FFF0F5] dark:bg-[#261F36] border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] flex items-center justify-center">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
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
        </div>

        <h1 className="font-serif text-2xl sm:text-[28px] font-medium text-[#2C2528] dark:text-[#F5EFF2] tracking-tight">
          Welcome to bespoke
        </h1>
        <p className="text-xs sm:text-sm text-[#6E6266] dark:text-[#C5BAD3] mt-2 leading-relaxed">
          Sign in to save your profile, theme, and website shortcuts in your
          personal cloud space.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-5 text-xs px-3.5 py-2.5 rounded-xl bg-[#FFF0F5] dark:bg-[#2B1F33] border border-[#F49AC2]/50 text-[#9E2A3B] dark:text-[#F8C4DC] text-left"
          >
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={signingIn}
          className="mt-7 w-full inline-flex items-center justify-center gap-3 py-3 px-5 text-xs sm:text-sm font-semibold text-[#FFFDFD] bg-[#2C2528] hover:bg-[#3E3539] disabled:opacity-65 dark:bg-[#F49AC2] dark:hover:bg-[#F7B1D0] dark:text-[#12101A] rounded-full transition-colors duration-200 cursor-pointer disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C2528] dark:focus-visible:ring-[#F49AC2] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#191524]"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              fill="currentColor"
              d="M21.35 11.1H12v3.2h5.35c-.45 2.45-2.55 4.2-5.35 4.2a5.5 5.5 0 1 1 0-11c1.45 0 2.75.55 3.75 1.45l2.35-2.35A8.95 8.95 0 0 0 12 3a9 9 0 1 0 0 18c4.95 0 9-3.95 9-9 0-.6-.05-1.15-.15-1.7z"
            />
          </svg>
          <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
        </button>

        <p className="mt-4 text-[11px] text-[#8C7F82] dark:text-[#9D90B0]">
          Your session stays signed in even after closing the page.
        </p>
      </div>
    </section>
  );
};
