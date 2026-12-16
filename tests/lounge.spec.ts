import { test, expect } from "@playwright/test";
for (const [width, height] of [
  [390, 844],
  [1440, 810],
]) {
  test("Du canapé au quiz " + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.clock.setFixedTime(new Date("2027-07-14T12:00:00Z"));
    await page.goto("/fr");
    await expect(page.locator("picture[data-theme]")).toHaveAttribute(
      "data-theme",
      "classic",
    );
    await expect(
      page.getByText(/Découvrir les jeux|Rejoindre avec un code/),
    ).toHaveCount(0);
    const mobile = width < height;
    const picture = page.locator("[data-scene] picture img");
    async function checkView(name: string) {
      await expect
        .poll(() =>
          picture.evaluate((image: HTMLImageElement) =>
            image.complete && image.naturalWidth
              ? new URL(image.currentSrc).pathname
              : "",
          ),
        )
        .toContain("/" + name + "-");
    }
    await checkView(mobile ? "mobile-salon" : "wide-start");
    await page.mouse.wheel(0, 2000);
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(height);
    await checkView(mobile ? "phone012" : "wide018");
    await expect(page.getByRole("button", { name: /Vers le/ })).toHaveCount(0);
    await page.mouse.wheel(0, 2000);
    await checkView(mobile ? "mobile-meuble" : "meuble");
    await page.getByRole("button", { name: "Vers le buzzer" }).click();
    await checkView(mobile ? "mobile-quiz" : "quiz");
    await page.getByRole("link", { name: "Quiz Sabotage" }).click();
    await expect(page.getByLabel("Pseudo")).toHaveCount(0);
    await page.getByRole("button", { name: "Jouer", exact: true }).click();
    await expect(page.getByLabel("Langue des questions")).toHaveValue("fr");
    await expect(page.getByText("Salle d’attente")).toBeVisible();
  });
}
test("Navigation mobile et préférence de langue", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/fr");
  await page.getByLabel("Menu", { exact: true }).click();
  await page.getByRole("link", { name: "FAQ" }).click();
  await page.getByRole("link", { name: "English" }).click();
  await expect(
    page.getByRole("heading", { name: "Frequently asked questions" }),
  ).toBeVisible();
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
  await page.goto("/en/games/quiz-sabotage");

  await expect(page.getByLabel("Nickname")).toHaveCount(0);
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.getByLabel("Question language")).toHaveValue("en");
  await expect(page.getByText("Player 1", { exact: true })).toBeVisible();
});
test("Navigation sans JavaScript", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/fr");
  await page.getByRole("link", { name: "Jeux de soirée" }).click();
  await page.getByRole("link", { name: "Murder Party" }).click();
  await expect(page.getByText(/Prochainement disponible/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Jouer" })).toHaveCount(0);
  await page.close();
});

test("Dossier fermé, retour au meuble et page de paiement", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr");
  await expect(page.locator("picture[data-theme]")).toBeVisible();
  await page.mouse.wheel(0, 1200);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(780);
  await page.mouse.wheel(0, 1200);
  await page.getByRole("button", { name: "Vers le dossier" }).click();
  await page.getByRole("link", { name: "Murder Party" }).click();
  await expect(page.getByText("CLASSÉ CONFIDENTIEL")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Jouer", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("link", { name: "Retour aux jeux" }).click();
  await expect(
    page.getByRole("button", { name: "Vers le buzzer" }),
  ).toBeVisible();
  await page.getByLabel("Menu", { exact: true }).click();
  await page.getByRole("link", { name: "Paiement" }).click();
  await expect(page.getByRole("heading", { name: "Paiement" })).toBeVisible();
  await expect(page.getByText(/Pass soirée/)).toBeVisible();
});
test("Sitemap et pages bilingues", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  const origin = process.env.VITE_PUBLIC_ORIGIN;
  if (!origin) return;
  expect(await robots.text()).toContain(origin + "/sitemap.xml");
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const path of [
    "/fr/faq",
    "/en/faq",
    "/fr/jouer-sur-tv",
    "/en/play-on-tv",
  ]) {
    expect(xml).toContain(origin + path);
    const html = await (await request.get(path)).text();
    expect(html).toContain("application/ld+json");
    expect(html).toContain('rel="canonical"');
  }
  expect(xml).not.toMatch(
    /connexion|party-pass|pass-soiree|sign-in|murder-party/,
  );
});

