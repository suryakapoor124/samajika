import { storage } from './firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export const uploadImage = async (file, path) => {
  if (!file) return null;

  try {
    const fileRef = ref(storage, `${path}/${Date.now()}_${file.name}`);
    const snapshot = await uploadBytes(fileRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
};

export const uploadPost = async (file, userId) => {
  return uploadImage(file, `posts/${userId}`);
};

export const uploadProfilePicture = async (file, userId) => {
  return uploadImage(file, `profiles/${userId}`);
};
