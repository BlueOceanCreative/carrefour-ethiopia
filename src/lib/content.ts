import categoriesJson from "../data/categories.json";
import newsJson from "../data/news.json";
import offersJson from "../data/offers.json";
import siteJson from "../data/site.json";
import storesJson from "../data/stores.json";
import { isOfferActive, parseCategories, parseNews, parseOffers, parseSite, parseStores, zonedDate } from "../data/load.mjs";
import type { CategoryRecord, NewsArticle, OfferRecord, SiteRecord, StoreRecord } from "../data/load";

const stores: StoreRecord[] = parseStores(storesJson);
const categories: CategoryRecord[] = parseCategories(categoriesJson);
const offers: OfferRecord[] = parseOffers(offersJson, stores);
const news: NewsArticle[] = parseNews(newsJson);
const site: SiteRecord = parseSite(siteJson);

export { zonedDate };

export function loadStores(): StoreRecord[] {
  return stores;
}

export function publishedStores(): StoreRecord[] {
  return stores.filter((store) => store.published);
}

export function publishedNews(now = new Date()): NewsArticle[] {
  const today = zonedDate(now);
  return news.filter((article) => article.publishAt <= today);
}

export function loadCategories(): CategoryRecord[] {
  return categories;
}

export function loadOffers(): OfferRecord[] {
  return offers;
}

export function activeOffers(now = new Date()): OfferRecord[] {
  return offers.filter((offer) => isOfferActive(offer, now));
}

export function loadSite(): SiteRecord {
  return site;
}
