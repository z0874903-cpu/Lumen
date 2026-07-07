Lumen.Pages = Lumen.Pages || {};
Lumen.Pages.ratings = async function () {
  const root = document.getElementById('app');
  const bands = [
    { label: '9+ Exceptional', min: 9, max: null },
    { label: '8+ Excellent', min: 8, max: null },
    { label: '7+ Good', min: 7, max: null },
    { label: '6+ Decent', min: 6, max: null },
    { label: 'Below 6', min: null, max: 6 },
  ];
  root.innerHTML = `
    <div class="container">
      <div class="page-head route-enter">
        <div class="page-eyebrow">By the numbers</div>
        <h1 class="page-title">Ratings</h1>
        <p class="page-sub">Jump straight to a rating band, then refine with genre, year, language, or sort order.</p>
      </div>
      <div class="genre-grid">
        ${bands.map((b) => `
          <a class="genre-tile" href="#/browse?${Lumen.Utils.qs({ ratingMin: b.min, ratingMax: b.max, sortBy: 'vote_average.desc' })}">
            ${b.label}
            <span>See titles →</span>
          </a>`).join('')}
      </div>
    </div>`;
};
