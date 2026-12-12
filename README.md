# PlateUp

Weeknight dinner decider: save what's in your kitchen, pick a mood (Quick, Healthy, Comfort, Keto, Budget) and swipe to tonight's dinner.

© 2026 Ravi Kant Bhagat · Firstbeam Labs. All rights reserved. See `LICENSE.txt`.

## Live
- App: https://plateup-three.vercel.app
- Admin dashboard: https://plateup-three.vercel.app/admin.html (owner account only)

## Stack
- Static single-page app (`index.html`), installable as a PWA (`manifest.json`, `sw.js`)
- Hosting: Vercel (`vercel.json` sets security headers; `api/geo.js` returns approximate visitor location)
- Database + sign-in: Supabase (project `plateup`, Mumbai). Schema, row-level security and recipe data are managed as Supabase migrations.

## Files
| File | What it is |
|---|---|
| `index.html` | The app |
| `admin.html` | Owner dashboard (users, locations) |
| `api/geo.js` | Vercel function: approximate city/country |
| `privacy.html`, `terms.html` | Legal pages |
| `sw.js`, `manifest.json`, `icon-*.png` | Install-as-app (PWA) |
| `vercel.json` | Security headers |
