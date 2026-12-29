// Front end only: send the address to your mailing-list service here, then thank the visitor.
customElements.define('newsletter-form', class extends HTMLElement {
  connectedCallback() {
    const form = this.querySelector('form');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const thanks = document.createElement('span');
      thanks.textContent = this.getAttribute('thanks');
      form.replaceChildren(thanks);
    });
  }
});
