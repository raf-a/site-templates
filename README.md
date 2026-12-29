# Site templates

The templates that the site builder offers for a new site. Each one is a plain folder: HTML, CSS and JSON, no build step.

- `index.json`: what the gallery of the app reads. Generated.
- `templates/<name>/site/`: the site itself, copied into the new folder.
- `templates/<name>/LICENSE` and `CREDITS.md`: the license of the design, and where the design, the pictures and the fonts come from. They are copied with the site.
- `templates/<name>/template.json`: the name, category, description, author, license and origin.
- `templates/<name>/files.json`, `preview.webp`, `phone.webp`, `page.webp`: the list of files and the pictures. Generated.

Each template has the license of its original. Some are MIT, others GPL. There is no license for the repository as a whole.
