// Front end only: checks the fields, sends nothing and shows the thank-you screen.
// ?set= (a project or product code) or ?list= (codes with commas) in the address fills the line "Starting from".
customElements.define('enquiry-form', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    const chip = this.querySelector('.setchip'), field = this.querySelector('[name=set]'), f = this.querySelector('form');
    const q = new URLSearchParams(location.search);
    const set = q.get('set') || (q.get('list') ? this.getAttribute('order-list') + ' ' + q.get('list').split(',').join(', ') : '');
    if (set) { chip.querySelector('b').textContent = set; chip.classList.add('on'); field.value = set; }
    chip.querySelector('button').onclick = () => { chip.classList.remove('on'); field.value = ''; };
    const files = f.querySelector('[type=file]');
    files.onchange = () => { files.nextElementSibling.textContent = files.files.length + ' ' + this.getAttribute('files-added'); };
    f.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      f.querySelectorAll('[required]').forEach(el => {
        const bad = el.type === 'radio' ? !f.querySelector(`[name="${el.name}"]:checked`) : !el.value.trim() || (el.type === 'email' && !/^\S+@\S+\.\S+$/.test(el.value));
        el.closest('.field').classList.toggle('missing', bad);
        if (bad) ok = false;
      });
      if (!ok) return;
      // Send new FormData(f) to your form service here with fetch, then show the thank-you screen
      this.querySelector('.q').classList.add('sent');
      scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
});
