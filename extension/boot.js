// Runs in <head> before the page paints: applies the look this browser last saw on the DispatchDesk account
// (theme and accent color from Settings, Appearance), so the popup, call panel and settings page match the app.
// theme.js keeps the saved look up to date. No look saved yet: the device theme and the teal accent.
(function () {
  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var ACCENTS = ['blue', 'violet', 'pink', 'orange', 'green'];
  function apply() {
    var look = {};
    try { look = JSON.parse(localStorage.getItem('dd_look') || '{}') || {}; } catch (e) { /* keep defaults */ }
    var theme = look.theme === 'light' || look.theme === 'dark' ? look.theme : 'system';
    var dark = theme === 'dark' || (theme === 'system' && !!mq && mq.matches);
    root.setAttribute('data-mode', dark ? 'dark' : 'light');
    if (ACCENTS.indexOf(look.accent) >= 0) root.setAttribute('data-accent', look.accent);
    else root.removeAttribute('data-accent');
  }
  apply();
  if (mq && mq.addEventListener) mq.addEventListener('change', apply);
  window.ddApplyLook = apply;
})();
