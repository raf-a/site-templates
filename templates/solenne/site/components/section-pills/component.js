// The pill of the section on screen is dark, and the bar scrolls sideways to keep it in view.
customElements.define('section-pills', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    const bar = this.querySelector('.in');
    const links = [...this.querySelectorAll('a[href^="#"]')];
    const secs = links.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
    const spy = () => {
      let cur = secs[0];
      secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.35) cur = s; });
      links.forEach(a => {
        const on = !!cur && a.getAttribute('href') === '#' + cur.id;
        if (on === a.classList.contains('on')) return;
        a.classList.toggle('on', on);
        // scrollIntoView would also move the page
        const pill = a.getBoundingClientRect(), view = bar.getBoundingClientRect();
        if (on && (pill.left < view.left || pill.right > view.right)) bar.scrollBy({ left: getComputedStyle(this).direction === 'rtl' ? pill.right - view.right + 16 : pill.left - view.left - 16, behavior: 'smooth' });
      });
    };
    addEventListener('scroll', () => requestAnimationFrame(spy), { passive: true });
  }
});
