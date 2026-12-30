import type { APIRoute } from "astro";

import { nearbyPlaces, nearbyPath } from "../data/nearby";

const pages = [
  "/",
  "/guide/",
  "/access/",
  "/gourmet/",
  "/nearby/",
  "/plan/",
  "/travel-map/",
  "/card/",
  "/faq/",
  "/credits/",
  "/privacy/",
  ...nearbyPlaces.map((place) => nearbyPath(place.slug)),
];

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL("https://bijinbayashi.example");
  const urls = pages
    .map((path) => `<url><loc>${new URL(path, base)}</loc><changefreq>${path === "/" ? "weekly" : "monthly"}</changefreq></url>`)
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
