Lumen.Pages = Lumen.Pages || {};
Lumen.Pages.home = async function ({ router }) {
  const root = document.getElementById('app');
  const C = Lumen.Components;
  const U = Lumen.Utils;

  root.innerHTML = `
    <div id="hero-slot">
      <div class="hero skeleton" style="min-height:min(78vh,640px)"></div>
    </div>
    <div class="container">
      <div id="shelves-slot">
        ${C.shelfSkeleton('Trending Today')}
        ${C.shelfSkeleton('Popular')}
        ${C.shelfSkeleton('Top Rated')}
        ${C.shelfSkeleton('Now Playing')}
        ${C.shelfSkeleton('Upcoming')}
      </div>
    </div>`;

  try {
    const [trending, popular, topRated, nowPlaying, upcoming] = await Promise.all([
      Lumen.Api.trending('day'),
      Lumen.Api.popular(),
      Lumen.Api.topRated(),
      Lumen.Api.nowPlaying(),
      Lumen.Api.upcoming(),
    ]);

    // ---- Hero: the single most-talked-about title right now -----------
    const heroMovie = trending.results[0];
    const genreNames = (heroMovie.genre_ids || []).slice(0, 3)
      .map((id) => Lumen.Store.state.genreMap[id]).filter(Boolean).join(' · ');
    const backdrop = Lumen.Config.img(heroMovie.backdrop_path, 'original');
    document.getElementById('hero-slot').innerHTML = `
      <section class="hero route-enter">
        ${backdrop ? `<div class="hero-bg" style="background-image:url('${backdrop}')"></div>` : ''}
        <div class="hero-scrim"></div>
        <div class="hero-content">
          <div class="hero-eyebrow">Trending today</div>
          <h1 class="hero-title">${U.escapeHtml(heroMovie.title)}</h1>
          <div class="hero-meta">
            <span>${U.year(heroMovie.release_date)}</span>
            <span>·</span>
            <span>★ ${U.rating(heroMovie.vote_average)}</span>
            ${genreNames ? `<span>·</span><span>${U.escapeHtml(genreNames)}</span>` : ''}
          </div>
          <p class="hero-overview">${U.escapeHtml(heroMovie.overview || 'No synopsis available yet.')}</p>
          <div class="hero-actions">
            <button class="btn btn-primary" id="hero-details">View details</button>
            <button class="btn btn-ghost" id="hero-fav">${Lumen.Store.isFavorite(heroMovie.id) ? '★ Saved' : '☆ Add to favorites'}</button>
          </div>
        </div>
      </section>`;
    document.getElementById('hero-details').addEventListener('click', () => router.navigate(`/movie/${heroMovie.id}`));
    document.getElementById('hero-fav').addEventListener('click', (e) => {
      const now = Lumen.Store.toggleFavorite(heroMovie);
      e.target.textContent = now ? '★ Saved' : '☆ Add to favorites';
      U.toast(now ? 'Added to favorites' : 'Removed from favorites', now ? 'success' : 'error');
    });

    // ---- Shelves --------------------------------------------------------
    window.__lumenLastMovies = [
      ...trending.results, ...popular.results, ...topRated.results,
      ...nowPlaying.results, ...upcoming.results,
    ];
    const slot = document.getElementById('shelves-slot');
    slot.innerHTML = [
      C.shelf('trending', 'Trending Today', trending.results, '#/trending'),
      C.shelf('popular', 'Popular', popular.results, '#/browse?sortBy=popularity.desc'),
      C.shelf('top_rated', 'Top Rated', topRated.results, '#/browse?sortBy=vote_average.desc'),
      C.shelf('now_playing', 'Now Playing', nowPlaying.results),
      C.shelf('upcoming', 'Upcoming', upcoming.results),
    ].join('');
    C.bindCardEvents(slot, router);
  } catch (err) {
    document.getElementById('shelves-slot').innerHTML = C.errorState(err);
    document.getElementById('hero-slot').innerHTML = '';
  }
};
