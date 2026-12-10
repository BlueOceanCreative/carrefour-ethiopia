import type { APIRoute } from "astro";
import { isStaging } from "@/lib/utils";

export const GET: APIRoute = ({ site }) => {
  const staging = isStaging();
  const body = staging
    ? "User-agent: *\nDisallow: /\n"
    : `User-agent: *\nAllow: /\nSitemap: ${site ?? ""}sitemap-index.xml\n`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
