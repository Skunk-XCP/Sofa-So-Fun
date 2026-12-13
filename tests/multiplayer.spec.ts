import { expect, test } from "@playwright/test";

test("hôte, deux joueurs et TV suivent les admissions et la partie", async ({
  browser,
  page,
}) => {
  const tvContext = await browser.newContext({
    viewport: { width: 854, height: 480 },
  });
  const one = await browser.newContext();
  const two = await browser.newContext();
  try {
    const [tv, firstJo, sam] = await Promise.all([
      tvContext.newPage(),
      one.newPage(),
      two.newPage(),
    ]);
    let jo = firstJo;
    await page.goto("/hote");
    await page.getByLabel("Pseudo").fill("Alice");
    await page.getByRole("button", { name: "Créer un salon" }).click();
    await page.evaluate(() => {
      Object.defineProperty(navigator, "share", {
        value: async ({ url }: ShareData) =>
          sessionStorage.setItem("shared-invitation", url ?? ""),
      });
    });
    await page
      .getByRole("button", { name: "Partager le lien d’invitation" })
      .click();
    const invite = await page.evaluate(() =>
      sessionStorage.getItem("shared-invitation")!,
    );
    const code = await page
      .locator("strong")
      .filter({ hasText: /^\d{6}$/ })
      .innerText();
    await page.getByRole("button", { name: "Associer l’écran TV" }).click();
    const pair = await page
      .getByRole("link", { name: "Ouvrir l’écran associé" })
      .getAttribute("href");
    await tv.goto(pair!);
    await expect(
      tv.getByRole("img", { name: "QR code d’invitation" }),
    ).toBeVisible();

    async function expectInvitationOnScreen() {
      const qr = tv.getByRole("img", { name: "QR code d’invitation" });
      const code = tv.getByText(/^Code du salon/);
      await expect(qr).toBeInViewport({ ratio: 1 });
      await expect(code).toBeInViewport({ ratio: 1 });
      const qrBox = await qr.boundingBox();
      const codeBox = await code.boundingBox();
      expect(codeBox!.y).toBeGreaterThanOrEqual(qrBox!.y + qrBox!.height);
      expect(
        await tv.evaluate(() => document.documentElement.scrollHeight),
      ).toBe(480);
    }
    await expectInvitationOnScreen();

    await jo.goto(invite);
    await sam.goto("/jouer");
    await sam.getByLabel("Code du salon").fill(code);
    for (const [client, name] of [
      [jo, "Jo"],
      [sam, "Sam"],
    ] as const) {
      await client.getByLabel("Pseudo").fill(name);
      await client.getByRole("button", { name: "Rejoindre" }).click();
      await expect(client.getByRole("status")).toHaveText(
        "En attente d’approbation",
      );
      await page.getByRole("button", { name: "Accepter " + name }).click();
    }
    await expect(tv.getByRole("listitem")).toHaveCount(3);
    await page.getByRole("button", { name: "Lancer la partie" }).click();
    await jo.getByRole("button", { name: "Envoyer un signal" }).click();
    await expect(tv.getByText("Signaux reçus : 1")).toBeVisible();
    await expect(
      tv.getByRole("button", { name: "Envoyer un signal" }),
    ).toHaveCount(0);
    await sam.getByRole("button", { name: "Mettre en pause" }).click();
    await expect(
      tv.getByRole("heading", { name: "Partie en pause" }),
    ).toBeVisible();
    await expectInvitationOnScreen();
    await jo.close();
    jo = await one.newPage();
    await jo.goto(invite);
    await expect(jo.getByText("Signaux reçus : 1")).toBeVisible();
    await Promise.all(
      [page, jo, sam].map((client) =>
        client.getByRole("button", { name: "Reprendre", exact: true }).click(),
      ),
    );
    await expect(
      tv.getByRole("heading", { name: "Partie en cours" }),
    ).toBeVisible({ timeout: 8000 });
    await expect(
      jo.getByRole("button", { name: "Envoyer un signal" }),
    ).toBeDisabled();
    await page.getByRole("button", { name: "Proposer le rôle à Sam" }).click();
    await sam.getByRole("button", { name: "Devenir hôte" }).click();
    await expect(
      sam.getByRole("heading", { name: "Administration du salon" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Administration du salon" }),
    ).toHaveCount(0);
  } finally {
    await Promise.all([tvContext.close(), one.close(), two.close()]);
  }
});
