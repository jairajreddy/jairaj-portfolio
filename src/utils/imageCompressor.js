/**
 * Client-Side Image Compressor Utility
 * Resizes and compresses images (PNG, JPEG, JPG) to keep base64 strings under 80 KB
 * to prevent hitting Firestore's 1 MiB single document size limit.
 */
export function compressImage(file, maxWidth = 1200, maxHeight = 1200, quality = 0.7) {
  return new Promise((resolve, reject) => {
    // Only compress image files
    if (!file.type.startsWith('image/')) {
      resolve(null);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Calculate resizing dimensions maintaining aspect ratio
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            throw new Error("Canvas context is unavailable.");
          }

          // Draw and output compressed JPEG
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(compressedDataUrl);
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = (err) => reject(new Error("Failed to load image element."));
      img.src = event.target.result;
    };
    reader.onerror = (err) => reject(new Error("FileReader failed to read document."));
    reader.readAsDataURL(file);
  });
}
