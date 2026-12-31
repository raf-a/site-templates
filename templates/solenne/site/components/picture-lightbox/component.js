// Opens the pictures marked with data-lightbox="caption", those on screen after a filter, one after the other.
customElements.define('picture-lightbox', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    const lb = this.querySelector('.lb'), items = [...document.querySelectorAll('[data-lightbox]')];
    const img = document.createElement('img');
    img.alt = '';
    let k = 0;
    const vis = () => items.filter(x => x.offsetParent !== null);
    const show = j => { const v = vis(); k = (j + v.length) % v.length; const it = v[k]; img.src = (it.matches('img') ? it : it.querySelector('img')).src; lb.querySelector('.cap').textContent = it.dataset.lightbox || ''; };
    items.forEach(it => it.addEventListener('click', e => { if (e.target.closest('a[href]')) return; e.preventDefault(); show(vis().indexOf(it)); if (!img.isConnected) { lb.prepend(img); img.offsetWidth; /* so that it grows the first time too */ } lb.classList.add('open'); }));
    lb.querySelector('.x').onclick = () => lb.classList.remove('open');
    lb.querySelector('.pv').onclick = () => show(k - 1);
    lb.querySelector('.nx').onclick = () => show(k + 1);
    lb.addEventListener('click', e => { if (e.target === lb) lb.classList.remove('open'); });
    addEventListener('keydown', e => { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') lb.classList.remove('open'); const turn = getComputedStyle(this).direction === 'rtl' ? -1 : 1; if (e.key === 'ArrowLeft') show(k - turn); if (e.key === 'ArrowRight') show(k + turn); });
  }
});
