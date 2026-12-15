import { writeFile } from "node:fs/promises";
import { publicCatalog } from "@sofa/shared/public-routes";

const configured = process.env.VITE_PUBLIC_ORIGIN;
let robots = "User-agent: *\nAllow: /\n";
if (configured) {
  const url = new URL(configured);
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.href !== url.origin + "/"
  ) {
    throw new Error(
      "VITE_PUBLIC_ORIGIN doit être une origine HTTP(S) sans chemin.",
    );
  }
  const paths = Object.values(publicCatalog).flatMap(
    ({ home, catalog, quiz, faq, cast }) => [home, catalog, quiz, faq, cast],
  );
  robots += "Sitemap: " + url.origin + "/sitemap.xml\n";
  const entries = paths
    .map((path) => `  <url><loc>${url.origin}${path}</loc></url>`)
    .join("\n");
  await writeFile(
    new URL("../build/client/sitemap.xml", import.meta.url),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
  );
}

await writeFile(new URL("../build/client/robots.txt", import.meta.url), robots);
