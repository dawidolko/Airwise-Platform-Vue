/*
 * Sets the theme before the first paint: the stored choice, or the system
 * preference when there is none, so the page never flashes the wrong theme.
 * It is a separate file so the Content-Security-Policy needs no inline script.
 */

(function () {
  var theme = null;
  try {
    theme = localStorage.getItem('airwise-theme');
  } catch {
    theme = null;
  }
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = theme;
})();
