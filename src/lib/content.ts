import categoriesJson from "../data/categories.json";
import offersJson from "../data/offers.json";
import siteJson from "../data/site.json";
import storesJson from "../data/stores.json";
import { isOfferActive, parseCategories, parseOffers, parseSite, parseStores } from "../data/load.mjs";
import type { CategoryRecord, OfferRecord, SiteRecord, StoreRecord } from "../data/load";

const stores: StoreRecord[] = parseStores(storesJson);
const categories: CategoryRecord[] = parseCategories(categoriesJson);
const offers: OfferRecord[] = parseOffers(offersJson, stores);
const site: SiteRecord = parseSite(siteJson);

export function loadStores(): StoreRecord[] {
  return stores;
}

export function publishedStores(): StoreRecord[] {
  return stores.filter((store) => store.published);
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
