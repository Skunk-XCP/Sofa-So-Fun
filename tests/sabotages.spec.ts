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
      ).toBeLessThan(18);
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
      await page.clock.runFor(3800);
      await expect(choices.first()).toBeDisabled();
      await page.clock.runFor(1200);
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
