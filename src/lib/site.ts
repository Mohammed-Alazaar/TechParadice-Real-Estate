/** Public site URL, used for canonical links, the sitemap, Open Graph and Schema. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://realestate.techparadice.com").replace(/\/$/, "");
export const SITE_NAME = "Solenne Estates";
export const SITE_TAGLINE = "Luxury residences in Dubai";
export const SITE_DESCRIPTION =
  "Solenne designs, builds and hands over its own luxury residences in Dubai. Pick your floor, choose your home, and watch it on film before you visit.";

export const abs = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`);
