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
    await page.getByRole("button", { name: "Connecter la TV" }).click();
    await page.getByRole("button", { name: "Associer l’écran TV" }).click();
    const pair = await page
      .getByRole("link", { name: "Ouvrir l’écran associé" })
      .getAttribute("href");
    await page.getByRole("button", { name: "Fermer", exact: true }).click();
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
    const ready = { name: "Je suis prêt" };
    await page.getByRole("button", ready).click();
    await expect(tv.getByText("1 / 3")).toBeVisible();
    await page.getByRole("button", { name: "Annuler", exact: true }).click();
    await expect(tv.getByText("0 / 3")).toBeVisible();
    await Promise.all(
      [page, jo].map((p) => p.getByRole("button", ready).click()),
    );
    await expect(tv.getByText("2 / 3")).toBeVisible();
    await expect(
      tv.getByRole("img", { name: "Prêt", exact: true }),
    ).toHaveCount(2);
    await sam.getByRole("button", ready).click();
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

test("Salon complet sur petit mobile et téléviseur", async ({
  page,
  browser,
}) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/hote?game=quiz-sabotage");
  await page.getByLabel("Pseudo").fill("Skunk");
  await page.getByRole("button", { name: "Créer un salon" }).click();
  const launch = page.getByRole("button", { name: "Je suis prêt" });
  await expect(launch).toBeDisabled();
  await expect(page.getByText("Demandes d’admission")).toHaveCount(0);
  await expect(page.getByText("Quitter le salon")).not.toBeVisible();
  const code = await page.locator("strong").first().innerText();
  await page.getByText("Connecter la TV").click();
  await page.getByText("Associer l’écran TV").click();
  const link = await page
    .getByRole("link", { name: "Ouvrir l’écran associé" })
    .getAttribute("href");
  await page.getByRole("button", { name: "Fermer", exact: true }).click();
  const tv = await browser.newPage({ viewport: { width: 854, height: 480 } });
  const guests = [];
  try {
    await tv.goto(link!);
    await expect(tv.getByText("Skunk")).toBeVisible();
    for (let i = 1; i <= 11; i++) {
      const guest = await browser.newPage({
        viewport: { width: 360, height: 740 },
      });
      guests.push(guest);
      await guest.goto("/jouer");
      const name = "W".repeat(21) + "-" + i;
      await guest.getByLabel("Pseudo").fill(name);
      await guest.getByLabel("Code du salon").fill(code);
      await guest.getByRole("button", { name: "Rejoindre" }).click();
      await page
        .getByRole("button", { name: "Accepter " + name, exact: true })
        .click();
      await expect(
        guest.getByRole("heading", { name: "Ton salon" }),
      ).toBeVisible();
      await expect(
        guest.getByRole("button", { name: "Lancer la partie" }),
      ).toHaveCount(0);
    }
    await Promise.all(
      guests.map((g) =>
        g.getByRole("button", { name: "Je suis prêt" }).click(),
      ),
    );
    await expect(tv.getByText("11 / 12")).toBeVisible();
    await expect(tv.getByRole("listitem")).toHaveCount(12);
    await expect(launch).toBeEnabled();
    await expect(launch).toBeInViewport({ ratio: 1 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(360);
    for (const [width, height] of [
      [854, 480],
      [1280, 720],
      [1920, 1080],
    ]) {
      await tv.setViewportSize({ width, height });
      await expect(
        tv.getByRole("img", { name: "QR code d’invitation" }),
      ).toBeInViewport({ ratio: 1 });
      await expect(tv.getByRole("listitem").last()).toBeInViewport({
        ratio: 1,
      });
      expect(
        await tv
          .locator("li")
          .evaluateAll((rows) =>
            rows.every(
              (r) =>
                r.scrollWidth <= r.clientWidth &&
                r.getBoundingClientRect().bottom <= innerHeight * 0.96,
            ),
          ),
      ).toBe(true);
    }
  } finally {
    await Promise.all([tv, ...guests].map((p) => p.close()));
  }
});
