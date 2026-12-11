import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { event, placeYear } from "../config/event";
import "./globals.css";

const display = localFont({
  src: [
    { path: "./fonts/BarlowCondensed-Bold.woff2", weight: "700", style: "normal" },
    { path: "./fonts/BarlowCondensed-ExtraBold.woff2", weight: "800", style: "normal" },
  ],
  display: "swap",
  variable: "--font-display",
});
const body = localFont({
  src: "./fonts/PlusJakartaSans.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-body",
});
const kannada = localFont({
  src: "./fonts/NotoSansKannada.woff2",
  weight: "400 700",
  display: "swap",
  preload: false,
  variable: "--font-kannada",
});
const title = `${event.name} | ${placeYear}`;
const image = "/event-social.png";

export const metadata: Metadata = {
  title,
  description: event.description,
  metadataBase: event.siteUrl ? new URL(event.siteUrl) : undefined,
  alternates: event.siteUrl ? { canonical: event.siteUrl } : undefined,
  icons: "/mark.svg",
  openGraph: {
    title, description: event.description, type: "website", locale: "en_IN", url: event.siteUrl ?? undefined,
    images: event.siteUrl ? [{ url: image, width: 1200, height: 630, alt: title }] : undefined,
  },
  twitter: { card: "summary_large_image", title, description: event.description, images: event.siteUrl ? [image] : undefined },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${display.variable} ${body.variable} ${kannada.variable}`}><body>{children}</body></html>;
}
