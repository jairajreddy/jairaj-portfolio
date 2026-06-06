import { storage, auth, isFirebaseConfigured } from '../firebase';
import { ref, uploadBytes, uploadString, getDownloadURL } from 'firebase/storage';

/**
 * Uploads a file (raw File/Blob or Base64 data URL string) to Firebase Storage if configured and authenticated.
 * Falls back to returning the Base64 data URL representation (or the input string) if offline or if storage fails.
 * 
 * @param {File|Blob|string} fileData - The file to upload (either File/Blob object or base64 data_url string).
 * @param {string} folderName - The folder in storage (e.g. 'certificates', 'resumes', 'projects', 'achievements').
 * @param {string} fileName - The filename to save as.
 * @returns {Promise<string>} - The public download URL from Storage, or the base64 fallback.
 */
export async function uploadFileToStorage(fileData, folderName, fileName) {
  // 1. Check if Firebase is configured and user is authenticated
  if (!isFirebaseConfigured || !storage) {
    console.warn("Firebase Storage is not configured. Falling back to local data URL.");
    return typeof fileData === 'string' ? fileData : await readFileAsDataURL(fileData);
  }

  if (!auth.currentUser) {
    console.warn("User is not authenticated. Firebase Storage uploads require admin access. Falling back to local data URL.");
    return typeof fileData === 'string' ? fileData : await readFileAsDataURL(fileData);
  }

  try {
    // Generate a unique filename using timestamp
    const cleanFileName = fileName.replace(/[^a-zA-Z0-9.]/g, '_');
    const uniqueFileName = `${Date.now()}_${cleanFileName}`;
    const storageRef = ref(storage, `${folderName}/${uniqueFileName}`);

    console.log(`Uploading to Firebase Storage: ${folderName}/${uniqueFileName}...`);
    
    let snapshot;
    if (typeof fileData === 'string') {
      // It is a Base64 data URL
      if (fileData.startsWith('data:')) {
        snapshot = await uploadString(storageRef, fileData, 'data_url');
      } else {
        // Fallback if it is not a valid data URL
        throw new Error("Invalid base64 data URL format.");
      }
    } else {
      // It is a raw File or Blob object
      snapshot = await uploadBytes(storageRef, fileData);
    }

    const downloadURL = await getDownloadURL(snapshot.ref);
    console.log("Upload successful. Public URL:", downloadURL);
    return downloadURL;
  } catch (error) {
    console.error("Firebase Storage upload failed:", error);
    // Throw the error so the caller knows the upload failed and doesn't pollute the DB with base64 fallbacks.
    throw error;
  }
}

/**
 * Reads a File/Blob as a Base64 data URL.
 */
function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}
