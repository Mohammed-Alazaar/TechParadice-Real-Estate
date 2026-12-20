/**
 * The Dubai dummy content. Used by the database seed, and served directly
 * in demo mode (when DATABASE_URL is not set).
 */
type MediaSeed = { kind: "IMAGE" | "YOUTUBE"; url: string; youtubeId?: string; caption: string };

const img = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1800&q=80`;
export const yt = (id: string, caption: string): MediaSeed => ({ kind: "YOUTUBE", url: `https://www.youtube.com/watch?v=${id}`, youtubeId: id, caption });
export const photo = (id: string, caption: string): MediaSeed => ({ kind: "IMAGE", url: img(id), caption });

// Sample film ids for the demo — replace them with your own from the admin dashboard.
export const FILM_A = "PHhuIg6oLC4";
export const FILM_B = "goFsqVqQ8H8";

export function sampleUnitStatus(floor: number, i: number, soldBias: number): "AVAILABLE" | "RESERVED" | "SOLD" {
  const h = (floor * 7 + i * 13 + 3) % 10;
  if (h < soldBias) return "SOLD";
  if (h === soldBias) return "RESERVED";
  return "AVAILABLE";
}

export const SAMPLE_SETTINGS = {
  id: 1, companyName: "Solenne Estates", phone: "+971 4 000 0000", email: "hello@solenne.example", address: "Sheikh Zayed Road, Tower 2, Dubai",
  instagram: "https://instagram.com", youtube: "https://youtube.com", linkedin: "https://linkedin.com", heroFilmId: FILM_A,
};

export const SAMPLE_PROJECTS = [
  {
    slug: "creek-heights", name: "Creek Heights", area: "Dubai Creek Harbour",
    tagline: "A 14-floor tower facing the creek and the Downtown skyline.",
    description: "Every apartment in Creek Heights has a corner window, and the top floor is a single penthouse. The tower sits two minutes from the Creek Marina boardwalk, with a landscaped podium, an infinity pool and a residents' lounge on level 1.",
    status: "UNDER_CONSTRUCTION" as const, progress: 24, handover: "Q2 2028", floors: 14, hasPenthouse: true, sort: 1, base: 14500, soldBias: 4,
    amenities: ["Infinity pool", "Creek boardwalk", "Residents' lounge", "Gym & spa", "Kids' club", "Valet & EV charging"],
    nearby: [{ place: "Creek Marina & boardwalk", time: "2 min walk" }, { place: "Downtown Dubai", time: "10 min drive" }, { place: "DXB Airport", time: "15 min drive" }, { place: "Ras Al Khor Wildlife Sanctuary", time: "5 min drive" }],
    paymentPlan: [{ pct: 10, label: "On booking" }, { pct: 30, label: "During construction" }, { pct: 20, label: "At 80% built" }, { pct: 40, label: "On handover" }],
    media: [photo("1545324418-cc1a3fa10c00", "Tower facade"), yt(FILM_A, "Film tour"), photo("1600607687939-ce8a6c25118c", "Living room"), photo("1600566753190-17f0baa2a6c3", "Kitchen"), yt(FILM_B, "Night film"), photo("1600210492486-724fe5c67fb0", "Bedroom"), photo("1512453979798-5ea266f8880c", "The view")],
  },
  {
    slug: "palm-crescent-residences", name: "Palm Crescent Residences", area: "Palm Jumeirah",
    tagline: "Low-rise beach residences on the outer crescent.",
    description: "Eight floors of beach homes with a private beach, a rooftop lap pool and the sea from every bedroom. The top floor is a duplex penthouse with its own plunge pool.",
    status: "UNDER_CONSTRUCTION" as const, progress: 68, handover: "Q3 2027", floors: 8, hasPenthouse: true, sort: 2, base: 22000, soldBias: 5,
    amenities: ["Private beach", "Rooftop lap pool", "Beach club", "Spa", "Concierge", "Boat mooring"],
    nearby: [{ place: "The Pointe", time: "5 min drive" }, { place: "Dubai Marina", time: "12 min drive" }, { place: "Al Maktoum Airport", time: "35 min drive" }],
    paymentPlan: [{ pct: 20, label: "On booking" }, { pct: 30, label: "During construction" }, { pct: 50, label: "On handover" }],
    media: [photo("1613490493576-7fde63acd811", "Beach front"), yt(FILM_B, "Film tour"), photo("1600585154340-be6161a56a0c", "Terrace & pool"), photo("1600566753086-00f18fb6b3ea", "Living room"), photo("1600607687644-c7171b42498f", "Dining")],
  },
  {
    slug: "marina-atelier", name: "Marina Atelier", area: "Dubai Marina",
    tagline: "Double-height lofts over the marina walk. Finished in 2025.",
    description: "Thirty-six lofts with double-height living rooms, a shared studio floor for residents and a rooftop cinema. Ready to move in today.",
    status: "READY" as const, progress: 100, handover: "Ready now", floors: 6, hasPenthouse: false, sort: 3, base: 13000, soldBias: 7,
    amenities: ["Rooftop cinema", "Studio floor", "Marina walk access", "Gym", "Bike room"],
    nearby: [{ place: "Marina Walk", time: "1 min walk" }, { place: "JBR Beach", time: "8 min walk" }, { place: "Dubai Internet City", time: "6 min drive" }],
    paymentPlan: [{ pct: 100, label: "On transfer" }],
    media: [photo("1502672260266-1c1ef2d93688", "Loft living"), photo("1522708323590-d24dbb6b0267", "Loft interior"), yt(FILM_A, "Loft film"), photo("1616594039964-ae9021a400a0", "Bedroom")],
  },
];

