// A preview in the browser: shows the fee of the chosen appointment and a summary. It sends nothing.
// The sentences are settings of the component; [fee], [minutes], [appointment], [date] and [time] are filled in here.
customElements.define('booking-form', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    const find = q => this.querySelector(q);
    const form = find('form'), service = find('#service'), date = find('#date'), time = find('#time'), summary = find('.form-summary'), result = find('.form-result');
    const fill = (text, values) => text.replace(/\[(\w+)\]/g, (all, key) => values[key] ?? all);
    const now = new Date();
    date.min = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
    service.addEventListener('change', () => {
      const { fee, mins } = service.selectedOptions[0].dataset;
      summary.textContent = fee ? fill(this.getAttribute('chosen'), { fee, minutes: mins }) : this.getAttribute('hint');
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      // To take real bookings, send the fields to your booking service here, then show the sentence.
      result.textContent = fill(this.getAttribute('done'), { appointment: service.value, date: date.value, time: time.value });
      result.hidden = false;
    });
  }
});
