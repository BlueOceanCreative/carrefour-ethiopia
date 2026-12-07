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

## Contact form

The browser posts to `PUBLIC_CONTACT_ENDPOINT` (default `/api/submit.php`). The PHP handler is in `server/contact` and must be deployed beside the static site, not deleted when `dist/` is uploaded. Copy `config.example.php` to `config.php` outside git and install PHPMailer with Composer in that folder.

## Staging

`PUBLIC_STAGING` defaults to staging. Staging sends `noindex` and does not emit a sitemap. Set `PUBLIC_STAGING=false` only for an approved production release.
