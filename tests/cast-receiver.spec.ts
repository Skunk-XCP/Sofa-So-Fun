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
    await tv.evaluate(() =>
      Reflect.get(
        window,
        "receivePairing",
      )({ scene: "catalog", lang: "en", progress: 1 }),
    );
    await expect(tv.locator('[data-scene="catalog"]')).toBeVisible();
    await expect(tv.getByRole("link")).toHaveCount(0);
    await tv.evaluate(() =>
      Reflect.get(
        window,
        "receivePairing",
      )({ scene: "catalog", lang: "en", progress: 1, theme: "summer" }),
    );
    await expect(tv.locator("picture[data-theme]")).toHaveAttribute(
      "data-theme",
      "summer",
    );
    await tv.evaluate(() =>
      Reflect.get(
        window,
        "receivePairing",
      )({ scene: "home", lang: "en", progress: 0, theme: "invalid" }),
    );
    await expect(tv.locator("picture[data-theme]")).toHaveAttribute(
      "data-theme",
      "summer",
    );
    await tv.evaluate(() =>
      Reflect.get(
        window,
        "receivePairing",
      )({ scene: "login", lang: "fr", progress: 1 }),
    );
    await expect(tv.locator('[data-scene="catalog"]')).toBeVisible();
    await page.goto("/hote");
    await page.getByLabel("Pseudo").fill("Alice Cast");
    await page.getByRole("button", { name: "Créer un salon" }).click();
    await page.getByRole("button", { name: "Connecter la TV" }).click();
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
    await expect(
      tv.getByRole("heading", { name: "Scanne pour rejoindre" }),
    ).toBeVisible();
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

test("Projection du salon public puis association automatique du quiz", async ({
  page,
}) => {
  test.skip(
    !process.env.VITE_CAST_RECEIVER_ID,
    "Requiert une compilation avec un ID de recette",
  );
  await page.route(/cast_sender.js/, (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `
let current=null;
window.sent=[];
const context={
setOptions(){},addEventListener(){},removeEventListener(){},
getCurrentSession:()=>current,
async requestSession(){current={async sendMessage(ns,data){window.sent.push(data)}}}
};
window.cast={framework:{CastContext:{getInstance:()=>context},CastContextEventType:{SESSION_STATE_CHANGED:"state"},SessionState:{}}};
window.__onGCastApiAvailable(true);
`,
    }),
  );
  await page.clock.setFixedTime(new Date("2027-03-20T12:00:00Z"));
  await page.goto("/fr");
  await page.getByRole("button", { name: "Diffuser" }).click();
  await page.mouse.wheel(0, 2000);
  await expect
    .poll(() =>
      page.evaluate(() => Reflect.get(window, "sent").at(-1)?.progress),
    )
    .toBe(0.5);
  await expect
    .poll(() => page.evaluate(() => Reflect.get(window, "sent").at(-1)?.theme))
    .toBe("spring");
  await page.mouse.wheel(0, 2000);
  await expect
    .poll(() =>
      page.evaluate(() => Reflect.get(window, "sent").at(-1)?.progress),
    )
    .toBe(1);
  await page.getByRole("button", { name: "Vers le buzzer" }).click();
  await expect
    .poll(() => page.evaluate(() => Reflect.get(window, "sent").at(-1)?.scene))
    .toBe("right");
  await page.getByRole("link", { name: "Quiz Sabotage" }).click();
  await expect
    .poll(() => page.evaluate(() => Reflect.get(window, "sent").at(-1)?.scene))
    .toBe("quiz");

  await expect(page.getByLabel("Pseudo")).toHaveCount(0);
  await page.getByRole("button", { name: "Jouer", exact: true }).click();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          Reflect.get(window, "sent").filter(
            (m: { pairing?: string }) => m.pairing,
          ).length,
      ),
    )
    .toBe(1);
  await page.getByRole("button", { name: "Modifier mon pseudo" }).click();
  await page
    .getByRole("textbox", { name: "Mon pseudo" })
    .fill("Pseudo confidentiel");
  await page.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(
    page.getByText("Pseudo confidentiel", { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() =>
      JSON.stringify(Reflect.get(window, "sent")).includes(
        "Pseudo confidentiel",
      ),
    ),
  ).toBe(false);
});
