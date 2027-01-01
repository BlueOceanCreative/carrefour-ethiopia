import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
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

const root = dirname(fileURLToPath(import.meta.url));
const photosDir = join(root, "..", "src", "assets", "photos");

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

const expectedBranches = [
  "nani-stadium",
  "loli-bisrate-gabriel",
  "rukiya-gurd-shola",
  "rihab-girum-hospital",
  "sara-mekanisa-abo",
  "amoudi-torhailoch",
  "fetum-kality",
  "lideta",
  "summit-pharmacure",
  "adwa-museum-piazza",
  "yeka-abado",
  "4-kilo-shopping-center",
  "lafto-shopping-center-2",
];
const records = loadStores();
for (const id of expectedBranches) {
  const store = records.find((item) => item.id === id);
  if (!store) throw new Error(`${id} must stay in the source records`);
  if (!store.published) throw new Error(`${id} must stay published`);
  for (const image of store.images) {
    if (!existsSync(join(photosDir, image))) {
      throw new Error(`${id} references missing photo ${image}`);
    }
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
