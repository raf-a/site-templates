// Four filters that work together, and the number of projects they leave.
customElements.define('project-browser', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    const sel = { type: '', space: '', size: '', collection: '' };
    const cards = [...this.querySelectorAll('.pj')], groups = [...this.querySelectorAll('.opts')];
    const count = this.querySelector('.count'), rules = new Intl.PluralRules(count.closest('[lang]')?.lang || 'en');
    const apply = () => {
      let n = 0;
      cards.forEach(c => { const ok = Object.entries(sel).every(([k, v]) => !v || (c.dataset[k] || '').split(' + ').includes(v)); c.style.display = ok ? '' : 'none'; if (ok) n++; });
      count.textContent = (count.getAttribute(`data-plural-${rules.select(n)}`) ?? count.getAttribute('data-plural-other')).replace('#', n);
      this.querySelector('.none').style.display = n ? 'none' : 'block';
    };
    groups.forEach(g => g.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      sel[g.dataset.k] = b.dataset.v || '';
      g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      apply();
    }));
    this.querySelector('.reset').onclick = () => { Object.keys(sel).forEach(k => sel[k] = ''); groups.forEach(g => g.querySelectorAll('button').forEach((x, i) => x.classList.toggle('on', i === 0))); apply(); };
    apply();
  }
});
