import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const root = dirname(fileURLToPath(import.meta.url));
const TIMEZONE = "Africa/Addis_Ababa";

const localized = z.object({
  en: z.string().trim().min(1),
  am: z.string().trim().min(1),
});

const storeSchema = z
  .object({
    id: z.string().trim().min(1),
    slug: z.string().trim().regex(/^[a-z0-9-]+$/),
    name: localized,
    city: localized,
    citySlug: z.string().trim().regex(/^[a-z0-9-]+$/),
    status: z.enum(["open", "coming_soon", "temporarily_closed"]),
    verified: z.boolean(),
    published: z.boolean(),
    address: localized.nullable(),
    phone: z.string().trim().min(3).nullable(),
    latitude: z.number().gte(-90).lte(90).nullable(),
    longitude: z.number().gte(-180).lte(180).nullable(),
    openingDate: z.string().date().nullable(),
    openingHours: z.unknown().nullable(),
    services: z.array(localized),
    images: z.array(z.string().min(1)),
  })
  .superRefine((store, ctx) => {
    const hasLat = store.latitude !== null;
    const hasLng = store.longitude !== null;
    if (hasLat !== hasLng) {
      ctx.addIssue({
        code: "custom",
        message: `${store.id} needs both coordinates or neither`,
      });
    }
    if (store.published && store.status === "open" && !store.verified) {
      ctx.addIssue({
        code: "custom",
        message: `${store.id} cannot be listed as open before it is verified`,
      });
    }
    if (store.status === "open" && !store.address) {
      ctx.addIssue({
        code: "custom",
        message: `${store.id} is open without a confirmed address`,
      });
    }
  });

const categorySchema = z.object({
  id: z.string().min(1),
  name: localized,
  summary: localized,
});

const offerSchema = z
  .object({
    id: z.string().min(1),
    title: localized,
    image: z.string().nullable(),
    validFrom: z.string().date().nullable(),
    validTo: z.string().date().nullable(),
    storeIds: z.array(z.string()),
    allStores: z.boolean(),
    published: z.boolean(),
  })
  .superRefine((offer, ctx) => {
    if (offer.validFrom && offer.validTo && offer.validTo < offer.validFrom) {
      ctx.addIssue({
        code: "custom",
        message: `${offer.id} expires before it starts`,
      });
    }
  });

const articleSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]+$/),
  date: z.string().date(),
  publishAt: z.string().date(),
  image: z.enum(["signing", "speakers"]),
  title: localized,
  summary: localized,
  body: z.object({
    en: z.array(z.string().trim().min(1)).min(1),
    am: z.array(z.string().trim().min(1)).min(1),
  }),
});

const siteSchema = z.object({
  siteName: z.string().min(1),
  defaultLanguage: z.enum(["en", "am"]),
  timezone: z.literal("Africa/Addis_Ababa"),
  partnership: localized,
  customerService: z.object({
    phone: z.string().nullable(),
    email: z.string().nullable(),
    company: localized.nullable(),
    address: localized.nullable(),
    tin: z.string().trim().min(1).nullable(),
  }),
  social: z.object({
    facebook: z.string().url().nullable(),
    instagram: z.string().url().nullable(),
    tiktok: z.string().url().nullable(),
    youtube: z.string().url().nullable(),
    linkedin: z.string().url().nullable(),
  }),
  legal: z.object({
    privacyApproved: z.boolean(),
    termsApproved: z.boolean(),
  }),
});

function readJson(name) {
  return JSON.parse(readFileSync(join(root, name), "utf8"));
}

function unique(values, label) {
  const seen = new Set();
  for (const value of values) {
    if (seen.has(value)) {
      throw new Error(`Duplicate ${label}: ${value}`);
    }
    seen.add(value);
  }
}

export function zonedDate(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
      .formatToParts(now)
      .map((part) => [part.type, part.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function isOfferActive(offer, now = new Date()) {
  if (!offer.published || !offer.validFrom || !offer.validTo) return false;
  const today = zonedDate(now);
  return offer.validFrom <= today && today <= offer.validTo;
}

export function parseStores(data) {
  const stores = z.array(storeSchema).parse(data);
  unique(stores.map((store) => store.id), "store id");
  unique(stores.map((store) => store.slug), "store slug");
  return stores;
}

export function parseCategories(data) {
  const categories = z.array(categorySchema).parse(data);
  unique(categories.map((category) => category.id), "category id");
  return categories;
}

export function parseOffers(data, stores) {
  const offers = z.array(offerSchema).parse(data);
  unique(offers.map((offer) => offer.id), "offer id");
  const storeIds = new Set(stores.map((store) => store.id));
  for (const offer of offers) {
    for (const storeId of offer.storeIds) {
      if (!storeIds.has(storeId)) {
        throw new Error(`Offer ${offer.id} references unknown store ${storeId}`);
      }
    }
  }
  return offers;
}

export function parseNews(data) {
  const articles = z.array(articleSchema).parse(data);
  unique(articles.map((article) => article.slug), "news slug");
  return articles;
}

export function parseSite(data) {
  return siteSchema.parse(data);
}

export function loadStores() {
  return parseStores(readJson("stores.json"));
}

export function loadCategories() {
  return parseCategories(readJson("categories.json"));
}

export function loadOffers() {
  return parseOffers(readJson("offers.json"), loadStores());
}

export function activeOffers(now = new Date()) {
  return loadOffers().filter((offer) => isOfferActive(offer, now));
}

export function loadNews() {
  return parseNews(readJson("news.json"));
}

export function publishedNews(now = new Date()) {
  const today = zonedDate(now);
  return loadNews().filter((article) => article.publishAt <= today);
}

export function loadSite() {
  return parseSite(readJson("site.json"));
}

export function publishedStores() {
  return loadStores().filter((store) => store.published);
}
