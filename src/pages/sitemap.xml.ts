import type { APIRoute } from "astro";
import { offers } from "../data/offers";
import data from "../data/resume.json";

export const GET: APIRoute = ({ site }) => {
  const paths = ["/", "/work", ...offers.map((offer) => `/work/${offer.slug}`)];
  const urls = paths
    .map((path) => {
      const lastmod = path === "/" ? `\n    <lastmod>${data.updated}</lastmod>` : "";
      return `  <url>\n    <loc>${new URL(path, site)}</loc>${lastmod}\n  </url>`;
    })
    .join("\n");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
