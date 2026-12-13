import { expect, test } from "@playwright/test";

test("le récepteur personnalisé simulé s’associe et reçoit une projection en direct", async ({
  browser,
  page,
}) => {
  const tvContext = await browser.newContext();
  try {
    const tv = await tvContext.newPage();
    await tv.route(/cast_receiver_framework\.js$/, (route) =>
      route.fulfill({
        contentType: "application/javascript",
        body: `
          window.cast = { framework: { CastReceiverContext: { getInstance: () => ({
            addCustomMessageListener(namespace, callback) {
              window.receiverChannel = namespace;
              window.receivePairing = (data) => callback({data});
            },
            start() {},
          }) } } };
        `,
      }),
    );
    await tv.goto("/tv?cast=1");
    await tv.waitForFunction(
      () =>
        Reflect.get(window, "receiverChannel") ===
        "urn:x-cast:com.sofasofun.room",
    );
    await page.goto("/hote");
    await page.getByLabel("Pseudo").fill("Alice Cast");
    await page.getByRole("button", { name: "Créer un salon" }).click();
    await page.getByRole("button", { name: "Associer l’écran TV" }).click();
    const href = await page
      .getByRole("link", { name: "Ouvrir l’écran associé" })
      .getAttribute("href");
    const pairing = new URLSearchParams(new URL(href!).hash.slice(1)).get(
      "pair",
    );
    await tv.evaluate(
      (token) => Reflect.get(window, "receivePairing")({ pairing: token }),
      pairing,
    );
    await expect(tv.getByText("Écran associé")).toBeVisible();
    await page
      .getByRole("button", { name: "Verrouiller les admissions", exact: true })
      .click();
    await tv.reload();
    await expect(tv.getByText("Alice Cast")).toBeVisible();
    await expect(
      tv.getByRole("button", { name: "Déverrouiller les admissions" }),
    ).toHaveCount(0);
    await page.getByRole("button", { name: "Dissocier la TV" }).click();
    await expect(tv.getByText("Session terminée.")).toBeVisible();
  } finally {
    await tvContext.close();
  }
});
