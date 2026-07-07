Lumen.Pages = Lumen.Pages || {};
Lumen.Pages.movie = async function ({ params, router }) {
  const root = document.getElementById('app');
  const C = Lumen.Components;
  const U = Lumen.Utils;
  const Cfg = Lumen.Config;
  const id = Number(params.id);

  root.innerHTML = `
    <div class="container">
      <div class="detail-hero skeleton" style="height:70vh;border-radius:var(--radius-lg);margin-top:18px"></div>
      <div class="detail-body"><div class="grid" style="margin-top:40px">${U.skeletonCards(6)}</div></div>
    </div>`;

  let m;
  try {
    m = await Lumen.Api.details(id);
  } catch (err) {
    root.querySelector('.container').innerHTML = C.errorState(err);
    return;
  }

  Lumen.Store.pushRecent(m);

  const backdrop = Cfg.img(m.backdrop_path, 'original');
  const poster = Cfg.img(m.poster_path, 'w500');
  const trailer = (m.videos?.results || []).find((v) => v.site === 'YouTube' && v.type === 'Trailer')
    || (m.videos?.results || []).find((v) => v.site === 'YouTube');
  const cast = (m.credits?.cast || []).slice(0, 12);
  const similar = (m.similar?.results || []).slice(0, 12);
  const recs = (m.recommendations?.results || []).slice(0, 12);
  const isFav = Lumen.Store.isFavorite(m.id);
  const isWatch = Lumen.Store.isWatchlisted(m.id);

  root.innerHTML = `
    <div class="container">
      <div class="detail-hero route-enter">
        ${backdrop ? `<div class="detail-bg" style="background-image:url('${backdrop}')"></div>` : ''}
        <div class="detail-scrim"></div>
        <div class="detail-inner">
          <div class="detail-poster">
            ${poster ? `<img src="${poster}" alt="${U.escapeHtml(m.title)} poster">` : U.noPosterNode(m.title).outerHTML}
          </div>
          <div class="detail-info">
            ${m.tagline ? `<div class="detail-tagline">${U.escapeHtml(m.tagline)}</div>` : ''}
            <h1 class="detail-title">${U.escapeHtml(m.title)}</h1>
            <div class="detail-meta">
              <span>${U.year(m.release_date)}</span>
              <span>·</span>
              <span>${U.runtime(m.runtime)}</span>
              <span>·</span>
              <span>★ ${U.rating(m.vote_average)} (${m.vote_count.toLocaleString()} votes)</span>
            </div>
            <div class="genre-pills">
              ${(m.genres || []).map((g) => `<span class="genre-pill">${U.escapeHtml(g.name)}</span>`).join('')}
            </div>
            <div class="detail-actions">
              <button class="btn btn-primary" id="btn-fav">${isFav ? '★ In favorites' : '☆ Add to favorites'}</button>
              <button class="btn btn-ghost" id="btn-watch">${isWatch ? '✓ In watchlist' : '+ Add to watchlist'}</button>
              <button class="btn btn-ghost" id="btn-share">↗ Share</button>
            </div>
          </div>
        </div>
      </div>

      <div class="detail-body">
        <div class="detail-grid">
          <div>
            <h2 class="section-title" style="padding-top:0">Overview</h2>
            <p class="overview-text">${U.escapeHtml(m.overview || 'No synopsis available.')}</p>

            ${trailer ? `
              <h2 class="section-title">Trailer</h2>
              <div class="video-frame">
                <iframe src="https://www.youtube.com/embed/${trailer.key}" title="Trailer" allowfullscreen loading="lazy"></iframe>
              </div>` : ''}

            ${cast.length ? `
              <h2 class="section-title">Cast</h2>
              <div class="cast-track">
                ${cast.map((p) => `
                  <div class="cast-card">
                    <img class="cast-photo" src="${p.profile_path ? Cfg.img(p.profile_path, 'w185') : ''}" alt="${U.escapeHtml(p.name)}" onerror="this.style.opacity=0">
                    <div class="cast-name">${U.escapeHtml(p.name)}</div>
                    <div class="cast-role">${U.escapeHtml(p.character || '')}</div>
                  </div>`).join('')}
              </div>` : ''}

            ${similar.length ? `
              <h2 class="section-title">Similar Movies</h2>
              <div class="shelf-track" id="similar-track">${similar.map(C.movieCard).join('')}</div>` : ''}

            ${recs.length ? `
              <h2 class="section-title">Recommended For You</h2>
              <div class="shelf-track" id="recs-track">${recs.map(C.movieCard).join('')}</div>` : ''}
          </div>

          <aside>
            <h2 class="section-title" style="padding-top:0">Details</h2>
            <div class="stat-list">
              <div class="stat-row"><span class="k">Status</span><span class="v">${U.escapeHtml(m.status || '—')}</span></div>
              <div class="stat-row"><span class="k">Original language</span><span class="v">${(m.original_language || '—').toUpperCase()}</span></div>
              <div class="stat-row"><span class="k">Spoken languages</span><span class="v">${(m.spoken_languages || []).map((l) => l.english_name).join(', ') || '—'}</span></div>
              <div class="stat-row"><span class="k">Budget</span><span class="v">${U.money(m.budget)}</span></div>
              <div class="stat-row"><span class="k">Revenue</span><span class="v">${U.money(m.revenue)}</span></div>
              <div class="stat-row"><span class="k">Production</span><span class="v" style="text-align:right">${(m.production_companies || []).map((c) => c.name).join(', ') || '—'}</span></div>
            </div>
          </aside>
        </div>
      </div>
    </div>`;

  window.__lumenLastMovies = [m, ...similar, ...recs];

  document.getElementById('btn-fav').addEventListener('click', (e) => {
    const now = Lumen.Store.toggleFavorite(m);
    e.target.textContent = now ? '★ In favorites' : '☆ Add to favorites';
    U.toast(now ? 'Added to favorites' : 'Removed from favorites', now ? 'success' : 'error');
  });
  document.getElementById('btn-watch').addEventListener('click', (e) => {
    const now = Lumen.Store.toggleWatchlist(m);
    e.target.textContent = now ? '✓ In watchlist' : '+ Add to watchlist';
    U.toast(now ? 'Added to watchlist' : 'Removed from watchlist', now ? 'success' : 'error');
  });
  document.getElementById('btn-share').addEventListener('click', async () => {
    const url = `${location.origin}${location.pathname}#/movie/${m.id}`;
    if (navigator.share) {
      try { await navigator.share({ title: m.title, url }); } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(url);
      U.toast('Link copied to clipboard');
    }
  });

  ['similar-track', 'recs-track'].forEach((id2) => {
    const el = document.getElementById(id2);
    if (!el) return;
    C.bindCardEvents(el, router);
  });
  U.lazyObserve(root);
};
