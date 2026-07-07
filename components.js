// ==========================================================================
// LUMEN · components.js
// Pure functions that return HTML strings. Kept framework-free and simple:
// each page module composes these, injects into the DOM, then wires events.
// ==========================================================================
Lumen.Components = (() => {
  const U = Lumen.Utils;
  const Cfg = Lumen.Config;

  function movieCard(m) {
    const isFav = Lumen.Store.isFavorite(m.id);
    const poster = Cfg.img(m.poster_path, 'w342');
    return `
      <div class="card" data-id="${m.id}" data-role="card">
        <div class="card-poster">
          ${poster
            ? `<img data-src="${poster}" data-title="${U.escapeHtml(m.title)}" alt="${U.escapeHtml(m.title)} poster">`
            : `<div class="no-img">${U.escapeHtml(m.title)}</div>`}
          <div class="stamp ${U.ratingClass(m.vote_average)}"><span>${U.rating(m.vote_average)}</span></div>
          <button class="fav-btn ${isFav ? 'active' : ''}" data-role="fav" aria-label="Toggle favorite">${isFav ? '★' : '☆'}</button>
        </div>
        <div class="card-body">
          <div class="card-title">${U.escapeHtml(m.title)}</div>
          <div class="card-sub">${U.year(m.release_date)}</div>
        </div>
      </div>`;
  }

  function shelf(id, title, movies, linkHref) {
    return `
      <section class="shelf" data-shelf="${id}">
        <div class="sprocket">${'<span></span>'.repeat(5)}</div>
        <div class="shelf-head">
          <h2>${title}</h2>
          ${linkHref ? `<a href="${linkHref}">See all →</a>` : ''}
        </div>
        <div class="shelf-track">${movies.map(movieCard).join('')}</div>
      </section>`;
  }

  function shelfSkeleton(title) {
    return `
      <section class="shelf">
        <div class="sprocket">${'<span></span>'.repeat(5)}</div>
        <div class="shelf-head"><h2>${title}</h2></div>
        <div class="shelf-track">${U.skeletonCards(6)}</div>
      </section>`;
  }

  function grid(movies) {
    return `<div class="grid">${movies.map(movieCard).join('')}</div>`;
  }

  function gridSkeleton(n = 12) {
    return `<div class="grid">${U.skeletonCards(n)}</div>`;
  }

  function pagination(page, totalPages, onPage) {
    totalPages = Math.min(totalPages || 1, 500); // TMDB caps at 500 pages
    if (totalPages <= 1) return '';
    const pages = new Set([1, totalPages, page - 1, page, page + 1]);
    let html = '<div class="pagination">';
    html += `<button data-p="${page - 1}" ${page <= 1 ? 'disabled' : ''}>‹ Prev</button>`;
    let last = 0;
    for (let p = 1; p <= totalPages; p++) {
      if (!pages.has(p)) continue;
      if (last && p - last > 1) html += `<button disabled>…</button>`;
      html += `<button data-p="${p}" class="${p === page ? 'active' : ''}">${p}</button>`;
      last = p;
    }
    html += `<button data-p="${page + 1}" ${page >= totalPages ? 'disabled' : ''}>Next ›</button>`;
    html += '</div>';
    return html;
  }

  function bindPagination(container, callback) {
    container.querySelectorAll('.pagination button[data-p]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        callback(Number(btn.dataset.p));
      });
    });
  }

  function emptyState(glyph, title, message) {
    return `
      <div class="empty-state">
        <div class="glyph">${glyph}</div>
        <h3>${title}</h3>
        <p>${message}</p>
      </div>`;
  }

  function errorState(err) {
    const map = {
      missing_key: ['Set your TMDB key', 'Lumen needs a free TMDB API key to fetch anything. Open settings to add yours.'],
      unauthorized: ['That key was rejected', 'Double-check the API key or read-access token pasted into settings.'],
      rate_limited: ['Too many requests', 'TMDB is rate-limiting this key for a moment — try again shortly.'],
      network: ['No connection', 'Lumen couldn\u2019t reach TMDB. Check your connection and try again.'],
      not_found: ['Nothing here', 'That title doesn\u2019t exist in TMDB\u2019s catalog.'],
    };
    const [title, message] = map[err?.message] || ['Something went wrong', 'An unexpected error stopped this request. Try again.'];
    return emptyState('⚠', title, message);
  }

  function bindCardEvents(container, router) {
    container.querySelectorAll('[data-role="card"]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-role="fav"]')) return;
        router.navigate(`/movie/${card.dataset.id}`);
      });
    });
    container.querySelectorAll('[data-role="fav"]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const card = btn.closest('[data-id]');
        const id = Number(card.dataset.id);
        const source = window.__lumenLastMovies || [];
        const movie = source.find((m) => m.id === id);
        if (!movie) return;
        const nowFav = Lumen.Store.toggleFavorite(movie);
        btn.classList.toggle('active', nowFav);
        btn.textContent = nowFav ? '★' : '☆';
        U.toast(nowFav ? 'Added to favorites' : 'Removed from favorites', nowFav ? 'success' : 'error');
      });
    });
    U.lazyObserve(container);
  }

  return {
    movieCard, shelf, shelfSkeleton, grid, gridSkeleton,
    pagination, bindPagination, emptyState, errorState, bindCardEvents,
  };
})();
