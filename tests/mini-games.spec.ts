import { expect, test } from "@playwright/test";

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

test("le labo mobile rejoue une séquence de mémoire et conserve les résultats", async ({
  page,
}) => {
  await page.clock.install();
  const response = await page.goto("/labo-mini-jeux");
  expect(response?.headers()["x-robots-tag"]).toBe("noindex");
  await page.getByText("Réglages", { exact: true }).click();
  await page.getByRole("slider", { name: "Longueur de la séquence" }).fill("3");
  await page.getByRole("button", { name: "Lancer l’essai" }).click();
  const countdown = page.getByRole("status", { name: "Départ du mini-jeu" });
  for (const number of [3, 2, 1]) {
    await expect(countdown).toContainText(String(number));
    await expect(page.getByRole("button", { name: "Corail" })).toHaveCount(0);
    await page.clock.runFor(1000);
  }
  await expect(countdown).toHaveCount(0);
  const lit = page.locator('[data-lit="true"]');
  const sequence: string[] = [];
  for (let index = 0; index < 3; index++) {
    await expect(lit).toBeVisible();
    sequence.push((await lit.getAttribute("aria-label"))!);
    await page.clock.runFor(850);
  }
  for (const label of sequence)
    await page.getByRole("button", { name: label, exact: true }).tap();
  await expect(page.getByRole("heading", { name: "Victoire" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Mémoire circulaire" }),
  ).toBeVisible();
  const box = page.getByRole("button", { name: "Ouvrir la boîte mystère" });
  await expect(box).toBeVisible();
  await expect(page.getByText("Objet récupéré")).toHaveCount(0);
  await box.tap();
  await expect(page.getByRole("status")).toContainText(
    /Perturbateur|Bouclier|50\/50/,
  );
  await expect(box).toHaveCount(0);
  await page.getByRole("button", { name: "Retour au labo" }).click();
  await page.reload();
  await expect(
    page.getByText("1 essais · 1 réussis · 0 échoués"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Rejouer", exact: true }).click();
  await page.clock.runFor(3000);
  for (const label of sequence) {
    await expect(lit).toHaveAttribute("aria-label", label);
    await page.clock.runFor(850);
  }
  await expect(page.getByText(/Reproduis la séquence/)).toBeVisible();
});

test("les quatre autres mini-jeux sont jouables sans salon ni télé", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/labo-mini-jeux");
  const select = page.getByLabel("Mini-jeu");
  const start = page.getByRole("button", { name: "Lancer l’essai" });

  await select.selectOption("cups");
  await start.click();
  await page.clock.runFor(3000);
  const ball = page.locator("button:has([class*=ball])");
  await expect(ball).toBeVisible();
  const index = await ball.evaluate((node) =>
    Array.from(node.parentElement!.children).indexOf(node),
  );
  await page.clock.runFor(4350);
  await page.locator('[aria-label^="Gobelet"]').nth(index).tap();
  await expect(page.getByRole("heading", { name: "Victoire" })).toBeVisible();
  await page.getByRole("button", { name: "Retour au labo" }).click();

  await select.selectOption("tap");
  await page.getByText("Réglages", { exact: true }).click();
  await page.getByRole("slider", { name: "Points à atteindre" }).fill("3");
  await start.click();
  await page.clock.runFor(3000);
  const target = page.getByRole("button", { name: "Bonne cible" });
  for (let hit = 0; hit < 3; hit++) {
    await expect(target).toBeVisible();
    await target.dispatchEvent("click");
    if (hit < 2) {
      await expect(
        page.getByText(new RegExp(`^${hit + 1} / 3 points`)),
      ).toBeVisible();
      await page.clock.runFor(650);
    }
  }
  await expect(page.getByRole("heading", { name: "Victoire" })).toBeVisible();
  await page.getByRole("button", { name: "Retour au labo" }).click();

  await select.selectOption("puzzle");
  await page.getByText("Réglages", { exact: true }).click();
  await page.getByRole("slider", { name: "Déplacements de mélange" }).fill("2");
  await start.click();
  await page.clock.runFor(3000);
  const puzzleTile = page
    .getByRole("button", { name: /^Tuile/ })
    .and(page.locator(":enabled"))
    .first();
  await puzzleTile.tap();
  await expect(page.getByText(/1 déplacements/)).toBeVisible();
  await page.clock.runFor(15_000);
  await expect(page.getByRole("heading", { name: "Échec" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Ouvrir la boîte mystère" }),
  ).toHaveCount(0);

  await page.getByRole("button", { name: "Retour au labo" }).click();
  await select.selectOption("shooter");
  await start.click();
  await page.clock.runFor(3000);
  await expect(page.locator("canvas")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Tirer à gauche" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Tirer à droite" }).tap();
  await page.clock.runFor(15_100);
  await expect(page.getByRole("heading", { name: "Échec" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Ouvrir la boîte mystère" }),
  ).toHaveCount(0);
});
