// Counts the objects, so that the number is right when one is added.
customElements.define('object-list', class extends HTMLElement {
  connectedCallback() {
    const n = this.querySelector('.pgrid').children.length;
    this.querySelector('.count').textContent = `${n} ${this.getAttribute(n === 1 ? 'one' : 'many')}`;
  }
});
