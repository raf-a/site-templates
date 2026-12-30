customElements.define('site-header', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    const root = document.documentElement;
    const mega = this.querySelector('.mega'), scrim = this.querySelector('.scrim'), btn = this.querySelector('[data-mega]');
    let t;
    const open = v => { mega.classList.toggle('open', v); scrim.classList.toggle('on', v); btn.setAttribute('aria-expanded', v); };
    btn.addEventListener('click', () => open(!mega.classList.contains('open')));
    btn.addEventListener('mouseenter', () => { clearTimeout(t); open(true); });
    [btn, mega].forEach(el => el.addEventListener('mouseleave', () => { t = setTimeout(() => open(false), 220); }));
    mega.addEventListener('mouseenter', () => clearTimeout(t));
    scrim.addEventListener('click', () => open(false));

    const mnav = this.querySelector('.mnav'), bb = this.querySelector('[data-burger]');
    bb.addEventListener('click', () => { const o = !mnav.classList.contains('open'); mnav.classList.toggle('open', o); bb.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; });

    const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    this.querySelector('[data-theme-btn]').addEventListener('click', () => {
      root.dataset.theme = isDark() ? 'light' : 'dark';
      try { localStorage.setItem('site-theme', root.dataset.theme); } catch (e) {}
    });
  }
});
