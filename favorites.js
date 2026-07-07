Lumen.Pages = Lumen.Pages || {};
Lumen.Pages.favorites = async function ({ router }) {
  const root = document.getElementById('app');
  const C = Lumen.Components;
  const list = Lumen.Store.state.favorites;

  root.innerHTML = `
    <div class="container">
      <div class="page-head route-enter">
        <div class="page-eyebrow">Your list</div>
        <h1 class="page-title">Favorites</h1>
        <p class="page-sub">Saved on this device — ${list.length} title${list.length === 1 ? '' : 's'}.</p>
      </div>
      <div id="fav-results">
        ${list.length
          ? C.grid(list)
          : C.emptyState('☆', 'No favorites yet', 'Tap the star on any poster to save it here. It stays put even after you refresh.')}
      </div>
    </div>`;

  if (list.length) {
    window.__lumenLastMovies = list;
    const el = document.getElementById('fav-results');
    C.bindCardEvents(el, router);
    // Unstarring on this page should remove the card immediately, rather
    // than just flipping the icon, since the whole page is that list.
    el.querySelectorAll('[data-role="fav"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setTimeout(() => {
          const id = Number(btn.closest('[data-id]')?.dataset.id);
          if (Lumen.Store.isFavorite(id)) return;
          const card = btn.closest('.card');
          card?.remove();
          if (!Lumen.Store.state.favorites.length) {
            el.innerHTML = C.emptyState('☆', 'No favorites yet', 'Tap the star on any poster to save it here. It stays put even after you refresh.');
          }
        }, 0);
      });
    });
  }
};
