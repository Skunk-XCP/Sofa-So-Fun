import { test, expect } from "@playwright/test";
import { quizItemIds, quizItems } from "@sofa/shared/quiz";
test.use({
  viewport: { width: 320, height: 568 },
  isMobile: true,
  hasTouch: true,
});
test("chaque sabotage dure cinq secondes sans vote et le labo boucle", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/labo-sabotages");
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toHaveText("Perturbateur");
  await page.clock.pauseAt(
    new Date(await page.evaluate(() => Date.now() + 200)),
  );
  const choices = page
    .getByRole("group", { name: "Choix de réponse" })
    .getByRole("button");
  const initial = await choices.allTextContents();
  await page.clock.runFor(1000);
  expect(
    (await choices.allTextContents()).every((v, i) => v !== initial[i]),
  ).toBe(true);
  await page.getByRole("button", { name: "Pause" }).tap();
  await page.clock.runFor(5500);
  await expect(title).toHaveText("Perturbateur");
  await page.getByRole("button", { name: "Reprendre" }).tap();
  const remaining = Number(
    await page.getByRole("progressbar").getAttribute("value"),
  );
  await page.clock.runFor(Math.ceil(remaining) + 60);
  for (const id of quizItemIds.slice(1)) {
    await expect(title).toHaveText(quizItems[id].label);
    expect(
      await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.scrollHeight,
      ]),
    ).toEqual([320, 568]);
    await expect(choices).toHaveCount(id === "fifty" ? 2 : 4);
    if (id === "shrink") {
      expect(
        await choices
          .first()
          .locator("span")
          .evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
      ).toBe(10);
      expect(
        (await choices.first().boundingBox())!.height,
      ).toBeGreaterThanOrEqual(44);
    }
    if (id === "flip")
      await expect(choices.first().locator("span")).toHaveCSS(
        "transform",
        "matrix(-1, 0, 0, -1, 0, 0)",
      );
    if (id === "chrono") {
      await page.clock.runFor(3000);
      await expect(choices.first()).toHaveJSProperty("disabled", false);
      await page.clock.runFor(400);
      await expect(choices.first()).toHaveJSProperty("disabled", true);
      await page.clock.runFor(1600);
      continue;
    }
    await expect(page.getByRole("img")).toBeInViewport({ ratio: 1 });
    if (id === "mirror")
      await expect(choices.first().locator("span")).toHaveCSS(
        "transform",
        "matrix(-1, 0, 0, 1, 0, 0)",
      );
    if (id === "reverse")
      await expect(choices.first()).toHaveText("reilavac eL");
    await page.clock.runFor(5000);
  }
  await expect(title).toHaveText("Perturbateur");
  await page.getByRole("button", { name: "Défense" }).tap();
  await expect(title).toHaveText("Bouclier");
  await page.getByRole("button", { name: "Bonus" }).tap();
  await expect(title).toHaveText("50/50");
});

test("compare les tailles sans diminuer les zones tactiles", async ({
  page,
}) => {
  await page.goto("/labo-sabotages?effet=shrink");
  const first = page.getByRole("group").getByRole("button").first();
  const size = () =>
    first
      .locator("span")
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  for (const [width, height] of [
    [320, 568],
    [384, 824],
  ]) {
    await page.setViewportSize({ width, height });
    await page.getByText("Ancien", { exact: true }).tap();
    const normalEffect = await size();
    const bounds = await first.boundingBox();
    await page.getByText("Renforcé", { exact: true }).tap();
    expect(await size()).toBeLessThan(normalEffect);
    expect(await first.boundingBox()).toEqual(bounds);
    await page.getByText("Normal", { exact: true }).tap();
    expect(await size()).toBeGreaterThan(normalEffect);
    await expect(page.getByRole("img")).toBeInViewport({ ratio: 1 });
  }
});
test("Chronophage ferme à 13 secondes et la TV continue", async ({ page }) => {
  await page.clock.install();
  await page.goto("/labo-sabotages?effet=chrono");
  await expect(page.getByText("Toi · 13 s")).toBeVisible();
  await page.getByText("Démarrer").tap();
  await page.clock.runFor(13100);
  await expect(page.getByText("TV · 7 s")).toBeVisible();
  await expect(page.getByText("Temps écoulé")).toBeVisible();
  await expect(
    page.getByRole("group").getByRole("button").first(),
  ).toHaveJSProperty("disabled", true);
});

test("les lunettes ne floutent que les libellés, sur trois intensités", async ({
  page,
}) => {
  await page.goto("/labo-sabotages?effet=blur");
  await expect(page.getByRole("img", { name: "Objet : Flou" })).toBeInViewport({
    ratio: 1,
  });
  await expect(page.getByRole("button", { name: "Fort" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const choice = page.getByRole("group").getByRole("button").first();
  const box = await choice.boundingBox();
  let last = -1;
  for (const label of ["Net", "Léger", "Moyen", "Fort"]) {
    await page.getByText(label, { exact: true }).tap();
    const filter = await choice
      .locator("span")
      .evaluate((el) => getComputedStyle(el).filter);
    const radius = filter === "none" ? 0 : parseFloat(filter.slice(5));
    if (label === "Net") expect(radius).toBe(0);
    expect(radius).toBeGreaterThan(last);
    last = radius;
    await expect(choice).toHaveCSS("filter", "none");
    expect(await choice.boundingBox()).toEqual(box);
  }
});

for (const effect of ["blur", "shrink"]) {
  test(
    effect + " reste maximal à mi-parcours puis revient à la normale",
    async ({ page }) => {
      await page.clock.install();
      await page.goto("/labo-sabotages?effet=" + effect);
      await page.clock.pauseAt(
        new Date(await page.evaluate(() => Date.now() + 250)),
      );
      const button = page.getByRole("group").getByRole("button").last();
      const value = () =>
        button.locator("span").evaluate((el, kind) => {
          const css = getComputedStyle(el);
          if (kind === "shrink") return parseFloat(css.fontSize);
          return css.filter === "none" ? 0 : parseFloat(css.filter.slice(5));
        }, effect);
      const normal =
        effect === "blur"
          ? 0
          : await button.evaluate((el) =>
              parseFloat(getComputedStyle(el).fontSize),
            );
      const start = await value();
      expect(start).not.toEqual(normal);
      const box = await button.boundingBox();
      await page.getByText("Démarrer").tap();
      await page.clock.runFor(10000);
      expect(await value()).toBeCloseTo(start, 2);
      await page.clock.runFor(5000);
      expect(await value()).toBeCloseTo((start + normal) / 2, 2);
      expect(await button.boundingBox()).toEqual(box);
      await page.clock.runFor(5000);
      expect(await value()).toBeCloseTo(normal, 2);
      expect(await button.boundingBox()).toEqual(box);
      await page.getByText("Recommencer").tap();
      expect(await value()).toBeCloseTo(start, 2);
    },
  );
}
