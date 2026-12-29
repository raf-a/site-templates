// Loaded in the head: the theme the visitor chose is there before the page is drawn.
(() => {
  const root = document.documentElement;
  try { const theme = localStorage.getItem('site-theme'); if (theme) root.dataset.theme = theme; } catch (e) {}
  // the header gets a shadow once the page scrolls
  const onScroll = () => root.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('DOMContentLoaded', onScroll);
})();
