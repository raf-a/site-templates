// The menu of small screens: opens with its button, closes with it or with Escape.
customElements.define('site-header', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    const menu = this.querySelector('.menu-toggle'), nav = this.querySelector('nav');
    menu.addEventListener('click', () => {
      const open = menu.getAttribute('aria-expanded') === 'true';
      menu.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('open', !open);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        menu.setAttribute('aria-expanded', 'false');
        menu.focus();
      }
    });
  }
});
