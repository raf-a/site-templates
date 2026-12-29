// Facts for search engines (schema.org), from the details of the site.
customElements.define('structured-data', class extends HTMLElement {
  connectedCallback() {
    if (this.querySelector('script')) return;
    const get = k => this.getAttribute(k) || undefined;
    const name = get('name'), url = location.origin, here = location.href.split(/[?#]/)[0];
    const brand = { '@type': 'Brand', name };
    const organization = { '@type': 'Organization', name, legalName: get('legal-name'), url, email: get('email'), telephone: get('phone'),
      address: { '@type': 'PostalAddress', streetAddress: get('street'), addressLocality: get('city') } };
    const description = document.querySelector('meta[name=description]')?.content;
    const picture = document.querySelector('main img')?.src;
    const data = {
      organization: () => organization,
      about: () => ({ '@type': 'AboutPage', name: document.title, url: here, mainEntity: organization }),
      contact: () => ({ '@type': 'ContactPage', name: document.title, mainEntity: organization }),
      gallery: () => ({ '@type': 'CollectionPage', name: document.title, about: description, url: here }),
      candle: () => ({ '@type': 'Product', name: document.title, brand, manufacturer: organization, description, image: picture }),
      scents: () => ({ '@type': 'ItemList', name: document.title, itemListElement: [...document.querySelectorAll('main .pcard')].map((card, i) => ({ '@type': 'ListItem', position: i + 1,
        item: { '@type': 'Product', name: card.querySelector('.nm span').textContent, sku: card.querySelector('code').textContent, brand } })) }),
    }[get('kind')];
    if (!data) return;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', ...data() });
    this.append(script);
  }
});
