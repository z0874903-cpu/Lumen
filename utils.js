// ==========================================================================
// LUMEN · utils.js
// ==========================================================================
Lumen.Utils = (() => {
  function debounce(fn, wait = 400) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), wait);
    };
  }

  function escapeHtml(str = '') {
    return String(str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  function year(dateStr) {
    return dateStr ? dateStr.slice(0, 4) : '—';
  }

  function runtime(mins) {
    if (!mins) return '—';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h ? `${h}h ${m}m` : `${m}m`;
  }

  function money(n) {
    if (!n) return 'Not disclosed';
    return '$' + n.toLocaleString('en-US');
  }

  function rating(v) {
    return v ? v.toFixed(1) : '—';
  }

  function ratingClass(v) {
    return v && v >= 6 ? '' : 'low';
  }

  // Observes <img data-src> elements and swaps them in as they approach
  // the viewport, so shelves with dozens of posters stay light on first paint.
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const img = entry.target;
      const src = img.getAttribute('data-src');
      if (src) {
        img.src = src;
        img.onload = () => img.classList.add('loaded');
        img.onerror = () => img.replaceWith(noPosterNode(img.dataset.title));
      }
      io.unobserve(img);
    });
  }, { rootMargin: '200px' });

  function lazyObserve(root = document) {
    root.querySelectorAll('img[data-src]').forEach((img) => io.observe(img));
  }

  function noPosterNode(title = '') {
    const div = document.createElement('div');
    div.className = 'no-img';
    div.textContent = title || 'No image available';
    return div;
  }

  function skeletonCards(n = 6) {
    return Array.from({ length: n }).map(() => `
      <div class="card">
        <div class="card-poster skeleton"></div>
        <div class="card-body">
          <div class="skel-text skeleton w60"></div>
          <div class="skel-text skeleton w40"></div>
        </div>
      </div>
    `).join('');
  }

  // ---- Toasts -----------------------------------------------------------
  let stack;
  function toast(message, type = 'success') {
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      document.body.appendChild(stack);
    }
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity .25s ease';
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 260);
    }, 2400);
  }

  function qs(params) {
    const p = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => { if (v) p.set(k, v); });
    return p.toString();
  }

  return {
    debounce, escapeHtml, year, runtime, money, rating, ratingClass,
    lazyObserve, noPosterNode, skeletonCards, toast, qs,
  };
})();
