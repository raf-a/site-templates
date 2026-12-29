customElements.define('scene-rail', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    const r = this.querySelector('.rail');
    // the arrows step one card at a time
    this.querySelectorAll('[data-rail]').forEach(b => b.addEventListener('click', () => {
      const cards = [...r.children], pad = parseFloat(getComputedStyle(r).paddingLeft) || 0;
      const edge = r.getBoundingClientRect().left + pad;
      const cur = Math.max(0, cards.findIndex(c => c.getBoundingClientRect().left >= edge - 4));
      const next = cards[Math.max(0, Math.min(cards.length - 1, cur + (+b.dataset.rail)))];
      r.scrollTo({ left: r.scrollLeft + next.getBoundingClientRect().left - edge, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }));
    // drag to scroll
    let down = false, x0, s0, moved;
    r.addEventListener('dragstart', e => e.preventDefault()); // else the browser drags the picture or its link and the rail stops
    r.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = r.scrollLeft; r.classList.add('drag'); });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) moved = true; r.scrollLeft = s0 - dx; });
    addEventListener('pointerup', () => { down = false; r.classList.remove('drag'); });
    r.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  }
});
