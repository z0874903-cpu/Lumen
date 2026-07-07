Lumen.Pages = Lumen.Pages || {};
Lumen.Pages.search = async function ({ query, router }) {
  const root = document.getElementById('app');
  const C = Lumen.Components;
  const q = query.q || '';
  const page = Number(query.page) || 1;

  root.innerHTML = `
    <div class="container">
      <div class="page-head route-enter">
        <div class="page-eyebrow">Search</div>
        <h1 class="page-title">Find something to watch</h1>
        <p class="page-sub">Search TMDB's full catalog by title.</p>
        <div class="filter-bar">
          <input class="text-input" id="search-input" placeholder="Search movies…" style="flex:1;min-width:240px" value="${Lumen.Utils.escapeHtml(q)}">
        </div>
      </div>
      <div id="search-results">${q ? Lumen.Components.gridSkeleton() : ''}</div>
    </div>`;

  const input = document.getElementById('search-input');
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);

  const runSearch = Lumen.Utils.debounce((value) => {
    router.navigate(`/search?${Lumen.Utils.qs({ q: value, page: 1 })}`);
  }, 400);
  input.addEventListener('input', (e) => runSearch(e.target.value));

  const resultsEl = document.getElementById('search-results');
  if (!q) {
    resultsEl.innerHTML = C.emptyState('🔎', 'Start typing to search', 'Try a title like “Dune” or “Spirited Away.”');
    return;
  }

  try {
    const data = await Lumen.Api.search(q, page);
    if (!data.results.length) {
      resultsEl.innerHTML = C.emptyState('🎬', 'No results found', `Nothing matched “${Lumen.Utils.escapeHtml(q)}.” Try a different title or check the spelling.`);
      return;
    }
    window.__lumenLastMovies = data.results;
    resultsEl.innerHTML = `
      <p class="page-sub" style="margin-bottom:12px">${data.total_results.toLocaleString()} results for “${Lumen.Utils.escapeHtml(q)}”</p>
      ${C.grid(data.results)}
      ${C.pagination(page, data.total_pages)}`;
    C.bindCardEvents(resultsEl, router);
    C.bindPagination(resultsEl, (p) => router.navigate(`/search?${Lumen.Utils.qs({ q, page: p })}`));
  } catch (err) {
    resultsEl.innerHTML = C.errorState(err);
  }
};
