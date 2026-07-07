// ==========================================================================
// LUMEN · router.js
// Minimal hash router: registers path patterns like '/movie/:id' and calls
// the matching handler with params + query on every hashchange.
// ==========================================================================
Lumen.Router = (() => {
  const routes = [];
  const root = document.getElementById('app');
  let current = null;

  function register(pattern, handler) {
    const keys = [];
    const regex = new RegExp('^' + pattern.replace(/:[^/]+/g, (m) => {
      keys.push(m.slice(1));
      return '([^/]+)';
    }) + '$');
    routes.push({ regex, keys, handler });
  }

  function parseHash() {
    let hash = location.hash.slice(1) || '/';
    const [path, queryStr] = hash.split('?');
    const query = Object.fromEntries(new URLSearchParams(queryStr || ''));
    return { path: path || '/', query };
  }

  async function resolve() {
    const { path, query } = parseHash();
    const match = routes.find((r) => r.regex.test(path));
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    highlightNav(path);
    if (!match) {
      root.innerHTML = Lumen.Components.emptyState('🎞', 'Page not found', 'That reel doesn\u2019t exist. Try the navigation above.');
      return;
    }
    const values = match.regex.exec(path).slice(1);
    const params = {};
    match.keys.forEach((k, i) => { params[k] = values[i]; });
    current = path;
    try {
      await match.handler({ params, query });
    } catch (err) {
      console.error(err);
      root.innerHTML = Lumen.Components.errorState(err);
    }
    document.getElementById('nav-links')?.classList.remove('open');
  }

  function highlightNav(path) {
    document.querySelectorAll('.nav-links a').forEach((a) => {
      const href = a.getAttribute('href').slice(1);
      const isHome = href === '/' && path === '/';
      const matches = isHome || (href !== '/' && path.startsWith(href));
      a.classList.toggle('active', matches);
    });
  }

  function navigate(path) {
    location.hash = path;
  }

  function init() {
    window.addEventListener('hashchange', resolve);
    resolve();
  }

  return { register, init, navigate, get current() { return current; } };
})();
