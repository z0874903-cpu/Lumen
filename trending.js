Lumen.Pages = Lumen.Pages || {};
Lumen.Pages.trending = async function ({ query, router }) {
  const root = document.getElementById('app');
  const C = Lumen.Components;
  const win = query.window === 'week' ? 'week' : 'day';
  const page = Number(query.page) || 1;

  root.innerHTML = `
    <div class="container">
      <div class="page-head route-enter">
        <div class="page-eyebrow">Right now</div>
        <h1 class="page-title">Trending</h1>
        <p class="page-sub">What the world is watching, refreshed continuously by TMDB.</p>
        <div class="tabs">
          <button data-w="day" class="${win === 'day' ? 'active' : ''}">Today</button>
          <button data-w="week" class="${win === 'week' ? 'active' : ''}">This Week</button>
        </div>
      </div>
      <div id="trending-results">${C.gridSkeleton()}</div>
    </div>`;

  root.querySelectorAll('.tabs button').forEach((btn) => {
    btn.addEventListener('click', () => router.navigate(`/trending?${Lumen.Utils.qs({ window: btn.dataset.w, page: 1 })}`));
  });

  const resultsEl = document.getElementById('trending-results');
  try {
    const data = await Lumen.Api.trending(win, page);
    if (!data.results.length) {
      resultsEl.innerHTML = C.emptyState('🎬', 'Nothing trending', 'Check back soon.');
      return;
    }
    window.__lumenLastMovies = data.results;
    resultsEl.innerHTML = C.grid(data.results) + C.pagination(page, data.total_pages);
    C.bindCardEvents(resultsEl, router);
    C.bindPagination(resultsEl, (p) => router.navigate(`/trending?${Lumen.Utils.qs({ window: win, page: p })}`));
  } catch (err) {
    resultsEl.innerHTML = C.errorState(err);
  }
};
