import type { ImageMetadata } from "astro";

const photoModules = import.meta.glob<{ default: ImageMetadata }>(
  "../assets/photos/*.{jpg,jpeg,png,webp}",
  { eager: true },
);

const photosByName = new Map<string, ImageMetadata>();
for (const [path, mod] of Object.entries(photoModules)) {
  const filename = path.split("/").pop();
  if (filename) photosByName.set(filename, mod.default);
}

export function getStorePhoto(filename: string): ImageMetadata | undefined {
  return photosByName.get(filename);
}

export function getStorePhotos(filenames: string[]): ImageMetadata[] {
  return filenames
    .map((name) => photosByName.get(name))
    .filter((photo): photo is ImageMetadata => Boolean(photo));
}
