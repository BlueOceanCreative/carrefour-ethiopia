// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

const site = process.env.SITE_URL ?? "https://carrefour.blueoceancreatives.com";
const isStaging = process.env.PUBLIC_STAGING !== "false";

export default defineConfig({
  site,
  output: "static",
  trailingSlash: "always",
  integrations: [react(), ...(isStaging ? [] : [sitemap()])],
  vite: {
    plugins: [tailwindcss()],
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
  },
  image: {
    layout: "constrained",
  },
});
