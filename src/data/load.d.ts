export type Locale = "en" | "am";

export type Localized = Record<Locale, string>;

export type StoreStatus = "open" | "coming_soon" | "temporarily_closed";

export type StoreRecord = {
  id: string;
  slug: string;
  name: Localized;
  city: Localized;
  citySlug: string;
  status: StoreStatus;
  verified: boolean;
  published: boolean;
  address: Localized | null;
  phone: string | null;
  latitude: number | null;
  longitude: number | null;
  openingDate: string | null;
  openingHours: unknown | null;
  services: Localized[];
  images: string[];
};

export type CategoryRecord = {
  id: string;
  name: Localized;
  summary: Localized;
};

export type NewsImage = "signing" | "speakers";

export type NewsArticle = {
  slug: string;
  date: string;
  publishAt: string;
  image: NewsImage;
  title: Localized;
  summary: Localized;
  body: Record<Locale, string[]>;
};

export type OfferRecord = {
  id: string;
  title: Localized;
  image: string | null;
  validFrom: string | null;
  validTo: string | null;
  storeIds: string[];
  allStores: boolean;
  published: boolean;
};

export type SiteRecord = {
  siteName: string;
  defaultLanguage: Locale;
  timezone: string;
  partnership: Localized;
  customerService: {
    phone: string | null;
    email: string | null;
    company: Localized | null;
    address: Localized | null;
    tin: string | null;
  };
  social: {
    facebook: string | null;
    instagram: string | null;
    tiktok: string | null;
    youtube: string | null;
    linkedin: string | null;
  };
  legal: {
    privacyApproved: boolean;
    termsApproved: boolean;
  };
};

export function parseStores(data: unknown): StoreRecord[];
export function parseCategories(data: unknown): CategoryRecord[];
export function parseOffers(data: unknown, stores: StoreRecord[]): OfferRecord[];
export function parseNews(data: unknown): NewsArticle[];
export function parseSite(data: unknown): SiteRecord;
export function loadStores(): StoreRecord[];
export function loadCategories(): CategoryRecord[];
export function loadOffers(): OfferRecord[];
export function loadNews(): NewsArticle[];
export function publishedNews(now?: Date): NewsArticle[];
export function publishedStores(): StoreRecord[];
export function zonedDate(now?: Date): string;
export function loadSite(): SiteRecord;
export function activeOffers(now?: Date): OfferRecord[];
export function isOfferActive(
  offer: OfferRecord,
  now?: Date,
): boolean;
