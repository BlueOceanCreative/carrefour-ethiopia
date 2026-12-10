# Carrefour Ethiopia

Bilingual marketing website for Carrefour Ethiopia, built by Blue Ocean Creatives.

Astro, TypeScript, Tailwind CSS v4, and small React islands. There is no shop, account system, or database.

## Commands

```bash
npm ci
npm run validate:content
npm run dev
npm run build
npm run preview
```

English lives at `/en/` and Amharic at `/am/`. The language switch keeps the current page.

Homepage concepts for management review:

- `/en/concepts/corporate/`
- `/en/concepts/lifestyle/`
- `/en/concepts/minimal/`

The public homepage uses the lifestyle direction. Concept routes are `noindex`.

## Content

Store, offer, category, and site data are JSON files in `src/data`. UI copy is in `src/i18n`. Offers without a current validity window stay hidden. Prices are not rendered.

News, announcement, and job listing pages are intentionally absent until approved content exists.

## Deploy

The site builds on Vercel with no environment variables. `PUBLIC_URL` is optional and, when set, is the origin used for canonical URLs, Open Graph metadata and the sitemap. Without it, those links use `https://carrefour.blueoceancreatives.com`.

Vercel sets `VERCEL_ENV`. A production deployment is indexed and includes a sitemap. Preview deployments and local builds send `noindex` and omit the sitemap.

Email, SMTP, Turnstile and the contact inbox are not part of this deploy. The contact form remains on the page and posts to `/api/submit.php`.
