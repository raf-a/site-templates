// Shows every group of the catalog as candles or as diffusers. The version for diffusers waits in a <template>.
customElements.define('format-switch', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    const views = [...document.querySelectorAll('[data-formats]')].map(box => {
      const candle = document.createElement('template');
      const diffuser = box.querySelector('template');
      candle.content.append(...[...box.children].filter(x => x !== diffuser).map(x => x.cloneNode(true)));
      return { box, candle, diffuser };
    });
    const stagger = () => document.querySelectorAll('[data-formats] .pcard').forEach((card, i) => { card.style.transitionDelay = (i % 4) * 0.07 + 's'; });
    this.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      this.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      views.forEach(v => v.box.replaceChildren(document.importNode(v[b.dataset.f].content, true)));
      stagger();
    });
    stagger();
  }
});
