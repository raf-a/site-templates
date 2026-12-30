// The cross goes back to where the visitor came from, or to the home page.
customElements.define('minimal-header', class extends HTMLElement {
  connectedCallback() {
    this.querySelector('[data-back]').addEventListener('click', e => { if (history.length > 1) { e.preventDefault(); history.back(); } });
  }
});
