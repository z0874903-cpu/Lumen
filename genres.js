Lumen.Pages = Lumen.Pages || {};
Lumen.Pages.genres = async function () {
  const root = document.getElementById('app');
  const map = Lumen.Store.state.genreMap;
  const entries = Object.entries(map);

  root.innerHTML = `
    <div class="container">
      <div class="page-head route-enter">
        <div class="page-eyebrow">Explore</div>
        <h1 class="page-title">Genres</h1>
        <p class="page-sub">Pick a mood. Every tile opens a filterable list — layer on year, rating, language, or sort once you're inside.</p>
      </div>
      <div class="genre-grid">
        ${entries.length ? entries.map(([id, name]) => `
          <a class="genre-tile" href="#/browse?${Lumen.Utils.qs({ genre: id, genreName: name })}">
            ${Lumen.Utils.escapeHtml(name)}
            <span>Browse titles →</span>
          </a>`).join('')
          : Lumen.Components.emptyState('⚠', 'Genres unavailable', 'Could not load the genre list from TMDB.')}
      </div>
    </div>`;
};
