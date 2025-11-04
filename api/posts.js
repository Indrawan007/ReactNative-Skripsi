// services/api.js
import axios from 'axios';
import { Platform } from 'react-native';

// Pilih base URL sesuai platform (ubah ke IP LAN jika pakai device fisik)
const API_URL = Platform.select({
  ios: 'http://192.168.1.6:8000',
  android: 'http://192.168.1.6:8000', // Android Emulator
  default: 'http://192.168.1.6:8000',
});

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,maxBodyLength: Infinity,
});

// Helper: normalisasi file untuk FormData di RN
const toRNFile = (image) => {
  if (!image) return null;

  // Ambil uri dari berbagai kemungkinan structure (image-picker/camera)
  const uri =
    image.uri ||
    image.path ||
    image?.assets?.[0]?.uri ||
    image?.rawFile?.uri || // kalau ada
    null;

  if (!uri) return null;

  const guessedNameFromUri = uri.split('/').pop() || `upload_${Date.now()}.jpg`;
  const name = image.fileName || image.name || guessedNameFromUri;

  let type = image.type;
  if (!type) {
    const ext = (name.split('.').pop() || '').toLowerCase();
    if (ext === 'jpg' || ext === 'jpeg') type = 'image/jpeg';
    else if (ext === 'png') type = 'image/png';
    else if (ext === 'gif') type = 'image/gif';
    else type = 'application/octet-stream';
  }

  return { uri, name, type };
};

export const getPosts = async () => {
  const res = await api.get('/posts/');
  return res.data;
};

export const createPost = async (name, content, image) => {
  const formData = new FormData();
  formData.append('name', name);
  formData.append('content', content);

  const file = toRNFile(image);
  if (!file) throw new Error('Gambar wajib dipilih');
  formData.append('image', file);

  try {
    // FastAPI terima multipart di sini
    const response = await api.post('/post/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  } catch (error) {
    console.error('UPLOAD ERROR:', error.response?.status, error.response?.data || error.message);
    throw error;
  }
};

export const editPost = async (postId, name, content, image) => {
  const formData = new FormData();
  formData.append('name', name);
  formData.append('content', content);

  // Jika image baru dipilih
  if (image && typeof image !== 'string') {
    const file = toRNFile(image);
    if (file) formData.append('image', file);
  }

  try {
    const response = await api.put(`/posts/${postId}/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  } catch (error) {
    console.error('EDIT ERROR:', error.response?.status, error.response?.data || error.message);
    throw error;
  }
};


export const deletePost = async (postId) => {
  try {
    // Konsisten dengan trailing slash (sesuaikan dengan backend kamu)
    const response = await api.delete(`/posts/${postId}/`);
    return response.data;
  } catch (error) {
    console.error('DELETE ERROR:', error.response?.data || error.message);
    throw error;
  }
};