import type { StoreRecord } from "@/data/load";

export const cityViews: Record<string, { lat: number; lng: number; zoom: number }> = {
  "addis-ababa": { lat: 9.03, lng: 38.74, zoom: 12 },
};

export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function filterStores(
  stores: StoreRecord[],
  query: string,
  citySlug: string,
  status: string,
): StoreRecord[] {
  const needle = query.trim().toLowerCase();
  return stores.filter((store) => {
    if (citySlug !== "all" && store.citySlug !== citySlug) return false;
    if (status !== "all" && store.status !== status) return false;
    if (!needle) return true;
    const haystack = [
      store.name.en,
      store.name.am,
      store.city.en,
      store.city.am,
      store.address?.en ?? "",
      store.address?.am ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
}

export function sortByDistance(
  stores: StoreRecord[],
  origin: { lat: number; lng: number },
): { stores: StoreRecord[]; anyLocated: boolean } {
  const located = stores.filter(
    (store) => store.latitude !== null && store.longitude !== null,
  );
  if (located.length === 0) {
    return { stores, anyLocated: false };
  }
  const distance = new Map<string, number>();
  for (const store of located) {
    distance.set(
      store.id,
      haversineKm(origin, {
        lat: store.latitude as number,
        lng: store.longitude as number,
      }),
    );
  }
  const next = [...stores].sort((a, b) => {
    const da = distance.get(a.id);
    const db = distance.get(b.id);
    if (da === undefined && db === undefined) return 0;
    if (da === undefined) return 1;
    if (db === undefined) return -1;
    return da - db;
  });
  return { stores: next, anyLocated: true };
}
