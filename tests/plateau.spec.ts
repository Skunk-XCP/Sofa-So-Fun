import { test, expect } from "@playwright/test";
test("Le plateau se rejoue sans salon ni manette", async ({ page }) => {
  await page.goto("/labo-plateau");
  await expect(page.getByLabel("Vince Volt · Parole")).toBeVisible();
  await page.mouse.click(100, 100);
  await expect(page.getByRole("heading", { name: /Aux échecs/ })).toBeVisible();
  await page.keyboard.press("ArrowRight");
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

test("Une seule question sur la TV Cast, choix privés et arrêt sur la réponse", async ({
  page,
  browser,
}) => {
  test.skip(!process.env.VITE_CAST_RECEIVER_ID, "Compilation Cast requise");
  const tv = await browser.newPage();
  try {
    await tv.route(/cast_receiver_framework\.js$/, (r) =>
      r.fulfill({
        contentType: "application/javascript",
        body: `window.cast={framework:{CastReceiverContext:{getInstance:()=>({addCustomMessageListener(ns,cb){window.receive=cb},start(){}})}}}`,
      }),
    );
    await tv.goto("/tv?cast=1");
    await tv.waitForFunction(() => !!Reflect.get(window, "receive"));
    await page.exposeFunction("relay", (data: unknown) =>
      tv.evaluate(
        (value) => Reflect.get(window, "receive")({ data: value }),
        data,
      ),
    );
    await page.route(/cast_sender.js/, (r) =>
      r.fulfill({
        contentType: "application/javascript",
        body: `
 let session=null;
 const c={setOptions(){},addEventListener(){},removeEventListener(){},getCurrentSession:()=>session,async requestSession(){session={sendMessage:(ns,data)=>window.relay(data)}}};
 window.cast={framework:{CastContext:{getInstance:()=>c},CastContextEventType:{SESSION_STATE_CHANGED:"state"},SessionState:{}}};
 window.__onGCastApiAvailable(true);`,
      }),
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await page.clock.install();
    await page.goto("/hote?test=plateau");
    await page.getByText("Diffuser").click();
    await page.getByText("Lancer le test").click();
    await expect(tv.getByLabel("Vince Volt · Parole")).toBeVisible();
    await expect(page.getByRole("group")).toHaveCount(0);
    await page.clock.fastForward(5600);
    await expect(tv.getByRole("heading", { name: /Aux échecs/ })).toBeVisible();
    await expect(tv.getByText("Le cavalier")).toHaveCount(0);
    await expect(page.getByRole("group").getByRole("button")).toHaveCount(4);
    await expect(
      page.getByRole("group").locator("button:disabled"),
    ).toHaveCount(4);
    await expect(page.getByRole("group")).toHaveText("");
    await expect(page.getByText("Le cavalier")).toHaveCount(0);
    await expect(tv.getByRole("progressbar")).toHaveAttribute("max", "24000");
    await page.clock.fastForward(4100);
    await page.getByRole("button", { name: "Le cavalier" }).click();
    await expect(tv.getByText(/Réponses reçues : 1/)).toBeVisible();
    await page.clock.fastForward(20000);
    await expect(page.getByRole("group")).toHaveCount(0);
    await expect(tv.getByLabel("Vince Volt · Surprise")).toBeVisible();
    await page.clock.fastForward(7200);
    await expect(
      tv.getByRole("heading", { name: "Le cavalier" }),
    ).toBeVisible();
    await page.clock.fastForward(20000);
    await expect(page.getByText("Bonne réponse !")).toBeVisible();
    await expect(
      tv.getByRole("heading", { name: "Le cavalier" }),
    ).toBeVisible();
    await page.getByText("Rejouer").click();
    await expect(tv.getByLabel("Vince Volt · Parole")).toBeVisible();
  } finally {
    await tv.close();
  }
});
