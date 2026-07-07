// ==========================================================================
// LUMEN · config.js
// Handles the TMDB credential the app runs on. Lumen never ships with a key
// baked in — each viewer supplies their own free TMDB API key, which is kept
// only in this browser's localStorage.
// ==========================================================================
window.Lumen = window.Lumen || {};

Lumen.Config = (() => {
  const STORAGE_KEY = 'lumen:tmdb_key';
  const IMG_BASE = 'https://image.tmdb.org/t/p/';
  const API_BASE = 'https://api.themoviedb.org/3';

  function getKey() {
    return localStorage.getItem(STORAGE_KEY) || '';
  }
  function setKey(key) {
    localStorage.setItem(STORAGE_KEY, key.trim());
  }
  function clearKey() {
    localStorage.removeItem(STORAGE_KEY);
  }
  function hasKey() {
    return !!getKey();
  }
  // TMDB accepts either a v3 "api_key" query param or a v4 read-access
  // Bearer token. We detect which shape the user pasted and use it.
  function isBearer(key) {
    return key.length > 60 && key.split('.').length === 3;
  }

  function img(path, size = 'w500') {
    if (!path) return null;
    return `${IMG_BASE}${size}${path}`;
  }

  return { getKey, setKey, clearKey, hasKey, isBearer, img, API_BASE, IMG_BASE, STORAGE_KEY };
})();
