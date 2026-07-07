// ==========================================================================
// LUMEN · main.js
// ==========================================================================
(async function boot() {
  const Store = Lumen.Store;
  const Router = Lumen.Router;
  const U = Lumen.Utils;

  applyTheme();
  wireChrome();
  await ensureKey();
  await loadGenres();
  registerRoutes();
  Router.init();

  Store.subscribe(() => applyTheme());

  // ---- Theme --------------------------------------------------------
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', Store.state.theme);
    const btn = document.getElementById('theme-toggle');
    if (btn) btn.textContent = Store.state.theme === 'dark' ? '☾' : '☀';
  }

  // ---- Chrome: navbar, mobile menu, scroll-to-top, settings modal ----
  function wireChrome() {
    document.getElementById('theme-toggle').addEventListener('click', () => Store.toggleTheme());
    document.getElementById('nav-toggle').addEventListener('click', () => {
      document.getElementById('nav-links').classList.toggle('open');
    });
    document.getElementById('settings-btn').addEventListener('click', () => openKeyModal(true));

    const navSearch = document.getElementById('nav-search-input');
    const runSearch = U.debounce((v) => {
      if (v.trim()) Router.navigate(`/search?${U.qs({ q: v, page: 1 })}`);
    }, 400);
    navSearch.addEventListener('input', (e) => runSearch(e.target.value));
    navSearch.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.value.trim()) Router.navigate(`/search?${U.qs({ q: e.target.value, page: 1 })}`);
    });

    const topBtn = document.getElementById('top-btn');
    window.addEventListener('scroll', () => topBtn.classList.toggle('show', window.scrollY > 600));
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // Keyboard shortcut: "/" focuses search, matching common app conventions.
    window.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
        e.preventDefault();
        navSearch.focus();
      }
    });
  }

  // ---- API key modal --------------------------------------------------
  function openKeyModal(dismissible) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <h3>Connect your TMDB key</h3>
        <p>Lumen runs entirely in your browser and never ships with a shared API key. Paste a free TMDB API key (v3) or read-access token (v4) below — it's stored only in this browser's local storage. Get one at
          <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener" style="color:var(--gold)">themoviedb.org/settings/api</a>.
        </p>
        <input class="text-input" id="key-input" placeholder="Paste your API key or access token" value="${Lumen.Config.getKey()}">
        <div class="modal-actions">
          ${dismissible ? '<button class="btn btn-ghost" id="key-cancel">Cancel</button>' : ''}
          <button class="btn btn-primary" id="key-save">Save & continue</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    const input = overlay.querySelector('#key-input');
    input.focus();
    overlay.querySelector('#key-save').addEventListener('click', () => {
      const val = input.value.trim();
      if (!val) return;
      Lumen.Config.setKey(val);
      overlay.remove();
      U.toast('TMDB key saved');
      location.reload();
    });
    overlay.querySelector('#key-cancel')?.addEventListener('click', () => overlay.remove());
    return overlay;
  }

  function ensureKey() {
    return new Promise((resolve) => {
      if (Lumen.Config.hasKey()) return resolve();
      openKeyModal(false);
      resolve(); // let the shell render behind the modal; pages will show
                 // a friendly "missing key" empty state until it's saved.
    });
  }

  async function loadGenres() {
    if (!Lumen.Config.hasKey()) return;
    try {
      const data = await Lumen.Api.genres();
      const map = {};
      (data.genres || []).forEach((g) => { map[g.id] = g.name; });
      Store.setState({ genreMap: map });
    } catch { /* genre chips will just be empty; non-fatal */ }
  }

  // ---- Routes -----------------------------------------------------------
  function registerRoutes() {
    Router.register('/', (ctx) => Lumen.Pages.home({ ...ctx, router: Router }));
    Router.register('/search', (ctx) => Lumen.Pages.search({ ...ctx, router: Router }));
    Router.register('/trending', (ctx) => Lumen.Pages.trending({ ...ctx, router: Router }));
    Router.register('/genres', (ctx) => Lumen.Pages.genres({ ...ctx, router: Router }));
    Router.register('/ratings', (ctx) => Lumen.Pages.ratings({ ...ctx, router: Router }));
    Router.register('/browse', (ctx) => Lumen.Pages.browse({ ...ctx, router: Router }));
    Router.register('/favorites', (ctx) => Lumen.Pages.favorites({ ...ctx, router: Router }));
    Router.register('/watchlist', (ctx) => Lumen.Pages.watchlist({ ...ctx, router: Router }));
    Router.register('/movie/:id', (ctx) => Lumen.Pages.movie({ ...ctx, router: Router }));
  }
})();
