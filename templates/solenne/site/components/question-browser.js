// Search in the questions and answers, and the same questions for search engines (schema.org FAQPage).
customElements.define('question-browser', class extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    const items = [...this.querySelectorAll('details')];
    const ld = document.createElement('script'); ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(d => ({ '@type': 'Question', name: d.querySelector('summary').textContent, acceptedAnswer: { '@type': 'Answer', text: d.querySelector('.ans').textContent } })) });
    document.head.append(ld);
    this.querySelector('.search input').addEventListener('input', e => {
      const v = e.target.value.trim().toLowerCase(); let n = 0;
      this.querySelectorAll('.grp').forEach(grp => {
        let any = 0;
        grp.querySelectorAll('details').forEach(d => { const hit = !v || d.textContent.toLowerCase().includes(v); d.style.display = hit ? '' : 'none'; if (hit) any++; if (v && hit) d.open = true; });
        grp.style.display = any ? '' : 'none'; n += any;
      });
      this.querySelector('.empty').style.display = n ? 'none' : 'block';
    });
  }
});
