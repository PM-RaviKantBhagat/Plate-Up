# PlateUp

Meal planner for breakfast, lunch and dinner: pick a goal (Quick, Healthy, Comfort, Keto, Budget), get meal ideas from what's in your kitchen or a shopping list for what to buy, then cook step by step.

© 2026 Ravi Kant Bhagat · Firstbeam Labs. All rights reserved. See `LICENSE.txt`.

## Live
- App: https://plateup.online (also https://plateup-three.vercel.app)
- Admin dashboard: https://plateup.online/admin.html (owner account only)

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
