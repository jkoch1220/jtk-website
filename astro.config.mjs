import { writeFile } from "node:fs/promises";
import { defineConfig } from "astro/config";
import { sperrliste } from "./scripts/sperrliste.mjs";

const site = "https://jtkconsulting.de";

// Schreibt nach dem Bauen dist/sitemap.xml mit allen Seiten außer 404, danke und Umleitungen. Neue Seiten kommen von
// selbst dazu; robots.txt verweist darauf. Bewusst ohne lastmod, priority und changefreq.
function sitemap() {
  return {
    name: "sitemap",
    hooks: {
      "astro:build:done": async ({ dir, pages }) => {
        const urls = pages
          .map((p) => p.pathname)
          .filter((p) => !/^(404|danke|projekte)\/?$/.test(p))
          .map((p) => new URL(p.replace(/\/?$/, "/").replace(/^\/$/, ""), site + "/").href)
          .sort();
        const eintraege = urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n");
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${eintraege}\n</urlset>\n`;
        await writeFile(new URL("sitemap.xml", dir), xml);
      },
    },
  };
}

export default defineConfig({
  site,
  trailingSlash: "ignore",
  // /projekte/ hat keine eigene Seite: die Projekte stehen auf der Startseite
  redirects: { "/projekte": "/#projekte" },
  integrations: [sitemap(), sperrliste()],
  build: {
    // CSS direkt in die Seite schreiben: eine Anfrage weniger beim ersten Laden
    inlineStylesheets: "always",
  },
  vite: {
    server: {
      // Im Dev laufen Anfrageformular, Terminbuchung und Statistik gegen die lokale Koch-Plattform.
      // JTK_DIENST_URL zeigt auf einen Dienst an einem anderen Port.
      proxy: {
        "/api": { target: process.env.JTK_DIENST_URL || "http://localhost:3100", changeOrigin: false },
      },
    },
  },
});
