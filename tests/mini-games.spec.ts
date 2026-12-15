import { quizItems } from "@sofa/shared/quiz";
import { expect, test } from "@playwright/test";

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

for (const mode of ["no-preference", "reduce"] as const)
  test(
    "Tirage tactile et automatique en mémoire · " + mode,
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: mode });
      await page.clock.install();
      const response = await page.goto("/labo-mini-jeux");
      expect(response?.headers()["x-robots-tag"]).toBe("noindex");
      await page.getByText("Réglages", { exact: true }).click();
      await page
        .getByRole("slider", { name: "Longueur de la séquence" })
        .fill("3");
      await page.getByRole("button", { name: "Lancer l’essai" }).click();
      await expect(page.locator('button[data-lit="false"]')).toHaveCount(5);
      const countdown = page.getByRole("status", {
        name: "Départ du mini-jeu",
      });
      for (const number of [3, 2, 1]) {
        await expect(countdown).toContainText(String(number));
        await expect(
          page.locator('[inert] button[data-lit="false"]'),
        ).toHaveCount(5);
        await page.clock.runFor(1000);
      }
      await expect(countdown).toHaveCount(0);
      await expect(page.locator("[inert]")).toHaveCount(0);
      const lit = page.locator('[data-lit="true"]');
      const sequence: string[] = [];
      for (let index = 0; index < 3; index++) {
        await expect(lit).toBeVisible();
        sequence.push((await lit.getAttribute("aria-label"))!);
        await page.clock.runFor(850);
      }
      for (const label of sequence)
        await page.getByRole("button", { name: label, exact: true }).tap();
      await expect(
        page.getByRole("heading", { name: "Victoire" }),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Sphère mystère" }),
      ).toBeVisible();
      await expect(page.locator('[data-touched="true"]')).toHaveCount(0);
      const box = page.getByRole("button", { name: "Ouvrir la sphère" });
      await expect(box).toBeVisible();
      await expect(page.getByText("Objet récupéré")).toHaveCount(0);
      const orb = page.locator("canvas");
      const sample = () =>
        orb.evaluate((element) => {
          const context = (element as HTMLCanvasElement).getContext("2d")!;
          return Array.from(context.getImageData(300, 240, 40, 160).data);
        });
      const firstFrame = await sample();
      await page.clock.runFor(64);
      if (mode === "no-preference")
        expect(await sample()).not.toEqual(firstFrame);
      async function checkBrake() {
        await page.clock.runFor(2800);
        const lateFrame = await sample();
        await page.clock.runFor(600);
        if (mode === "no-preference")
          expect(await sample()).not.toEqual(lateFrame);
        await expect(page.getByText("Objet récupéré")).toHaveCount(0);
        await expect(page.getByText("Tirage en cours…")).toBeVisible();
        await page.clock.runFor(500);
      }
      await box.tap();
      await checkBrake();
      await expect(page.getByRole("status")).toContainText("Objet récupéré");
      expect(Object.values(quizItems).map((item) => item.label)).toContain(
        await page.getByRole("status").locator("strong").innerText(),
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
      for (const label of sequence)
        await page.getByRole("button", { name: label, exact: true }).tap();
      await expect(box).toBeVisible();
      await page.clock.runFor(3_000);
      await expect(box).toHaveCount(0);
      await checkBrake();
      await expect(page.getByText("Objet récupéré")).toBeVisible();
    },
  );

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
  const ball = page.locator('button:has([aria-label="Balle dorée"])');
  await expect(ball).toBeVisible();
  const initialSlot = await ball.getAttribute("aria-label");
  const index = await ball.evaluate((node) =>
    Array.from(node.parentElement!.children).indexOf(node),
  );
  await page.clock.runFor(4350);
  const cups = page.locator('[aria-label^="Gobelet"]');
  await expect(cups.nth(index)).not.toHaveAttribute("aria-label", initialSlot!);
  await cups.nth(index).tap();
  await expect(cups.nth(index)).toHaveAttribute("data-raised", "true");
  await expect(ball).toBeVisible();
  await expect(page.getByRole("heading", { name: "Victoire" })).toHaveCount(0);
  await page.clock.runFor(550);
  const win = page.getByRole("heading", { name: "Victoire" });
  await expect(win).toBeVisible();
  await expect(ball).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Sphère mystère" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Rejouer le même essai" }).click();
  await page.clock.runFor(3000);
  await expect(ball).toBeVisible();
  await page.clock.runFor(4350);
  const wrong = cups.nth((index + 1) % 3);
  await wrong.tap();
  await expect(wrong).toHaveAttribute("data-raised", "true");
  await expect(cups.nth(index)).toHaveAttribute("data-delayed", "true");
  await page.clock.runFor(850);
  await expect(page.getByRole("heading", { name: "Échec" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Ouvrir la sphère" }),
  ).toHaveCount(0);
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
  await expect(
    page.getByRole("heading", { name: "Sphère mystère" }),
  ).toBeVisible();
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
  const blank = page.locator('[data-empty="true"]');
  const from = (await puzzleTile.boundingBox())!;
  const to = (await blank.boundingBox())!;
  const touch = await page.context().newCDPSession(page);
  const x = from.x + from.width / 2;
  const y = from.y + from.height / 2;
  const targetX = to.x + to.width / 2;
  const targetY = to.y + to.height / 2;
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x, y }],
  });
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x: (x + targetX) / 2, y: (y + targetY) / 2 }],
  });
  await expect(page.locator('[data-moving="true"]')).toBeVisible();
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x: targetX, y: targetY }],
  });
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(page.getByText(/1 déplacements/)).toBeVisible();
  await page.clock.runFor(15_000);
  await expect(page.getByRole("heading", { name: "Échec" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Ouvrir la sphère" }),
  ).toHaveCount(0);

  await page.getByRole("button", { name: "Retour au labo" }).click();
  await select.selectOption("puzzle");
  await page.getByText("Réglages", { exact: true }).click();
  await page.getByRole("slider", { name: "Déplacements de mélange" }).fill("2");
  await start.click();
  await page.clock.runFor(3000);
  for (let move = 0; move < 2; move++) {
    const missing = await page
      .locator('[data-empty="true"]')
      .evaluate(
        (node) => Array.from(node.parentElement!.children).indexOf(node) + 1,
      );
    await page
      .getByRole("button", { name: `Tuile ${missing}`, exact: true })
      .tap();
  }
  await expect(page.getByRole("heading", { name: "Victoire" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Sphère mystère" }),
  ).toBeVisible();
  await expect(page.getByText(/Score 2 ·/)).toBeVisible();
  await page.getByRole("button", { name: "Retour au labo" }).click();

  await select.selectOption("shooter");
  await start.click();
  const canvas = page.locator("canvas");
  await expect(canvas).toBeVisible();
  await expect(
    page.getByRole("status", { name: "Départ du mini-jeu" }),
  ).toBeVisible();
  const size = (await canvas.boundingBox())!;
  expect(size.width).toBeGreaterThanOrEqual(380);
  expect(size.height).toBeGreaterThan(650);
  const preview = await canvas.evaluate((element) =>
    (element as HTMLCanvasElement).toDataURL(),
  );
  await page.clock.runFor(3000);
  await page.clock.runFor(1000);
  expect(
    await canvas.evaluate((element) =>
      (element as HTMLCanvasElement).toDataURL(),
    ),
  ).not.toBe(preview);
  await expect(
    page.getByRole("button", { name: "Tirer à gauche" }),
  ).toBeVisible();
  const pad = page.getByRole("slider", { name: "Déplacer le vaisseau" });
  const control = (await pad.boundingBox())!;
  expect(control.y).toBeGreaterThanOrEqual(size.y + size.height);
  const startX = control.x + control.width * 0.27;
  const controlY = control.y + control.height / 2;
  const fireButton = page.getByRole("button", { name: "Tirer à droite" });
  const fire = (await fireButton.boundingBox())!;
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: startX, y: controlY, id: 1 }],
  });
  await expect(pad).toHaveAttribute("aria-valuenow", "50");
  const steered = { x: startX + control.width * 0.25, y: controlY, id: 1 };
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [steered],
  });
  await expect(pad).toHaveAttribute("aria-valuenow", "75");
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [
      steered,
      { x: fire.x + fire.width / 2, y: fire.y + fire.height / 2, id: 2 },
    ],
  });
  await expect(pad).toHaveAttribute("aria-valuenow", "75");
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await page.clock.runFor(15_100);
  await expect(page.getByRole("heading", { name: "Échec" })).toBeVisible();
  await expect(canvas).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Ouvrir la sphère" }),
  ).toHaveCount(0);
});

