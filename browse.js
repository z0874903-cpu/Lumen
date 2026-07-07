Lumen.Pages = Lumen.Pages || {};
Lumen.Pages.browse = async function ({ query, router }) {
  const root = document.getElementById('app');
  const C = Lumen.Components;
  const U = Lumen.Utils;
  const genreMap = Lumen.Store.state.genreMap;

  const state = {
    genre: query.genre || '',
    year: query.year || '',
    ratingMin: query.ratingMin || '',
    ratingMax: query.ratingMax || '',
    language: query.language || '',
    sortBy: query.sortBy || 'popularity.desc',
    page: Number(query.page) || 1,
  };

  const years = [];
  const thisYear = new Date().getFullYear();
  for (let y = thisYear + 1; y >= 1950; y--) years.push(y);

  const languages = [
    ['', 'Any language'], ['en', 'English'], ['fr', 'French'], ['es', 'Spanish'],
    ['ja', 'Japanese'], ['ko', 'Korean'], ['hi', 'Hindi'], ['de', 'German'],
    ['it', 'Italian'], ['zh', 'Chinese'], ['ur', 'Urdu'], ['tr', 'Turkish'], ['sv', 'Swedish'],
  ];

  const sorts = [
    ['popularity.desc', 'Most Popular'], ['vote_average.desc', 'Highest Rated'],
    ['vote_average.asc', 'Lowest Rated'], ['primary_release_date.desc', 'Newest'],
    ['primary_release_date.asc', 'Oldest'], ['original_title.asc', 'Alphabetical (A–Z)'],
  ];

  const title = state.genre && genreMap[state.genre] ? genreMap[state.genre] : 'Browse';

  root.innerHTML = `
    <div class="container">
      <div class="page-head route-enter">
        <div class="page-eyebrow">Filtered view</div>
        <h1 class="page-title" id="browse-title">${U.escapeHtml(title)}</h1>
        <p class="page-sub">Combine as many filters as you like — Lumen keeps them all in the URL so you can share or bookmark this exact view.</p>
        <div class="filter-bar">
          <select class="select" id="f-genre">
            <option value="">All genres</option>
            ${Object.entries(genreMap).map(([id, name]) => `<option value="${id}" ${String(id) === String(state.genre) ? 'selected' : ''}>${U.escapeHtml(name)}</option>`).join('')}
          </select>
          <select class="select" id="f-year">
            <option value="">Any year</option>
            ${years.map((y) => `<option value="${y}" ${String(y) === String(state.year) ? 'selected' : ''}>${y}</option>`).join('')}
          </select>
          <select class="select" id="f-rating">
            <option value="">Any rating</option>
            <option value="9" ${state.ratingMin === '9' ? 'selected' : ''}>9+</option>
            <option value="8" ${state.ratingMin === '8' ? 'selected' : ''}>8+</option>
            <option value="7" ${state.ratingMin === '7' ? 'selected' : ''}>7+</option>
            <option value="6" ${state.ratingMin === '6' ? 'selected' : ''}>6+</option>
            <option value="below6" ${state.ratingMax === '6' ? 'selected' : ''}>Below 6</option>
          </select>
          <select class="select" id="f-language">
            ${languages.map(([v, l]) => `<option value="${v}" ${v === state.language ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
          <select class="select" id="f-sort">
            ${sorts.map(([v, l]) => `<option value="${v}" ${v === state.sortBy ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
          <button class="btn btn-ghost btn-sm" id="f-clear">Clear filters</button>
        </div>
      </div>
      <div id="browse-results">${C.gridSkeleton()}</div>
    </div>`;

  function applyFilters(overrides = {}) {
    const next = {
      genre: document.getElementById('f-genre').value,
      year: document.getElementById('f-year').value,
      sortBy: document.getElementById('f-sort').value,
      language: document.getElementById('f-language').value,
      ...deriveRating(document.getElementById('f-rating').value),
      page: 1,
      ...overrides,
    };
    router.navigate(`/browse?${U.qs(next)}`);
  }
  function deriveRating(v) {
    if (v === 'below6') return { ratingMin: '', ratingMax: '6' };
    if (v) return { ratingMin: v, ratingMax: '' };
    return { ratingMin: '', ratingMax: '' };
  }

  ['f-genre', 'f-year', 'f-rating', 'f-language', 'f-sort'].forEach((id) => {
    document.getElementById(id).addEventListener('change', () => applyFilters());
  });
  document.getElementById('f-clear').addEventListener('click', () => router.navigate('/browse'));

  const resultsEl = document.getElementById('browse-results');
  try {
    const data = await Lumen.Api.discover({
      genre: state.genre, year: state.year, language: state.language,
      sortBy: state.sortBy, ratingMin: state.ratingMin, ratingMax: state.ratingMax,
      page: state.page,
    });
    if (!data.results.length) {
      resultsEl.innerHTML = C.emptyState('🎬', 'No matches', 'Nothing fits this combination of filters — try loosening one.');
      return;
    }
    window.__lumenLastMovies = data.results;
    resultsEl.innerHTML = C.grid(data.results) + C.pagination(state.page, data.total_pages);
    C.bindCardEvents(resultsEl, router);
    C.bindPagination(resultsEl, (p) => applyFilters({ page: p, ...currentSelects() }));
  } catch (err) {
    resultsEl.innerHTML = C.errorState(err);
  }

  function currentSelects() {
    return {
      genre: state.genre, year: state.year, language: state.language,
      sortBy: state.sortBy, ratingMin: state.ratingMin, ratingMax: state.ratingMax,
    };
  }
};
