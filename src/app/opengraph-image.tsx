import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const alt = `${SITE_NAME}: ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function loadFont() {
  try {
    // No browser User-Agent: Google Fonts then serves TTF, which the OG renderer can read (it can't read WOFF2).
    const css = await (await fetch("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300&display=swap")).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype|woff)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function OgImage() {
  const font = await loadFont();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "linear-gradient(160deg, #1b1a17 0%, #0b0b0a 60%)", color: "#ece6da" }}>
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 8, color: "#e2b877", textTransform: "uppercase" }}>Dubai · Residences</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 150, lineHeight: 0.9, fontFamily: font ? "Cormorant" : "serif" }}>Solenne Estates</div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 40, color: "#cfc8ba", fontFamily: font ? "Cormorant" : "serif" }}>Homes composed with light</div>
        </div>
        <div style={{ display: "flex", height: 2, width: 160, background: "#e2b877" }} />
      </div>
    ),
    { ...size, fonts: font ? [{ name: "Cormorant", data: font, weight: 300, style: "normal" }] : undefined },
  );
}
