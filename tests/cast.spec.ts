import { expect, test } from "@playwright/test";

const origin = "http://127.0.0.1:4174";

test("le serveur Cast fournit les médias et limite les routes", async ({
  request,
}) => {
  expect((await request.get(origin)).ok()).toBe(true);
  for (const screen of ["a", "b"]) {
    const response = await request.get(`${origin}/test-${screen}.mp4`, {
      headers: { Range: "bytes=0-31" },
    });
    expect(response.status()).toBe(206);
    expect(response.headers()["content-type"]).toBe("video/mp4");
    expect(response.headers()["access-control-allow-origin"]).toBe("*");
    expect(response.headers()["x-robots-tag"]).toBe("noindex");
    expect((await response.body()).toString("ascii", 4, 8)).toBe("ftyp");
  }
  expect((await request.get(origin + "/package.json")).status()).toBe(404);
  expect((await request.get(origin + "/api/status")).status()).toBe(404);
});

test("l’émetteur envoie A et B puis désactive ses commandes en fin de session", async ({
  page,
}) => {
  await page.route(/cast_sender\.js\?loadCastFramework=1$/, (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `
        let currentSession;
        const listeners = new Map();
        const context = {
          setOptions: (options) => { window.castOptions = options; },
          addEventListener: (event, listener) => listeners.set(event, listener),
          getCurrentSession: () => currentSession,
          getCastState: () => "NOT_CONNECTED",
        };
        window.cast = { framework: {
          CastContext: { getInstance: () => context },
          CastContextEventType: { CAST_STATE_CHANGED: "cast", SESSION_STATE_CHANGED: "session" },
          CastState: { NO_DEVICES_AVAILABLE: "NO_DEVICES_AVAILABLE" },
        }};
        window.chrome ??= {};
        window.chrome.cast = {
          AutoJoinPolicy: { ORIGIN_SCOPED: "ORIGIN_SCOPED" },
          media: {
            DEFAULT_MEDIA_RECEIVER_APP_ID: "CC1AD845",
            StreamType: { BUFFERED: "BUFFERED" },
            MediaInfo: class { constructor(url, type) { this.url = url; this.type = type; } },
            LoadRequest: class { constructor(media) { this.media = media; } },
          },
        };
        document.querySelector("google-cast-launcher").addEventListener("click", () => {
          currentSession = { loadMedia: async (request) => { window.lastLoad = request; } };
          listeners.get("session")();
        });
        window.disconnectTestReceiver = () => {
          currentSession = undefined;
          listeners.get("session")();
        };
        window.__onGCastApiAvailable(true);
      `,
    }),
  );

  await page.goto(origin);
  const a = page.getByRole("button", { name: "Afficher A" });
  await expect(a).toBeDisabled();
  await expect(page.getByRole("status")).toContainText("Touchez l’icône Cast");
  await page.locator("google-cast-launcher").dispatchEvent("click");
  for (const screen of ["A", "B"]) {
    await page.getByRole("button", { name: `Afficher ${screen}` }).click();
    await expect(page.getByRole("status")).toContainText(
      `Écran ${screen} envoyé`,
    );
    expect(await page.evaluate(() => Reflect.get(window, "lastLoad"))).toEqual({
      media: {
        url: `${origin}/test-${screen.toLowerCase()}.mp4`,
        type: "video/mp4",
        streamType: "BUFFERED",
      },
      autoplay: true,
    });
  }
  await page.evaluate(() => Reflect.get(window, "disconnectTestReceiver")());
  await expect(a).toBeDisabled();
});
