// The words rise into place when the page opens, unless the visitor asked for less motion.
customElements.define('home-hero', class extends HTMLElement {
  connectedCallback() {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) this.querySelector('.hero-copy').classList.add('reveal');
  }
});
