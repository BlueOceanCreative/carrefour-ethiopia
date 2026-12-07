import {
  activeOffers,
  isOfferActive,
  loadCategories,
  loadOffers,
  loadSite,
  loadStores,
} from "../src/data/load.mjs";

loadStores();
loadCategories();
loadOffers();
loadSite();

const now = new Date("2026-12-07T09:00:00Z");
if (isOfferActive({ published: true, validFrom: "2020-01-01", validTo: "2020-01-02" }, now)) {
  throw new Error("Expired offers must stay hidden");
}
if (!isOfferActive({ published: true, validFrom: "2026-12-01", validTo: "2026-12-31" }, now)) {
  throw new Error("Current offers must stay visible");
}
if (isOfferActive({ published: false, validFrom: "2026-12-01", validTo: "2026-12-31" }, now)) {
  throw new Error("Unpublished offers must stay hidden");
}

console.log(`Content OK. Published active offers: ${activeOffers(now).length}`);
