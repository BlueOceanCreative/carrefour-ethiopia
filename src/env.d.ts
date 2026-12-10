/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_URL?: string;
  readonly VERCEL_ENV?: "production" | "preview" | "development" | "";
}
