// Runs before the stylesheet and the app bundle: apply the saved theme so dark-mode users never see a light flash.
// Mirrors applyTheme() in src/context/theme.js (localStorage key "dd_theme": light | dark | system).
// On app pages it also applies the saved look (applyLook() in the same file, key "dd_look"): accent color,
// background, text size and motion. The public site keeps the brand look.
(function () {
  try {
    var theme = localStorage.getItem('dd_theme') || 'system';
    var dark = theme === 'dark' || (theme === 'system' && !!window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var root = document.documentElement;
    if (dark) root.classList.add('dark');
    root.setAttribute('data-theme', theme);
    if (/^\/app(\/|$)/.test(location.pathname)) {
      var look = JSON.parse(localStorage.getItem('dd_look') || '{}') || {};
      var word = /^[a-z]{1,12}$/;
      if (word.test(look.accent) && look.accent !== 'teal') root.setAttribute('data-accent', look.accent);
      if (word.test(look.appBackground) && look.appBackground !== 'glow') root.setAttribute('data-bg', look.appBackground);
      if (word.test(look.textSize) && look.textSize !== 'default') root.setAttribute('data-size', look.textSize);
      if (look.reduceMotion === true) root.setAttribute('data-motion', 'reduce');
    }
  } catch (e) {
    // Storage blocked: the app applies the theme once it loads.
  }
})();
