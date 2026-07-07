// ==========================================================================
// LUMEN · store.js
// A small hand-rolled state container. Nothing fancy: a plain object,
// a set of listeners, and a setState that shallow-merges + notifies.
// ==========================================================================
Lumen.Store = (() => {
  const LS_FAV = 'lumen:favorites';
  const LS_WATCH = 'lumen:watchlist';
  const LS_RECENT = 'lumen:recent';
  const LS_THEME = 'lumen:theme';

  const readList = (key) => {
    try { return JSON.parse(localStorage.getItem(key)) || []; }
    catch { return []; }
  };
  const writeList = (key, list) => localStorage.setItem(key, JSON.stringify(list));

  const state = {
    theme: localStorage.getItem(LS_THEME) || 'dark',
    favorites: readList(LS_FAV),   // array of minimal movie objects
    watchlist: readList(LS_WATCH),
    recent: readList(LS_RECENT),
    genreMap: {}, // id -> name, populated once at boot
  };

  const listeners = new Set();
  function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  function emit() { listeners.forEach((fn) => fn(state)); }

  function setState(patch) {
    Object.assign(state, patch);
    emit();
  }

  // ---- Favorites -------------------------------------------------------
  function isFavorite(id) { return state.favorites.some((m) => m.id === id); }
  function toggleFavorite(movie) {
    const exists = isFavorite(movie.id);
    const favorites = exists
      ? state.favorites.filter((m) => m.id !== movie.id)
      : [minify(movie), ...state.favorites];
    writeList(LS_FAV, favorites);
    setState({ favorites });
    return !exists;
  }

  // ---- Watchlist ---------------------------------------------------------
  function isWatchlisted(id) { return state.watchlist.some((m) => m.id === id); }
  function toggleWatchlist(movie) {
    const exists = isWatchlisted(movie.id);
    const watchlist = exists
      ? state.watchlist.filter((m) => m.id !== movie.id)
      : [minify(movie), ...state.watchlist];
    writeList(LS_WATCH, watchlist);
    setState({ watchlist });
    return !exists;
  }

  // ---- Recently viewed -----------------------------------------------
  function pushRecent(movie) {
    const recent = [minify(movie), ...state.recent.filter((m) => m.id !== movie.id)].slice(0, 12);
    writeList(LS_RECENT, recent);
    setState({ recent });
  }

  function minify(m) {
    return {
      id: m.id, title: m.title, poster_path: m.poster_path,
      vote_average: m.vote_average, release_date: m.release_date,
    };
  }

  // ---- Theme -------------------------------------------------------------
  function toggleTheme() {
    const theme = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(LS_THEME, theme);
    setState({ theme });
  }

  return {
    state, subscribe, setState,
    isFavorite, toggleFavorite,
    isWatchlisted, toggleWatchlist,
    pushRecent, toggleTheme,
  };
})();
