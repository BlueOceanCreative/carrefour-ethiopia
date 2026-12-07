import { am } from "@/i18n/am";
import { en, type Dictionary } from "@/i18n/en";

export const locales = ["en", "am"] as const;
export type Locale = (typeof locales)[number];

const dictionaries: Record<Locale, Dictionary> = { en, am };

export function isLocale(value: string | undefined): value is Locale {
  return value === "en" || value === "am";
}

export function getDict(lang: Locale): Dictionary {
  return dictionaries[lang];
}

export function localePath(lang: Locale, path = "/"): string {
  if (path === "/" || path === "") return `/${lang}/`;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const [pathname, hash] = normalized.split("#");
  const withSlash = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return `/${lang}${withSlash}${hash ? `#${hash}` : ""}`;
}

export function swapLocale(pathname: string, target: Locale): string {
  if (/^\/(en|am)(\/|$)/.test(pathname)) {
    return pathname.replace(/^\/(en|am)(?=\/|$)/, `/${target}`);
  }
  return `/${target}/`;
}

export function text(value: { en: string; am: string }, lang: Locale): string {
  return value[lang];
}
