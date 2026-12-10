import {
  activeOffers,
  isOfferActive,
  loadCategories,
  loadNews,
  loadOffers,
  loadSite,
  loadStores,
  publishedNews,
  publishedStores,
  zonedDate,
} from "../src/data/load.mjs";

loadStores();
loadCategories();
loadOffers();
loadNews();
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

const held = ["piazza-arada-mall", "millennium-hall-bole", "mohammedia-village-sarbet"];
const records = loadStores();
for (const id of held) {
  const store = records.find((item) => item.id === id);
  if (!store) throw new Error(`${id} must stay in the source records`);
  if (!store.published || store.status !== "coming_soon") throw new Error(`${id} must stay listed as coming soon`);
  if (store.address || store.phone || store.latitude !== null || store.longitude !== null) {
    throw new Error(`${id} must not gain an invented address, phone or pin`);
  }
}
if (publishedStores().some((store) => store.status === "open" && !store.verified)) {
  throw new Error("Open stores must be verified");
}
const today = zonedDate(now);
const visible = publishedNews(now).map((article) => article.slug);
if (!visible.includes("carrefour-comes-to-ethiopia")) throw new Error("The January news article must be visible");
if (today < "2026-12-08" && visible.includes("carrefour-opens-in-ethiopia")) {
  throw new Error("The opening-day article must wait until 8 December 2026");
}

console.log(`Content OK. Published active offers: ${activeOffers(now).length}. Public stores: ${publishedStores().length}. Visible news: ${visible.length}`);
