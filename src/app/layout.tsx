import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Solenne Estates — Homes composed with light", template: "%s · Solenne Estates" },
  description: "Solenne designs, builds and hands over its own residences in Dubai. Pick your floor, choose your home, and watch it on film before you visit.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