test("le dernier ennemi requis met fin au shoot’em up immédiatement", async ({
  page,
}) => {
  await page.clock.install();
  await page.addInitScript(() => {
    localStorage.setItem(
      "sofa.mini-games.attempts",
      JSON.stringify([
        {
          game: "shooter",
          seed: 453,
          settings: {
            seconds: 15,
            lives: 3,
            frequency: 650,
            speed: 110,
            fireRate: 200,
            goal: 1,
          },
          success: false,
          score: 0,
          elapsed: 15,
        },
      ]),
    );
  });
  await page.goto("/labo-mini-jeux");
  await page.getByLabel("Mini-jeu").selectOption("shooter");
  await page.getByText("Réglages", { exact: true }).click();
  await expect(
    page.getByRole("slider", { name: "Ennemis à détruire" }),
  ).toHaveValue("8");
  await page.getByRole("button", { name: "Rejouer", exact: true }).click();
  await page.clock.runFor(3000);
  const fire = page.getByRole("button", { name: "Tirer à droite" });
  await expect(fire).toBeEnabled();
  await fire.tap();
  await page.clock.runFor(1100);
  const victory = page.getByRole("heading", { name: "Victoire" });
  await expect(victory).toBeVisible();
  await expect(page.getByText(/Score 1 ·/)).toBeVisible();
  await page.clock.runFor(20_000);
  await expect(victory).toBeVisible();
  await expect(page.getByRole("heading", { name: "Échec" })).toHaveCount(0);
});
