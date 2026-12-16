import { test, expect } from "@playwright/test";
test("Le plateau se rejoue sans salon ni manette", async ({ page }) => {
  await page.goto("/labo-plateau");
  await expect(page.getByLabel("Vince Volt · Parole")).toBeVisible();
  await page.mouse.click(100, 100);
  await expect(page.getByRole("heading", { name: /Aux échecs/ })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("La réponse est…")).toBeVisible({
    timeout: 7000,
  });
  await expect(page.getByText("Le cavalier")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Le cavalier" }),
  ).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.mouse.click(100, 100);
  await expect(page.getByLabel("Vince Volt · Parole")).toBeVisible();
  await page.goto("/labo-plateau?animateur=jojo");
  await expect(page.getByLabel("Jojo Boom · Parole")).toBeVisible();
});
