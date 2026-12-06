(function () {
  try {
    var pref = window.localStorage.getItem('skinwise_theme_preference') || 'system';
    var sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var resolved = pref === 'dark' || pref === 'light' ? pref : sysDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', resolved);
    if (resolved === 'dark') document.documentElement.classList.add('dark');
  } catch (e) {
    // Ignore storage errors in restricted browsing modes
  }
})();
