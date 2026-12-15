import { test, expect } from "@playwright/test";
test.use({
  viewport: { width: 360, height: 740 },
  isMobile: true,
  hasTouch: true,
});
test("le guide simule une attaque sans créer de salon", async ({ page }) => {
  await page.clock.install();
  await page.goto("/hote");
  await page.getByText("Comment jouer ?").tap();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeInViewport({ ratio: 1 });
  await expect(dialog.locator("option")).toHaveCount(17);
  const target = dialog.getByText("Player B", { exact: false });
  await page.clock.runFor(1500);
  await expect(target).toHaveAttribute("data-state", "selected");
  await dialog.getByText("Pause").tap();
  await page.clock.runFor(3000);
  await expect(target).toHaveAttribute("data-state", "selected");
  await dialog.getByText("Lire").tap();
  await page.clock.runFor(2200);
  await expect(target).toHaveAttribute("data-state", "taken");
  await page.clock.runFor(2600);
  await expect(target).toHaveAttribute("data-state", "idle");
  await dialog.getByRole("button", { name: "English" }).tap();
  await expect(dialog.getByRole("heading")).toHaveText("Attack");
  for (let i = 1; i < 17; i++) {
    await dialog.locator("select").selectOption(String(i));
    await page.clock.runFor(1800);
    await expect(dialog).not.toContainText(/red planet|Mars|Jupiter/i);
    if (await dialog.getByRole("heading", { name: "Mini-games" }).count()) {
      await expect(dialog.getByRole("listitem")).toHaveCount(5);
      await expect(dialog.locator("[data-demo]")).toHaveCount(0);
      await expect(dialog.getByText("Pause")).toHaveCount(0);
    } else await expect(dialog.locator("[data-demo]")).toBeVisible();
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  }
  await dialog.getByRole("button", { name: "Close" }).tap();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByLabel("Pseudo")).toBeVisible();
});
test("le guide respecte la réduction des animations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/jouer");
  await page.getByText("Comment jouer ?").tap();
  await expect(page.getByRole("button", { name: "Lire" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("lien direct sans connexion à un salon", async ({ page }) => {
  const sockets: string[] = [];
  page.on("websocket", (socket) => sockets.push(socket.url()));
  await page.goto("/jouer?guide=quiz");
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(sockets).toHaveLength(0);
  await page.getByRole("button", { name: "Fermer" }).tap();
  await expect(page.getByLabel("Pseudo")).toBeVisible();
});

test("guide français sans question du quiz, avec une seule liste des mini-jeux", async ({
  page,
}) => {
  await page.goto("/jouer?guide=quiz");
  const guide = page.getByRole("dialog");
  const select = guide.locator("select");
  await expect(select.locator("option")).not.toContainText(["Répondre"]);
  await select.selectOption({ label: "Sphère mystère" });
  await expect(guide).toContainText("Remporte un mini-jeu");
  await select.selectOption({ label: "Conserver ou échanger" });
  await expect(guide).toContainText(
    "Si tu perds ou ne choisis rien, tu gardes ton objet",
  );
  await select.selectOption({ label: "Mini-jeux" });
  await expect(guide.getByRole("listitem")).toHaveCount(5);
  await expect(guide.getByText("Bonneteau")).toBeVisible();
  await select.selectOption({ label: "Perturbateur" });
  await expect(guide).not.toContainText(/planète rouge|Mars|Jupiter/i);
  await expect(guide).toContainText("Réponse A");
});
