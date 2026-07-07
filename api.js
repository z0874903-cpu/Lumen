// ==========================================================================
// LUMEN · api.js
// A thin, cached wrapper around the TMDB v3 REST API.
// ==========================================================================
Lumen.Api = (() => {
  const cache = new Map(); // url -> { at, data }
  const TTL = 5 * 60 * 1000; // 5 minutes — enough to avoid duplicate calls
                              // during a single browsing session without
                              // ever serving badly-stale data.
  const inflight = new Map(); // url -> Promise, de-dupes simultaneous calls

  class ApiError extends Error {
    constructor(message, status) {
      super(message);
      this.status = status;
    }
  }

  function buildUrl(path, params = {}) {
    const key = Lumen.Config.getKey();
    const url = new URL(Lumen.Config.API_BASE + path);
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
    });
    if (key && !Lumen.Config.isBearer(key)) url.searchParams.set('api_key', key);
    url.searchParams.set('language', 'en-US');
    return url;
  }

  async function request(path, params = {}) {
    if (!Lumen.Config.hasKey()) {
      throw new ApiError('missing_key', 0);
    }
    const url = buildUrl(path, params);
    const cacheKey = url.toString();

    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.at < TTL) return cached.data;

    if (inflight.has(cacheKey)) return inflight.get(cacheKey);

    const key = Lumen.Config.getKey();
    const headers = { 'Content-Type': 'application/json;charset=utf-8' };
    if (key && Lumen.Config.isBearer(key)) headers['Authorization'] = `Bearer ${key}`;

    const promise = (async () => {
      let res;
      try {
        res = await fetch(url.toString(), { headers });
      } catch (netErr) {
        throw new ApiError('network', 0);
      }
      if (res.status === 401) throw new ApiError('unauthorized', 401);
      if (res.status === 404) throw new ApiError('not_found', 404);
      if (res.status === 429) throw new ApiError('rate_limited', 429);
      if (!res.ok) throw new ApiError('unknown', res.status);
      const data = await res.json();
      cache.set(cacheKey, { at: Date.now(), data });
      return data;
    })();

    inflight.set(cacheKey, promise);
    try {
      return await promise;
    } finally {
      inflight.delete(cacheKey);
    }
  }

  // ---- Endpoints -----------------------------------------------------
  const trending = (window_ = 'day', page = 1) => request(`/trending/movie/${window_}`, { page });
  const popular = (page = 1) => request('/movie/popular', { page });
  const topRated = (page = 1) => request('/movie/top_rated', { page });
  const upcoming = (page = 1) => request('/movie/upcoming', { page });
  const nowPlaying = (page = 1) => request('/movie/now_playing', { page });
  const search = (query, page = 1) => request('/search/movie', { query, page, include_adult: false });
  const genres = () => request('/genre/movie/list');
  const details = (id) => request(`/movie/${id}`, { append_to_response: 'videos,credits,recommendations,similar' });
  const discover = (opts = {}) => request('/discover/movie', {
    page: opts.page || 1,
    with_genres: opts.genre || undefined,
    primary_release_year: opts.year || undefined,
    'vote_average.gte': opts.ratingMin || undefined,
    'vote_average.lte': opts.ratingMax || undefined,
    with_original_language: opts.language || undefined,
    sort_by: opts.sortBy || 'popularity.desc',
    'vote_count.gte': 30,
  });

  return { request, trending, popular, topRated, upcoming, nowPlaying, search, genres, details, discover, ApiError };
})();
