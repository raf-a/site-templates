// Full-width slides that move left and right in a seamless loop, by themselves, with the buttons, the arrow keys, a swipe or a drag.
customElements.define('hero-carousel', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    const c = this.querySelector('.hero');
    const track = c.querySelector('.track'), real = [...track.children], n = real.length;
    if (!n) return;
    const turn = getComputedStyle(this).direction === 'rtl' ? -1 : 1; // right to left, the next slide comes from the left
    const dur = +(this.getAttribute('interval') || 6000);
    c.style.setProperty('--dur', dur + 'ms');
    // clones at both ends make the loop seamless
    const head = real[n - 1].cloneNode(true), tail = real[0].cloneNode(true);
    [head, tail].forEach(x => {
      x.setAttribute('aria-hidden', 'true'); x.querySelectorAll('a').forEach(a => a.tabIndex = -1);
      // keep one H1 on the page: headings inside the copies become plain divs
      x.querySelectorAll('h1').forEach(h => { const d = document.createElement('div'); d.className = h.className; d.innerHTML = h.innerHTML; h.replaceWith(d); });
    });
    track.prepend(head); track.append(tail);
    let pos = 1, timer, dragX = null, dx = 0, moved = false;
    const dots = c.querySelector('.dots');
    real.forEach((_, k) => { const b = document.createElement('button'); b.setAttribute('aria-label', 'Slide ' + (k + 1)); b.onclick = () => to(k + 1); dots.append(b); });
    const place = (animate, off = 0) => {
      track.classList.toggle('dragging', !animate);
      track.style.transform = `translate3d(${-pos * c.clientWidth * turn + off}px,0,0)`;
    };
    const mark = () => {
      const k = (pos - 1 + n) % n;
      [...dots.children].forEach(d => d.classList.remove('on'));
      void dots.offsetWidth; // restart the progress line
      dots.children[k].classList.add('on');
    };
    const restart = () => { clearTimeout(timer); if (!c.classList.contains('hold')) timer = setTimeout(() => to(pos + 1), dur); };
    // after sliding onto a clone, jump to the real slide it copies (transitionend, with a timer as backup)
    let fix;
    const normalize = () => { clearTimeout(fix); if (pos === 0) { pos = n; place(false); } else if (pos === n + 1) { pos = 1; place(false); } };
    const to = p => { pos = Math.max(0, Math.min(n + 1, p)); place(true); mark(); restart(); clearTimeout(fix); fix = setTimeout(normalize, 950); };
    track.addEventListener('transitionend', e => { if (e.target === track) normalize(); });
    c.querySelector('[data-prev]').addEventListener('click', () => to(pos - 1));
    c.querySelector('[data-next]').addEventListener('click', () => to(pos + 1));
    // pause while hovered or the tab is hidden
    const hold = v => { c.classList.toggle('hold', v); restart(); };
    c.addEventListener('mouseenter', () => hold(true));
    c.addEventListener('mouseleave', () => hold(false));
    document.addEventListener('visibilitychange', () => hold(document.hidden));
    // drag / swipe
    track.addEventListener('pointerdown', e => { if (e.button !== 0) return; dragX = e.clientX; dx = 0; moved = false; clearTimeout(timer); });
    addEventListener('pointermove', e => { if (dragX === null) return; dx = e.clientX - dragX; if (Math.abs(dx) > 6) moved = true; if (moved) place(false, dx); });
    addEventListener('pointerup', () => {
      if (dragX === null) return; dragX = null;
      if (!moved) { restart(); return; }
      to(Math.abs(dx) > c.clientWidth * 0.12 ? pos + (dx * turn < 0 ? 1 : -1) : pos);
    });
    track.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    c.tabIndex = 0;
    c.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') to(pos - turn); if (e.key === 'ArrowRight') to(pos + turn); });
    addEventListener('resize', () => place(false));
    place(false); mark(); restart();
  }
});
