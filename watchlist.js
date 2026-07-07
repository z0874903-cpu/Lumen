Lumen.Pages = Lumen.Pages || {};
Lumen.Pages.watchlist = async function ({ router }) {
  const root = document.getElementById('app');
  const C = Lumen.Components;
  const list = Lumen.Store.state.watchlist;

  root.innerHTML = `
    <div class="container">
      <div class="page-head route-enter">
        <div class="page-eyebrow">Queued up</div>
        <h1 class="page-title">Watchlist</h1>
        <p class="page-sub">Titles you've earmarked for later — ${list.length} queued.</p>
      </div>
      <div id="watch-results">
        ${list.length
          ? `<div class="grid">${list.map((m) => C.movieCard(m)).join('')}</div>`
          : C.emptyState('⏱', 'Nothing queued', 'Open a movie\u2019s details page and choose “Add to watchlist” to save it here.')}
      </div>
    </div>`;

  if (list.length) {
    window.__lumenLastMovies = list;
    const el = document.getElementById('watch-results');
    el.querySelectorAll('[data-role="card"]').forEach((card) => {
      card.addEventListener('click', () => router.navigate(`/movie/${card.dataset.id}`));
    });
    Lumen.Utils.lazyObserve(el);
  }
};
