customElements.define('current-year', class extends HTMLElement {
  connectedCallback() { this.firstElementChild.textContent = `${this.getAttribute('before')} ${new Date().getFullYear()}`; }
});
