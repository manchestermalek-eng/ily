import React, { useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { UserProfile } from '../types/launcher';
import { sanitizeAvatarUrl } from '../utils/launcherLogic';

interface ProfileModalProps {
  isOpen: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSave: (updated: UserProfile) => void;
}

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        const scale = Math.max(size / img.width, size / img.height);
        const drawWidth = img.width * scale;
        const drawHeight = img.height * scale;
        const dx = (size - drawWidth) / 2;
        const dy = (size - drawHeight) / 2;
        ctx.drawImage(img, dx, dy, drawWidth, drawHeight);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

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
  const [statusText, setStatusText] = useState(profile.statusText);
  const [statusEnabled, setStatusEnabled] = useState(profile.statusEnabled);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setDisplayName(profile.displayName);
    setHandle(profile.handle);
    setBio(profile.bio);
    setAvatarUrl(profile.avatarUrl);
    setStatusText(profile.statusText);
    setStatusEnabled(profile.statusEnabled);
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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setAvatarUrl(dataUrl);
    } catch {
      setError('Could not process that image. Please try another PNG or JPG.');
    }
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
      statusText: statusText.trim().slice(0, 32) || 'In Focus',
      statusEnabled,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#262124]/55"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-[#FFFFFF] border border-[#E6DADC] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#EFE4E6]">
          <div>
            <h2
              id="profile-modal-title"
              className="font-serif text-xl font-medium text-[#1E1B1D]"
            >
              Edit Profile
            </h2>
            <p className="text-xs text-[#8C7F82] mt-0.5">
              Saved locally in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#8C7F82] hover:text-[#1E1B1D] hover:bg-[#F5F3F4] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Avatar URL + File Upload */}
          <div>
            <label
              htmlFor="profile-avatar-url"
              className="block text-xs font-semibold text-[#1E1B1D] mb-1.5"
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
                className="flex-1 px-3.5 py-2.5 text-sm text-[#1E1B1D] bg-[#FFFFFF] border border-[#E6DADC] focus:border-[#262124] rounded-xl focus:outline-none"
              />
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#1E1B1D] bg-[#F5F3F4] hover:bg-[#EFE4E6] border border-[#E6DADC] rounded-xl cursor-pointer whitespace-nowrap shrink-0">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl('')}
                  className="px-3 py-2.5 text-xs text-[#8C7F82] hover:text-[#1E1B1D] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="profile-display-name"
                className="block text-xs font-semibold text-[#1E1B1D] mb-1.5"
              >
                Display Name
              </label>
              <input
                id="profile-display-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm text-[#1E1B1D] bg-[#FFFFFF] border border-[#E6DADC] focus:border-[#262124] rounded-xl focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="profile-handle"
                className="block text-xs font-semibold text-[#1E1B1D] mb-1.5"
              >
                Handle
              </label>
              <input
                id="profile-handle"
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm text-[#1E1B1D] bg-[#FFFFFF] border border-[#E6DADC] focus:border-[#262124] rounded-xl focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-bio"
              className="block text-xs font-semibold text-[#1E1B1D] mb-1.5"
            >
              Short Note
            </label>
            <input
              id="profile-bio"
              type="text"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="A brief description for your dashboard"
              className="w-full px-3.5 py-2.5 text-sm text-[#1E1B1D] bg-[#FFFFFF] border border-[#E6DADC] focus:border-[#262124] rounded-xl focus:outline-none"
            />
          </div>

          {/* Status badge configuration */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div className="flex-1">
              <label
                htmlFor="profile-status-text"
                className="block text-xs font-semibold text-[#1E1B1D] mb-1.5"
              >
                Status Label
              </label>
              <input
                id="profile-status-text"
                type="text"
                value={statusText}
                onChange={(e) => setStatusText(e.target.value)}
                placeholder="In Focus, Reading, Deep Work..."
                className="w-full px-3.5 py-2 text-sm text-[#1E1B1D] bg-[#FFFFFF] border border-[#E6DADC] focus:border-[#262124] rounded-xl focus:outline-none"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1E1B1D] sm:pt-5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={statusEnabled}
                onChange={(e) => setStatusEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#262124] rounded cursor-pointer"
              />
              <span>Show status badge</span>
            </label>
          </div>

          {error && (
            <p role="alert" className="text-xs text-[#9E2A3B]">
              {error}
            </p>
          )}

          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[#EFE4E6]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-medium text-[#5C4E52] hover:text-[#1E1B1D] bg-[#FFFFFF] border border-[#E6DADC] rounded-full cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#262124] hover:bg-[#362F33] rounded-full cursor-pointer"
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
