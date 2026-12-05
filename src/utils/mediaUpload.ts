import { SCHEMA_LIMITS } from './firestoreData';

const MAX_GIF_BYTES = 85 * 1024; // ~85 KB raw GIF fits safely within Firestore string field bounds

function resizeStaticImage(
  file: File,
  targetWidth: number,
  targetHeight: number,
  maxChars: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        const scale = Math.max(
          targetWidth / img.width,
          targetHeight / img.height
        );
        const drawWidth = img.width * scale;
        const drawHeight = img.height * scale;
        const dx = (targetWidth - drawWidth) / 2;
        const dy = (targetHeight - drawHeight) / 2;
        ctx.drawImage(img, dx, dy, drawWidth, drawHeight);

        const webpUrl = canvas.toDataURL('image/webp', 0.8);
        const finalUrl =
          webpUrl.startsWith('data:image/webp') && webpUrl.length <= maxChars
            ? webpUrl
            : canvas.toDataURL('image/jpeg', 0.78);

        if (finalUrl.length > maxChars) {
          reject(
            new Error(
              'Image is too large for cloud sync. Try a smaller image or paste an image URL.'
            )
          );
          return;
        }
        resolve(finalUrl);
      };
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.src = String(reader.result ?? '');
    };
    reader.onerror = () => reject(new Error('Could not read the image file.'));
    reader.readAsDataURL(file);
  });
}

function readGifBounded(file: File, maxChars: number): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_GIF_BYTES) {
      reject(
        new Error(
          'Uploaded GIF must be under 85 KB for cloud sync. For larger GIFs, paste a direct .gif URL.'
        )
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? '');
      if (result.length > maxChars) {
        reject(
          new Error(
            'GIF is too large for cloud sync. Paste a direct .gif URL instead.'
          )
        );
        return;
      }
      resolve(result);
    };
    reader.onerror = () => reject(new Error('Could not read the GIF file.'));
    reader.readAsDataURL(file);
  });
}

export function readImageOrGifAsDataUrl(file: File): Promise<string> {
  const isGif =
    file.type === 'image/gif' || file.name.toLowerCase().endsWith('.gif');
  if (isGif) {
    return readGifBounded(file, SCHEMA_LIMITS.MAX_MEDIA_LENGTH);
  }
  return resizeStaticImage(file, 160, 160, SCHEMA_LIMITS.MAX_MEDIA_LENGTH);
}

export function readBannerImageOrGifAsDataUrl(file: File): Promise<string> {
  const isGif =
    file.type === 'image/gif' || file.name.toLowerCase().endsWith('.gif');
  if (isGif) {
    return readGifBounded(file, SCHEMA_LIMITS.MAX_BANNER_LENGTH);
  }
  return resizeStaticImage(file, 540, 180, SCHEMA_LIMITS.MAX_BANNER_LENGTH);
}
