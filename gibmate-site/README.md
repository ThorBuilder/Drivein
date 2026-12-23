# GibMate website

A static site: no build step, no dependencies. Open it through any web server, e.g. `python3 -m http.server` in this folder, then http://localhost:8000.

- `index.html`: page text
- `css/style.css`: brand colours, type and layout
- `js/data.js`: contact details, trades, areas and listings. **Most edits happen here.**
- `js/app.js`: search, filters, shortlist, messages, listing builder
- `img/`: logos, photographs (from the portfolio) and the Rock illustration (from the Facebook cover)

## How businesses join

1. They build a listing on the site and email it, with photos, to `CONFIG.email`.
2. Check the business, its phone number and that the photos are theirs.
3. Add it to `LISTINGS` in `js/data.js` and send them the listing to approve.
4. Once they approve, send the monthly payment link for their plan. No more than three Premium businesses per trade.

## Before launch

1. Applications go to `CONFIG.email` in `js/data.js`. Change it there if the address changes. `CONFIG.whatsapp` is optional and only used for reports.
2. Replace the sample listings with businesses that have given permission. Set `sample: false` and add `phone` and `whatsapp` (digits only, with country code), then remove the sample note in `index.html`.
3. Set `CONFIG.legalName` and `CONFIG.address`, which complete the policy page (`#policy`). Have a Gibraltar lawyer check the policy, and keep it true: update it if you add analytics, accounts, reviews or a new supplier.
4. Payments, business logins, customer reviews and live statistics need a backend. They aren't part of this site yet.
