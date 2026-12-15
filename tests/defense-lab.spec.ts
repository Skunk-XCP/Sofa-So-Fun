import { test, expect } from "@playwright/test";
test.use({
  viewport: { width: 360, height: 720 },
  isMobile: true,
  hasTouch: true,
});
test("duel en temps réel avec un témoin sans défense", async ({
  page,
  context,
}) => {
  const control = await context.newPage();
  await Promise.all(
    [page, control].map(async (p) => {
      await p.goto("/labo-defenses");
      await p.getByRole("button", { name: "Commencer" }).tap();
    }),
  );
  const who = (name: string) => page.getByRole("region", { name });
  for (const [button, verdict] of [
    ["Activer mon bouclier", "Attaque bloquée"],
    ["Activer mon miroir", "Attaque renvoyée"],
  ]) {
    const activate = page.getByRole("button", { name: button });
    await expect(activate).toBeInViewport({ ratio: 1 });
    await activate.tap();
    await expect(page.getByText("Défense activée")).toBeVisible();
    await expect(page.getByRole("status")).toHaveText(verdict, {
      timeout: 5500,
    });
    await expect(who("Toi").getByText("Aucun effet")).toBeVisible();
    await expect(
      who("Joueur PC").getByText(
        verdict === "Attaque bloquée" ? "Aucun effet" : "Perturbateur",
      ),
    ).toBeVisible();
    await expect(
      control.getByRole("region", { name: "Toi" }).getByText("Perturbateur"),
    ).toBeVisible();
    if (verdict === "Attaque renvoyée") {
      const answers = who("Joueur PC").getByRole("button");
      const initial = await answers.allTextContents();
      await expect
        .poll(() => answers.allTextContents(), {
          timeout: 1700,
          intervals: [100],
        })
        .not.toEqual(initial);
    }
  }
  await expect(page.getByText("Bilan du duel")).toBeVisible();
  await expect(control.getByText("Défense non activée")).toHaveCount(2);
});
