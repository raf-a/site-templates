// Shows the items of a list that have the word of the chosen chip in their data-<key>. Several bars can filter the same list.
customElements.define('filter-chips', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    const target = this.getAttribute('target');
    this.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      this.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      const bars = [...document.querySelectorAll('filter-chips')].filter(x => x.getAttribute('target') === target);
      [...document.querySelector(target).children].forEach(it => {
        const show = bars.every(bar => {
          const f = bar.querySelector('button.on')?.dataset.f || 'all';
          return f === 'all' || (it.dataset[bar.getAttribute('key') || 'tags'] || '').toLowerCase().split(' ').includes(f);
        });
        it.style.display = show ? '' : 'none';
      });
    });
  }
});
