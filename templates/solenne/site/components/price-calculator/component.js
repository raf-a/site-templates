// Price divided by hours, as the sliders move.
customElements.define('price-calculator', class extends HTMLElement {
  connectedCallback() {
    const [p, h] = this.querySelectorAll('input'), sign = this.getAttribute('currency') || '$';
    const up = () => {
      this.querySelector('[data-price]').textContent = sign + (+p.value).toLocaleString('en-US');
      this.querySelector('[data-hours]').textContent = h.value;
      this.querySelector('[data-result]').textContent = sign + (p.value / h.value).toFixed(2);
    };
    p.oninput = h.oninput = up; up();
  }
});
