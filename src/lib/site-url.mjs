export const DEFAULT_SITE_URL = "https://carrefour.blueoceancreatives.com";

export function publicSiteUrl() {
  const configured = process.env.PUBLIC_URL?.trim();
  return (configured || DEFAULT_SITE_URL).replace(/\/+$/, "");
}
