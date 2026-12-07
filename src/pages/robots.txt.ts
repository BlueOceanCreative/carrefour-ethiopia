import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) => {
  const staging = import.meta.env.PUBLIC_STAGING !== "false";
  const body = staging
    ? "User-agent: *\nDisallow: /\n"
    : `User-agent: *\nAllow: /\nSitemap: ${site ?? ""}sitemap-index.xml\n`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