test("Deux gestes tactiles et retour à la table", async ({
  browser,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Gestes CDP");
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const cdp = await page.context().newCDPSession(page);
  await page.goto("/fr");
  await page.waitForLoadState("networkidle");
  async function swipe(sign: number, target: number) {
    const send = (type: "touchStart" | "touchMove" | "touchEnd", y: number) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x: 190, y }],
      });
    await send("touchStart", 422 + sign * 300);
    for (let i = 1; i <= 6; i++)
      await send("touchMove", 422 + sign * (300 - 100 * i));
    await send("touchEnd", 0);
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(target);
    await expect(page.getByRole("button", { name: /Vers le/ })).toHaveCount(
      target === 1688 ? 2 : 0,
    );
  }
  await swipe(1, 844);
  await swipe(1, 1688);
  await swipe(-1, 844);
  await swipe(-1, 0);
  await page.close();
});
test("La FAQ explique le pass de groupe hors des règles de jeu", async ({
  page,
}) => {
  for (const [lang, question, guests] of [
    [
      "fr",
      "Tous les joueurs doivent-ils payer ?",
      "gratuitement en tant qu’invités",
    ],
    ["en", "Does everyone have to pay?", "for free as a guest"],
  ]) {
    await page.goto("/" + lang + "/faq");
    await page.getByText(question, { exact: true }).click();
    await expect(page.getByText(guests)).toBeVisible();
    await expect(page.locator("article a, article button")).toHaveCount(0);
    await expect(page.locator("article")).not.toContainText(
      /quiz|mini-jeu|mini-game|sabotage/i,
    );
  }
});

test("Décors annuels et retour automatique au classique sans recharger", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2027-07-04T21:59:30Z") });
  await page.goto("/fr");
  const picture = page.locator("picture[data-theme]");
  await expect(picture).toHaveAttribute("data-theme", "summer");
  const image = picture.locator("img");
  async function loaded() {
    await expect
      .poll(() =>
        image.evaluate((img: HTMLImageElement) =>
          img.complete && img.naturalWidth ? img.currentSrc : "",
        ),
      )
      .toMatch(/wide-start-/);
    return image.evaluate((img: HTMLImageElement) => img.currentSrc);
  }
  const summer = await loaded();
  await page.clock.fastForward(61000);
  await expect(picture).toHaveAttribute("data-theme", "classic");
  await expect.poll(loaded).not.toBe(summer);
  const urls = new Set([summer, await loaded()]);
  for (const [date, theme] of [
    ["2027-10-31", "halloween"],
    ["2027-12-25", "christmas"],
    ["2027-12-31", "new-year"],
    ["2028-01-26", "lunar"],
    ["2028-03-20", "spring"],
  ]) {
    await page.clock.setFixedTime(new Date(date + "T12:00:00Z"));
    await page.goto("/en");
    await expect(picture).toHaveAttribute("data-theme", theme);
    urls.add(await loaded());
  }
  expect(urls.size).toBe(7);
});

test("Le mobile prépare seulement le prochain plan du salon", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const images: string[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith(".webp")) images.push(new URL(r.url()).pathname);
  });
  await page.goto("/fr");
  await expect(page.locator("picture[data-theme]")).toBeVisible();
  await expect
    .poll(() => images.some((path) => path.includes("/phone012-")))
    .toBe(true);
  await page.waitForLoadState("networkidle");
  expect(images).toHaveLength(13);
  expect(images.findIndex((path) => path.includes("/phone012-"))).toBeLessThan(
    images.findIndex((path) => path.includes("/phone011-")),
  );
  expect(
    images.every((path) =>
      /\/(mobile-salon|phone0(0[1-9]|1[0-2]))-/.test(path),
    ),
  ).toBe(true);
  const asset = await page.request.get(images[0]);
  expect(asset.headers()["cache-control"]).toContain("immutable");
  await page.mouse.wheel(0, 1200);
  await expect
    .poll(() => images.some((path) => path.includes("/mobile-meuble-")))
    .toBe(true);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(844);
  await page.waitForLoadState("networkidle");
  expect(
    images.findIndex((path) => path.includes("/mobile-meuble-")),
  ).toBeLessThan(images.findIndex((path) => path.includes("/phone023-")));
  expect(images.some((path) => /phone(File|Quiz)/.test(path))).toBe(false);
});

test("Jouer ouvre le salon sans pseudo même sur connexion lente", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr/jeux/quiz-sabotage");
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/socket.io/**", async (route) => {
    await gate;
    await route.continue();
  });
  await expect(page.getByLabel("Pseudo")).toHaveCount(0);
  await page.getByRole("button", { name: "Jouer", exact: true }).click();
  try {
    await expect(page).toHaveURL(/\/hote\?/);
    await expect(
      page.getByRole("status").filter({ hasText: "Création du salon" }),
    ).toBeVisible();
    await expect(page.getByLabel("Pseudo")).toHaveCount(0);
  } finally {
    release();
  }
  await expect(page.getByText("Salle d’attente")).toBeVisible();
  await expect(page.getByText("Joueur 1", { exact: true })).toBeVisible();
  for (const name of ["Skunk", "Skunk 2"]) {
    await page.getByRole("button", { name: "Modifier mon pseudo" }).click();
    await page.getByRole("textbox", { name: "Mon pseudo" }).fill(name);
    await page
      .getByRole("button", { name: "Enregistrer", exact: true })
      .click();
    await expect(page.getByText(name, { exact: true })).toBeVisible();
  }
  await page.reload();
  await expect(page.getByText("Skunk 2", { exact: true })).toBeVisible();
});
