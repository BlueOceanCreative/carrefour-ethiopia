# Handover

Carrefour Ethiopia is a static Astro site. Blue Ocean Creatives maintains content in Git.

## What is live in the build

- English and Amharic pages for home, stores, store details, offers, about, suppliers, careers, contact, FAQ, privacy, terms, and a bilingual 404.
- Three homepage concepts under `/en/concepts/` and `/am/concepts/`. The public homepage is the lifestyle concept.
- Proposed Addis Ababa branches from the brief, labelled pending. No addresses, hours, phones, or map pins were invented.
- Offers page is an empty state. Prices are not shown.
- News, announcements, and job listing pages are not built.
- Contact form posts to `/api/submit.php` and only confirms success when that endpoint says the message was accepted.

## Do not publish yet

- Official logo SVG and brand guidelines are still outstanding. The site uses the supplied raster logo.
- The exterior and interior photographs are international Carrefour stores. Captions say so. They are not Ethiopian branches.
- Privacy and terms are drafts (`legal.privacyApproved` and `legal.termsApproved` are false).
- Staging is the default: `noindex`, no sitemap, analytics off.

## Deploy

Upload `dist/` to the site root. Deploy `server/contact` separately to `/api/` so a frontend upload does not delete `submit.php`. Install PHPMailer there and copy `config.example.php` to an untracked `config.php`.
