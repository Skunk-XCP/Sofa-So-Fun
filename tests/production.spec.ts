import { expect, test } from "@playwright/test";

test("Fastify sert le contenu localisé et renvoie une vraie 404", async ({
  request,
}) => {
  for (const [path, lang, text] of [
    ["/fr/jeux/murder-party", "fr", "Prochainement disponible"],
    ["/en/games/murder-party", "en", "Coming soon"],
    ["/fr/jeux/quiz-sabotage", "fr", "Un quiz compétitif"],
  ]) {
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    const html = await response.text();
    expect(html).toContain(`<html lang="${lang}"`);
    expect(html).toContain('<meta name="description"');
    expect(html).toContain(text);
    if (path.endsWith("murder-party")) {
      expect(html).toContain('<meta name="robots" content="noindex"');
      expect(html).not.toContain('rel="alternate"');
    } else if (process.env.VITE_PUBLIC_ORIGIN) {
      expect(html).toContain('rel="canonical"');
      expect(html).toContain('hrefLang="en"');
    }
  }
  expect((await request.get("/fr/jeux/inconnu")).status()).toBe(404);
  if (process.env.VITE_PUBLIC_ORIGIN) {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBe(true);
    const xml = await sitemap.text();
    expect(xml).toContain("/fr/jeux/quiz-sabotage");
    expect(xml).not.toMatch(/murder-party|\/admin/);
  }
  expect((await request.get("/__spa-fallback.html")).status()).toBe(404);
  expect((await request.get("/admin")).headers()["x-robots-tag"]).toBe(
    "noindex",
  );
});

test("le catalogue navigue sans recharger le document", async ({ page }) => {
  await page.goto("/fr/jeux");
  await page.waitForFunction(() =>
    window.performance
      .getEntriesByType("resource")
      .some(({ name }) => name.includes("entry.client")),
  );
  await page.getByRole("link", { name: "Quiz Sabotage" }).click();
  await expect(page).toHaveURL("/fr/jeux/quiz-sabotage");
  await expect(
    page.getByRole("heading", { name: "Quiz Sabotage" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => performance.getEntriesByType("navigation")[0].name,
    ),
  ).toMatch(/\/fr\/jeux$/);
});