export const SAMPLE_RESIDENCES = [
  { slug: "the-lagoon-villa", title: "The Lagoon Villa", area: "Jumeirah Bay", bedrooms: 6, bathrooms: 7, size: 1120, plot: 2100 as number | null, price: 48_000_000, featured: true, sort: 1, status: "AVAILABLE" as "AVAILABLE" | "RESERVED" | "SOLD",
    description: "A six-bedroom villa on its own lagoon edge, with a private jetty, a 25-metre pool and a garden that runs down to the water.",
    features: ["Private jetty", "25 m pool", "Home cinema", "Staff quarters", "Smart home"],
    media: [photo("1600596542815-ffad4c1539a9", "Front"), yt(FILM_B, "Dusk film"), photo("1600585154340-be6161a56a0c", "Pool"), photo("1600573472550-8090b5e0745e", "Living")] },
  { slug: "al-barari-garden-house", title: "Al Barari Garden House", area: "Al Barari", bedrooms: 5, bathrooms: 6, size: 760, plot: 1500, price: 21_500_000, featured: true, sort: 2, status: "AVAILABLE" as const,
    description: "A quiet five-bedroom house inside Dubai's greenest community, wrapped in mature gardens and water features.",
    features: ["Mature gardens", "Infinity pool", "Gym", "Guest suite"],
    media: [photo("1564013799919-ab600027ffc6", "Garden front"), photo("1600607687939-ce8a6c25118c", "Living room"), yt(FILM_A, "Walk-through")] },
  { slug: "downtown-sky-penthouse", title: "Downtown Sky Penthouse", area: "Downtown Dubai", bedrooms: 4, bathrooms: 5, size: 540, plot: null, price: 32_000_000, featured: true, sort: 3, status: "AVAILABLE" as const,
    description: "A full-floor penthouse with a wraparound terrace and Burj Khalifa in the living-room window.",
    features: ["Wraparound terrace", "Private lift", "Burj view", "Wine room"],
    media: [photo("1518684079-3c830dcef090", "The view"), photo("1618221195710-dd6b41faaea6", "Living"), yt(FILM_B, "Night film")] },
  { slug: "jumeirah-beach-house", title: "Jumeirah Beach House", area: "Jumeirah", bedrooms: 4, bathrooms: 4, size: 480, plot: 900, price: 17_800_000, featured: false, sort: 4, status: "RESERVED" as const,
    description: "A whitewashed four-bedroom house one street back from Jumeirah Beach.",
    features: ["Walk to beach", "Courtyard pool", "Roof terrace"],
    media: [photo("1580587771525-78b9dba3b914", "Front"), photo("1600566753190-17f0baa2a6c3", "Kitchen")] },
];
