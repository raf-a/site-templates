// One word at a time is highlighted.
customElements.define('word-statement', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    const w = [...this.querySelector('.kw').children]; let k = 0;
    if (!w.length) return;
    w[0].classList.add('on');
    setInterval(() => { w[k].classList.remove('on'); k = (k + 1) % w.length; w[k].classList.add('on'); }, 2000);
  }
});
