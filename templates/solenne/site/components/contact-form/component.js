// Front end only: checks the fields, sends nothing and shows the thank-you line.
customElements.define('contact-form', class extends HTMLElement {
  connectedCallback() {
    const f = this.querySelector('form');
    f.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      f.querySelectorAll('[required]').forEach(el => { const bad = !el.value.trim(); el.closest('.field').classList.toggle('missing', bad); if (bad) ok = false; });
      // Send new FormData(f) to your form service here with fetch, then show the thank-you line
      if (ok) f.classList.add('sent');
    });
  }
});
