# GibMate website

A static site: no build step, no dependencies. Open it through any web server, e.g. `python3 -m http.server` in this folder, then http://localhost:8000.

- `index.html`: page text
- `css/style.css`: brand colours, type and layout
- `js/data.js`: contact details, trades, areas and listings. **Most edits happen here.**
- `js/app.js`: search, filters, shortlist, messages, listing builder
- `img/`: logos, photographs (from the portfolio) and the Rock illustration (from the Facebook cover)

## Before launch

1. Set `CONFIG.email` and `CONFIG.whatsapp` in `js/data.js`. Until then, applications and reports can only be copied, not sent.
2. Replace the sample listings with businesses that have given permission. Set `sample: false` and add `phone` and `whatsapp` (digits only, with country code), then remove the sample note in `index.html`.
3. Add a privacy policy and terms.
4. Payments, business logins, customer reviews and live statistics need a backend. They aren't part of this site yet.
