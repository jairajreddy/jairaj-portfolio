/**
 * Checks if a string is a Google Drive link.
 * 
 * @param {string} url - The URL to inspect.
 * @returns {boolean} - True if it is a Google Drive link.
 */
export function isGoogleDriveLink(url) {
  if (!url || typeof url !== 'string') return false;
  const cleaned = url.trim();
  return cleaned.includes('drive.google.com') || cleaned.includes('docs.google.com');
}

/**
 * Extracts the file ID from a Google Drive URL.
 * Supports various sharing and edit link formats.
 * 
 * @param {string} url - The Google Drive URL.
 * @returns {string|null} - The extracted file ID or null.
 */
export function extractGoogleDriveFileId(url) {
  if (!url || typeof url !== 'string') return null;
  const cleaned = url.trim();
  
  // Pattern 1: /file/d/FILE_ID/...
  const fileDMatch = cleaned.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileDMatch) return fileDMatch[1];
  
  // Pattern 2: ?id=FILE_ID or &id=FILE_ID
  const idMatch = cleaned.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch) return idMatch[1];
  
  return null;
}

/**
 * Translates a Google Drive URL to a direct image rendering URL.
 * Falls back to original URL if not a Google Drive link or extraction fails.
 * 
 * @param {string} url - The original URL.
 * @returns {string} - The direct image rendering URL.
 */
export function getGoogleDriveDirectLink(url) {
  if (!isGoogleDriveLink(url)) return url;
  const fileId = extractGoogleDriveFileId(url);
  if (fileId) {
    // sz=w1200 provides a high-quality preview suitable for project screenshots
    return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1200`;
  }
  return url;
}

/**
 * Translates a Google Drive URL to a document preview URL.
 * Falls back to original URL if not a Google Drive link or extraction fails.
 * 
 * @param {string} url - The original URL.
 * @returns {string} - The document preview URL.
 */
export function getGoogleDrivePreviewLink(url) {
  if (!isGoogleDriveLink(url)) return url;
  const fileId = extractGoogleDriveFileId(url);
  if (fileId) {
    return `https://drive.google.com/file/d/${fileId}/preview`;
  }
  return url;
}
