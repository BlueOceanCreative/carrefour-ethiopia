// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { publicSiteUrl } from "./src/lib/site-url.mjs";

const site = publicSiteUrl();
const isProduction = process.env.VERCEL_ENV === "production";

export default defineConfig({
  site,
  output: "static",
  trailingSlash: "always",
  integrations: [react(), ...(isProduction ? [sitemap()] : [])],
  vite: {
    plugins: [tailwindcss()],
    define: {
      "import.meta.env.VERCEL_ENV": JSON.stringify(process.env.VERCEL_ENV ?? ""),
    },
  },
  i18n: {
    defaultLocale: "en",
    locales: ["en", "am"],
    routing: {
      prefixDefaultLocale: true,
    },
  },
  redirects: {
    "/": "/en/",
    "/en/suppliers": "/en/contact/?topic=partnership",
    "/am/suppliers": "/am/contact/?topic=partnership",
    "/en/careers": "/en/contact/?topic=partnership",
    "/am/careers": "/am/contact/?topic=partnership",
    "/en/offers": "/en/",
    "/am/offers": "/am/",
    "/en/ranges": "/en/",
    "/am/ranges": "/am/",
    "/en/ranges/produce": "/en/",
    "/am/ranges/produce": "/am/",
    "/en/ranges/bakery": "/en/",
    "/am/ranges/bakery": "/am/",
    "/en/ranges/dairy": "/en/",
    "/am/ranges/dairy": "/am/",
    "/en/ranges/meat": "/en/",
    "/am/ranges/meat": "/am/",
    "/en/ranges/grocery": "/en/",
    "/am/ranges/grocery": "/am/",
    "/en/ranges/household": "/en/",
    "/am/ranges/household": "/am/",
  },
  image: {
    layout: "constrained",
  },
});
