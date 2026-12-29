// A preview in the browser: it sends nothing. The sentence it shows is a setting of the component.
customElements.define('contact-form', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    const form = this.querySelector('form'), result = this.querySelector('.form-result');
    form.addEventListener('submit', e => {
      e.preventDefault();
      // To take real messages, send new FormData(form) to your form service here, then show the sentence. The fields need a name first.
      result.textContent = this.getAttribute('done');
      result.hidden = false;
    });
  }
});
