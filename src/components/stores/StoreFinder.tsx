import { LocateFixed, MapPin, Phone } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { StoreRecord } from "@/data/load";
import type { Locale } from "@/lib/i18n";
import { cityViews, filterStores, sortByDistance } from "@/lib/stores";
import { text } from "@/lib/i18n";

type Copy = {
  searchLabel: string;
  searchPlaceholder: string;
  city: string;
  allCities: string;
  status: string;
  allStatuses: string;
  useLocation: string;
  list: string;
  map: string;
  results: string;
  empty: string;
  locationDenied: string;
  locationUnavailable: string;
  noCoordinates: string;
  nearestReady: string;
  mapNote: string;
  mapLabel: string;
  directions: string;
  call: string;
  details: string;
  pending: string;
  proposed: string;
  hoursUnknown: string;
  statusLabels: Record<StoreRecord["status"], string>;
};

type Props = {
  stores: StoreRecord[];
  storeImages?: Record<string, string>;
  lang: Locale;
  copy: Copy;
  initialCity?: string;
};

export function StoreFinder({ stores, storeImages = {}, lang, copy, initialCity = "all" }: Props) {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState(initialCity);
  const [status, setStatus] = useState("all");
  const [tab, setTab] = useState<"list" | "map">("list");
  const [desktop, setDesktop] = useState(false);
  const [notice, setNotice] = useState("");
  const [ordered, setOrdered] = useState(stores);

  const cities = useMemo(() => {
    const map = new Map<string, string>();
    for (const store of stores) map.set(store.citySlug, text(store.city, lang));
    return [...map.entries()];
  }, [stores, lang]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const apply = () => setDesktop(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    setOrdered(filterStores(stores, query, city, status));
  }, [stores, query, city, status]);

  const showMap = desktop || tab === "map";
  const center = cityViews[city] ?? cityViews["addis-ababa"];

  function locate() {
    if (!navigator.geolocation) {
      setNotice(copy.locationUnavailable);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const result = sortByDistance(filterStores(stores, query, city, status), {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setOrdered(result.stores);
        setNotice(result.anyLocated ? copy.nearestReady : copy.noCoordinates);
      },
      () => setNotice(copy.locationDenied),
      { enableHighAccuracy: false, maximumAge: 60000, timeout: 8000 },
    );
  }

  return (
    <div>
      <div className="grid gap-3 lg:grid-cols-[1.4fr_auto_auto_auto] lg:items-end">
        <label className="field">
          <span className="text-sm font-medium">{copy.searchLabel}</span>
          <input value={query} placeholder={copy.searchPlaceholder} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label className="field">
          <span className="text-sm font-medium">{copy.city}</span>
          <select value={city} onChange={(event) => setCity(event.target.value)}>
            <option value="all">{copy.allCities}</option>
            {cities.map(([slug, label]) => (
              <option key={slug} value={slug}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="text-sm font-medium">{copy.status}</span>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="all">{copy.allStatuses}</option>
            <option value="open">{copy.statusLabels.open}</option>
            <option value="coming_soon">{copy.statusLabels.coming_soon}</option>
            <option value="temporarily_closed">{copy.statusLabels.temporarily_closed}</option>
          </select>
        </label>
        <button type="button" className="btn btn-outline" onClick={locate}>
          <LocateFixed aria-hidden="true" size={18} />
          {copy.useLocation}
        </button>
      </div>
      <p className="mt-4 text-sm text-brand-muted" aria-live="polite">
        {ordered.length} {copy.results}
        {notice ? ` · ${notice}` : ""}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2 lg:hidden" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "list"} className={`btn ${tab === "list" ? "btn-primary" : "btn-outline"}`} onClick={() => setTab("list")}>
          {copy.list}
        </button>
        <button type="button" role="tab" aria-selected={tab === "map"} className={`btn ${tab === "map" ? "btn-primary" : "btn-outline"}`} onClick={() => setTab("map")}>
          {copy.map}
        </button>
      </div>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className={tab === "map" ? "hidden lg:block" : "block"} role="tabpanel">
          {ordered.length === 0 ? (
            <p className="border border-brand-border bg-brand-surface p-8 text-brand-body">{copy.empty}</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {ordered.map((store) => (
                <li key={store.id}>
                  <StoreRow store={store} image={storeImages[store.id]} lang={lang} copy={copy} />
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className={showMap ? "block lg:sticky lg:top-6" : "hidden lg:block lg:sticky lg:top-6"}>
          <StoreMap center={center} stores={ordered} lang={lang} copy={copy} />
        </div>
      </div>
    </div>
  );
}

function StoreRow({ store, image, lang, copy }: { store: StoreRecord; image?: string; lang: Locale; copy: Copy }) {
  const href = `/${lang}/stores/${store.slug}/`;
  const directions =
    store.latitude !== null && store.longitude !== null
      ? `https://www.google.com/maps/dir/?api=1&destination=${store.latitude},${store.longitude}`
      : null;
  return (
    <article className="hover-card overflow-hidden border border-brand-border bg-white">
      {image ? (
        <a href={href} className="block overflow-hidden bg-brand-surface">
          <img
            src={image}
            alt={text(store.name, lang)}
            width={640}
            height={400}
            loading="lazy"
            className="aspect-[16/10] w-full object-cover object-center"
          />
        </a>
      ) : null}
      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-blue">{copy.statusLabels[store.status]}</p>
        <h2 className="mt-3 text-xl font-semibold">
          <a href={href} className="hover:text-brand-blue">
            {text(store.name, lang)}
          </a>
        </h2>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-brand-body">
          <MapPin aria-hidden="true" size={16} />
          {text(store.city, lang)}
        </p>
        <p className="mt-3 text-sm text-brand-muted">
          {store.address ? text(store.address, lang) : copy.hoursUnknown}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a className="text-sm font-semibold text-brand-blue" href={href}>
            {copy.details}
          </a>
          {directions ? (
            <a className="text-sm font-semibold text-brand-blue" href={directions} target="_blank" rel="noreferrer">
              {copy.directions}
            </a>
          ) : null}
          {store.phone ? (
            <a className="inline-flex items-center gap-1 text-sm font-semibold text-brand-blue" href={`tel:${store.phone}`}>
              <Phone aria-hidden="true" size={14} />
              {copy.call}
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function createPinIcon(L: typeof import("leaflet")) {
  return L.divIcon({
    className: "",
    html: `<span style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:9999px;background:#004E9E;border:3px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.35);"><span style="width:8px;height:8px;border-radius:9999px;background:#ffffff;"></span></span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

function StoreMap({
  center,
  stores,
  lang,
  copy,
}: {
  center: { lat: number; lng: number; zoom: number };
  stores: StoreRecord[];
  lang: Locale;
  copy: Copy;
}) {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const located = useMemo(
    () => stores.filter((store) => store.latitude !== null && store.longitude !== null),
    [stores],
  );

  useEffect(() => {
    if (!node) return;
    let map: { remove: () => void } | null = null;
    let cancelled = false;
    (async () => {
      const leaflet = await import("leaflet");
      await import("leaflet/dist/leaflet.css");
      if (cancelled) return;
      const L = leaflet.default;
      const instance = L.map(node, { scrollWheelZoom: false }).setView([center.lat, center.lng], center.zoom);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(instance);
      const pinIcon = createPinIcon(L);
      const coords: [number, number][] = [];
      for (const store of located) {
        const lat = store.latitude as number;
        const lng = store.longitude as number;
        coords.push([lat, lng]);
        const popup = document.createElement("div");
        popup.style.minWidth = "180px";
        const title = document.createElement("p");
        title.style.fontWeight = "600";
        title.style.margin = "0 0 6px";
        title.textContent = text(store.name, lang);
        popup.appendChild(title);
        const links = document.createElement("div");
        links.style.display = "flex";
        links.style.gap = "12px";
        links.style.fontSize = "13px";
        const detailsLink = document.createElement("a");
        detailsLink.href = `/${lang}/stores/${store.slug}/`;
        detailsLink.style.color = "#004E9E";
        detailsLink.style.fontWeight = "600";
        detailsLink.textContent = copy.details;
        links.appendChild(detailsLink);
        const dirLink = document.createElement("a");
        dirLink.href = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
        dirLink.target = "_blank";
        dirLink.rel = "noreferrer";
        dirLink.style.color = "#004E9E";
        dirLink.style.fontWeight = "600";
        dirLink.textContent = copy.directions;
        links.appendChild(dirLink);
        popup.appendChild(links);
        L.marker([lat, lng], { icon: pinIcon }).bindPopup(popup).addTo(instance);
      }
      if (coords.length === 1) {
        instance.setView(coords[0], 15);
      } else if (coords.length > 1) {
        instance.fitBounds(coords, { padding: [36, 36], maxZoom: 14 });
      }
      map = instance;
    })();
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [node, center.lat, center.lng, center.zoom, located, lang, copy.details, copy.directions]);

  return (
    <div>
      <div ref={setNode} role="region" aria-label={copy.mapLabel} className="h-[420px] w-full border border-brand-border bg-brand-surface lg:h-[640px]" />
      {located.length === 0 ? <p className="mt-3 text-sm text-brand-muted">{copy.mapNote}</p> : null}
    </div>
  );
}
