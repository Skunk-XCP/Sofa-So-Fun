import { expect, test } from "@playwright/test";

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

test("Quiz Sabotage synchronise la roue, le mini-jeu et le retour au salon", async ({
  browser,
  page,
}) => {
  test.setTimeout(290_000);
  const shield =
    process.env.SOFA_SABOTAGE_TEST_SHIELD === "1" &&
    process.env.SOFA_SABOTAGE_FAST_TEST === "1";
  const tvContext = await browser.newContext({
    viewport: { width: 854, height: 480 },
  });
  const guestContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const observerContext = await browser.newContext();
  try {
    const [tv, guest, observer] = await Promise.all([
      tvContext.newPage(),
      guestContext.newPage(),
      observerContext.newPage(),
    ]);
    await page.goto("/hote");
    await expect(
      page.getByRole("heading", { name: "Créer un salon" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Demandes d’admission" }),
    ).toHaveCount(0);
    await page.getByLabel("Pseudo").fill("Alice Quiz");
    await page.getByRole("button", { name: "Créer un salon" }).click();
    await expect(
      page.getByRole("heading", { name: "Salle d’attente" }),
    ).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Pseudo" })).toHaveCount(0);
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
    await page.getByRole("button", { name: "Connecter la TV" }).click();
    await page.getByRole("button", { name: "Associer l’écran TV" }).click();
    const tvLink = await page
      .getByRole("link", { name: "Ouvrir l’écran associé" })
      .getAttribute("href");
    await tv.goto(tvLink!);
    await expect(
      tv.getByRole("heading", { name: "Scanne pour rejoindre" }),
    ).toBeVisible();
    await expect(
      tv.getByRole("img", { name: "QR code d’invitation" }),
    ).toBeInViewport({ ratio: 1 });

    await page.getByRole("button", { name: "Fermer", exact: true }).click();
    await guest.goto(invite);
    await guest.getByLabel("Pseudo").fill("Jo Quiz");
    await guest.getByRole("button", { name: "Rejoindre" }).click();
    const admissions = page.getByRole("region", {
      name: "Demandes d’admission",
    });
    await expect(
      admissions.getByRole("button", { name: "Accepter Jo Quiz" }),
    ).toBeInViewport();
    await admissions.getByRole("button", { name: "Accepter Jo Quiz" }).click();
    await expect(
      page.getByRole("listitem").filter({ hasText: "Jo Quiz" }),
    ).toBeVisible();
    await observer.goto(invite);
    await observer.getByLabel("Pseudo").fill("Témoin");
    await observer.getByRole("button", { name: "Rejoindre" }).click();
    await admissions.getByRole("button", { name: "Accepter Témoin" }).click();
    await page.getByRole("button", { name: "Réglages du salon" }).click();
    await page
      .getByRole("combobox", { name: "Jeu", exact: true })
      .selectOption("quiz-sabotage");
    await page
      .getByRole("combobox", { name: "Langue des questions" })
      .selectOption("en");
    await page.getByRole("button", { name: "Fermer", exact: true }).click();
    if (process.env.SOFA_SABOTAGE_FAST_TEST === "1") await page.clock.install();
    await Promise.all(
      [guest, observer, page].map((p) =>
        p.getByRole("button", { name: "Je suis prêt" }).click(),
      ),
    );

    if (process.env.SOFA_SABOTAGE_FAST_TEST === "1") {
      const start = page.getByLabel("Départ du mini-jeu");
      await expect(start).toBeVisible();
      await expect(tv.getByLabel("Départ du mini-jeu")).toBeVisible();
      await expect(page.locator('[data-lit="true"]')).toHaveCount(0);
      await expect(start).toHaveCount(0);
      await expect(
        tv.getByText("À vous de jouer sur vos téléphones"),
      ).toBeVisible();
      await expect(
        guest.getByRole("heading", { name: "Mémoire circulaire" }),
      ).toBeVisible();
      const lit = page.locator('[data-lit="true"]');
      const sequence: string[] = [];
      for (let index = 0; index < 6; index++) {
        await expect(lit).toBeVisible();
        sequence.push((await lit.getAttribute("aria-label"))!);
        await page.clock.runFor(850);
      }
      for (const label of sequence)
        await page.getByRole("button", { name: label, exact: true }).tap();
      await expect(
        page.getByRole("heading", { name: "Victoire" }),
      ).toBeVisible();
      await expect(
        page.getByText(/En attente des autres joueurs/),
      ).toBeVisible();
      const sphere = page.getByRole("button", { name: "Ouvrir la sphère" });
      if (process.env.SOFA_SABOTAGE_TEST_ITEMS === "1")
        await page
          .getByRole("button", { name: "Échanger" })
          .tap({ timeout: 22000 });
      await expect(sphere).toBeInViewport({ timeout: 22_000 });
      await expect(
        tv.getByRole("heading", { name: "Récompenses du mini-jeu" }),
      ).toBeVisible();
      await expect(
        guest.getByRole("button", { name: "Ouvrir la sphère" }),
      ).toHaveCount(0);
      await sphere.tap();
      await expect(page.getByText("Tirage en cours…")).toBeVisible();
      await page.clock.runFor(3200);
      await expect(page.getByText("Objet récupéré")).toHaveCount(0);
      await page.clock.runFor(700);
      await expect(page.getByText("Objet récupéré")).toBeVisible();
    } else {
      await expect(tv.getByLabel(/· Accueil/)).toBeVisible();
      await expect(
        tv
          .locator('[data-focus="presenter"] > div')
          .filter({ has: tv.getByLabel(/· Accueil/) }),
      ).toHaveCSS("transform", "matrix(-1, 0, 0, 1, 0, 0)");
      await expect(tv.getByLabel(/· Candidats/)).toBeVisible();
      await expect(
        tv
          .locator('[data-focus="players"] > div')
          .filter({ has: tv.getByLabel(/· Candidats/) }),
      ).toHaveCSS("transform", "none");
      await expect(tv.locator('[data-seat="occupied"]')).toHaveCount(3);
      await expect(tv.locator('[data-seat="empty"]')).toHaveCount(5);
      await expect(tv.getByText("Alice Quiz")).toBeInViewport();
      await expect(
        page.getByRole("button", { name: "Japan", exact: true }),
      ).toHaveCount(0);
      await expect(
        tv.getByRole("heading", {
          name: "Which country has Tokyo as its capital?",
          level: 1,
        }),
      ).toBeInViewport({ ratio: 1, timeout: 15000 });
      await expect(
        tv.getByRole("img", { name: "QR code d’invitation" }),
      ).toHaveCount(0);
      await expect(tv.locator("main[data-host-side]")).toHaveAttribute(
        "data-host-side",
        "left",
      );
      const timer = tv.getByRole("progressbar", { name: "Temps restant" });
      await expect(timer).toBeInViewport({ ratio: 1 });
      await expect(timer).toHaveCSS("direction", "rtl");
      await expect(timer).toHaveAttribute("max", "24000");
      for (const phone of [page, guest]) {
        const slots = phone.getByRole("group");
        await expect(slots.locator("button:disabled")).toHaveCount(4);
        await expect(slots).toHaveText("");
        await expect(phone.getByText("Japan")).toHaveCount(0);
      }
      const initial = Number(await timer.getAttribute("value"));
      await expect
        .poll(async () => Number(await timer.getAttribute("value")))
        .toBeLessThan(initial);
      await expect(
        tv.getByRole("heading", { name: "Scanne pour rejoindre" }),
      ).toHaveCount(0);
      await expect(tv.getByText("Code du salon")).toHaveCount(0);
      await expect(tv.getByRole("list")).toHaveCount(0);
      await expect(tv.getByText("Japan", { exact: true })).toHaveCount(0);
      for (const controller of [page, guest]) {
        await expect(
          controller.getByRole("heading", { name: "Quiz Sabotage" }),
        ).toBeVisible();
        await expect(
          controller.getByText("Which country has Tokyo as its capital?"),
        ).toHaveCount(0);
        await expect(controller.getByText("Code du salon")).toHaveCount(0);
        await expect(controller.getByText("Écran TV")).toHaveCount(0);
        await expect(
          controller.getByRole("button", { name: "Japan", exact: true }),
        ).toBeInViewport();
      }
      const equipped = process.env.SOFA_SABOTAGE_TEST_ITEMS === "1";
      const slot = guest.getByRole("img", {
        name: equipped ? "Objet : Perturbateur" : "Emplacement d’objet vide",
      });
      await expect(slot).toBeInViewport({ ratio: 1 });
      await expect(slot.locator("canvas")).toHaveCount(equipped ? 1 : 0);
      const bounds = await slot.boundingBox();
      expect(Math.abs(bounds!.x + bounds!.width / 2 - 195)).toBeLessThan(1);
      const answer = guest.getByRole("button", { name: "Japan", exact: true });
      await expect
        .poll(async () => Number(await timer.getAttribute("value")))
        .toBeLessThan(17500);
      const position = await answer.boundingBox();
      await answer.click();
      await expect(answer).toHaveAttribute("aria-pressed", "true");
      expect(await answer.boundingBox()).toEqual(position);
      await expect(slot).toBeInViewport({ ratio: 1 });
      await expect(guest.getByText("Réponse enregistrée.")).toBeVisible();
      await expect(
        guest.getByRole("button", { name: "Costa Rica", exact: true }),
      ).toBeDisabled();
      await expect(tv.getByText("Réponses reçues : 1 / 3")).toBeVisible();

      await expect(
        tv.getByRole("heading", { name: "Japan", level: 1 }),
      ).toBeVisible({
        timeout: 30_000,
      });
      await expect(tv.getByText("La réponse est")).toBeVisible();
      await expect(
        tv.getByText("Which country has Tokyo as its capital?"),
      ).toHaveCount(0);
      await expect(tv.locator("main[data-host-side]")).toHaveAttribute(
        "data-host-side",
        "right",
      );
      await expect(
        guest.getByRole("status").filter({ hasText: "+1 point" }),
      ).toBeVisible();
      await expect(guest.getByText("Ton score : 1")).toBeVisible();
      await expect(
        tv.getByText("Who directed the film “Parasite”?"),
      ).toBeVisible({ timeout: 13_000 });
      await expect(
        guest.getByRole("button", { name: "Bong Joon-ho", exact: true }),
      ).toBeEnabled();
      await expect(tv.locator("main[data-host-side]")).toHaveAttribute(
        "data-host-side",
        "right",
      );
      await page.getByRole("button", { name: "Mettre en pause" }).click();
      await expect(tv.getByText("En pause")).toBeVisible();
      const pausedValue = await timer.getAttribute("value");
      await tv.clock.install();
      await tv.clock.runFor(1000);
      await expect(timer).toHaveAttribute("value", pausedValue!);
      await page.getByRole("button", { name: "Reprendre" }).click();
      await guest.getByRole("button", { name: "Reprendre" }).click();
      await observer.getByRole("button", { name: "Reprendre" }).click();
      await expect(tv.getByText("En pause")).toHaveCount(0, {
        timeout: 10_000,
      });
      const wheel = tv.getByRole("heading", { name: "Roue des mini-jeux" });
      await expect(wheel).toBeVisible({ timeout: 95_000 });
      const disc = tv.locator("[data-spinning]");
      const box = await disc.boundingBox();
      if (!box) throw Error("Roue absente");
      expect(Math.abs(box.x + box.width / 2 - 427)).toBeLessThan(2);
      expect(Math.abs(box.y + box.height / 2 - 240)).toBeLessThan(2);
      await expect(disc).toHaveAttribute("data-spinning", "false");
      await expect(disc).toHaveAttribute("data-spinning", "true", {
        timeout: 6000,
      });
      await expect(disc).toHaveAttribute("data-spinning", "false", {
        timeout: 9500,
      });
      const waiting = guest.getByRole("heading", { name: "Regarde la TV" });
      await expect(waiting).toBeVisible();
      const drawHeading = tv.getByRole("heading", { level: 1 });
      await expect(drawHeading).not.toHaveText("Roue des mini-jeux", {
        timeout: 18_000,
      });
      const chosen = await drawHeading.innerText();
      await expect(
        page.getByRole("heading", { name: chosen, exact: true }),
      ).toBeVisible();
      await expect(
        guest.getByRole("heading", { name: chosen, exact: true }),
      ).toBeVisible();
      await expect(tv.getByLabel("Départ du mini-jeu")).toBeVisible();
      await expect(
        guest.getByRole("status", { name: "Départ du mini-jeu" }),
      ).toBeVisible();
      await expect(
        tv.getByText("À vous de jouer sur vos téléphones"),
      ).toBeVisible();
      await expect(
        guest.getByRole("status", { name: "Départ du mini-jeu" }),
      ).toHaveCount(0);
    }
    await expect(tv.getByText("Interlude", { exact: true })).toBeVisible({
      timeout: 28_000,
    });
    if (shield) {
      await expect(page.getByRole("list", { name: "Cibles" })).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Jo Quiz" })).toHaveCount(
        0,
      );
      await page.getByRole("button", { name: "Activer mon bouclier" }).tap();
      await expect(page.getByText(/Bouclier activé/)).toBeVisible();
    }
    await expect(tv.getByText(/Oops|Oups/)).toBeInViewport();
    await expect(tv.getByLabel(/Coin surprise/)).toBeVisible();
    if (process.env.SOFA_SABOTAGE_TEST_ITEMS === "1") {
      const victim = guest.getByRole("button", {
        name: "Alice Quiz",
        exact: true,
      });
      const observed = observer.getByRole("button", {
        name: "Alice Quiz",
        exact: true,
      });
      await victim.tap();
      await expect(observed).toBeEnabled();
      await guest
        .getByRole("button", {
          name: "Envoyer Perturbateur à Alice Quiz",
          exact: true,
        })
        .tap();
      await expect(observed).toBeDisabled();
      await expect(observed).toContainText("Cible déjà prise");
    }
    await expect(
      tv.getByRole("heading", {
        name: "Which country has Ottawa as its capital?",
      }),
    ).toBeVisible({ timeout: 25_000 });
    await expect(
      guest.getByRole("button", { name: "Canada", exact: true }),
    ).toBeEnabled();
    if (shield) {
      await expect(page.getByText("Bouclier actif")).toBeVisible();
      await expect(page.getByText("Perturbateur actif")).toHaveCount(0);
      await expect(guest.getByText("Bouclier actif")).toHaveCount(0);
    } else if (process.env.SOFA_SABOTAGE_TEST_ITEMS === "1") {
      await expect(page.getByText("Perturbateur actif")).toBeInViewport();
      await expect(guest.getByText("Perturbateur actif")).toHaveCount(0);
      const options = (controller: typeof page) =>
        controller
          .getByLabel("Choix de réponse")
          .getByRole("button")
          .allTextContents();
      const original = await options(observer);
      const moving = await options(page);
      expect([...moving].sort()).toEqual([...original].sort());
      await expect
        .poll(() => options(page), { timeout: 2_500 })
        .not.toEqual(moving);
      const next = await options(page);
      await expect
        .poll(() => options(page), { timeout: 2_500 })
        .not.toEqual(next);
      expect(await options(observer)).toEqual(original);
    }
    const speech = tv.locator('[data-scene="reveal"][data-focus="presenter"]');
    await expect(speech).toBeVisible({ timeout: 38000 });
    await expect(speech).toHaveAttribute("data-host-side", "left");
    await expect
      .poll(() =>
        speech.evaluate(
          (el) =>
            el.querySelector("canvas")!.getBoundingClientRect().right <=
            el.querySelector("[lang]")!.getBoundingClientRect().left,
        ),
      )
      .toBe(true);
    const hostCanvas = await speech.locator("canvas").elementHandle();
    // Detect even a brief return to the corner between the last line and the scores.
    await speech.evaluate((stage) => {
      const observer = new MutationObserver((records) => {
        if (
          records.some((record) => record.oldValue === "panel") ||
          stage.getAttribute("data-focus") === "panel"
        )
          stage.setAttribute("data-corner-flash", "true");
        if (stage.getAttribute("data-scene") === "scores")
          observer.disconnect();
      });
      observer.observe(stage, {
        attributes: true,
        attributeOldValue: true,
        attributeFilter: ["data-focus", "data-scene"],
      });
    });
    await expect(
      tv.getByRole("heading", { name: "Classement final" }),
    ).toBeVisible({ timeout: 10000 });
    expect(await hostCanvas?.evaluate((el) => el.isConnected)).toBe(true);
    await expect(tv.locator('[data-scene="scores"]')).not.toHaveAttribute(
      "data-corner-flash",
      "true",
    );
    if (process.env.SOFA_SABOTAGE_FAST_TEST !== "1") {
      const firstPlace = tv.getByRole("listitem").first();
      await expect(firstPlace).toContainText("Jo Quiz");
      await expect(firstPlace).toContainText("1 pts");
    }
    await expect(
      tv.getByRole("img", { name: "QR code d’invitation" }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: "Classement final" }),
    ).toBeVisible();
    await expect(
      tv
        .locator("main > div")
        .filter({ has: tv.getByLabel(/· (Scores|Fin de partie)/) }),
    ).toHaveCSS("transform", "none");
    expect(
      await tv
        .locator('main[data-scene="scores"]')
        .evaluate(
          (el) =>
            el.querySelector("canvas")!.getBoundingClientRect().right <=
            el.querySelector("ol")!.getBoundingClientRect().left,
        ),
    ).toBe(true);
    await Promise.all([tv, page, guest].map(watchReturn));
    await guest.getByRole("button", { name: "Quitter mon classement" }).click();
    await expect(
      tv.getByRole("heading", { name: "Classement final" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Retour au salon" }).click();
    await expect(
      page.getByRole("heading", { name: "Salle d’attente" }),
    ).toBeVisible();
    await expect(
      tv.getByRole("heading", { name: "Classement final" }),
    ).toHaveCount(0);
    await expect(
      tv.getByRole("heading", { name: "Scanne pour rejoindre" }),
    ).toBeVisible();
    await expect(
      tv.getByRole("img", { name: "QR code d’invitation" }),
    ).toBeVisible();
    await expect(
      guest.getByRole("heading", { name: "Ton salon" }),
    ).toBeVisible();
    await Promise.all([tv, page, guest].map(expectCleanReturn));
    await guest.close();
    const start = page.getByRole("button", { name: "Je suis prêt" });
    await expect(tv.getByText("0 / 3")).toBeVisible();
    await expect(start).toHaveAccessibleDescription(
      /Joueurs absents \(Jo Quiz\)/,
    );
    page.once("dialog", (dialog) => void dialog.accept());
    await page.getByLabel("Gérer Jo Quiz").click();
    await page.getByRole("button", { name: "Retirer Jo Quiz" }).click();
    await expect(start).toBeEnabled();
  } finally {
    await Promise.all([
      tvContext.close(),
      guestContext.close(),
      observerContext.close(),
    ]);
  }
});

async function watchReturn(page: import("@playwright/test").Page) {
  await page.evaluate(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => {
      if (
        document.querySelector("main h1")?.textContent === "Écran TV" ||
        document.querySelector("main nav")
      )
        root.dataset.legacyFlash = "true";
      if (
        document.querySelector("main h2")?.textContent ===
          "Scanne pour rejoindre" &&
        !document.querySelector("main img")
      )
        root.dataset.missingQr = "true";
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });
}
async function expectCleanReturn(page: import("@playwright/test").Page) {
  await expect(page.locator("html")).not.toHaveAttribute(
    "data-legacy-flash",
    "true",
    { timeout: 300 },
  );
  await expect(page.locator("html")).not.toHaveAttribute(
    "data-missing-qr",
    "true",
    { timeout: 300 },
  );
}
test("Retour direct au salon après interruption du quiz", async ({
  page,
  browser,
}) => {
  const tv = await browser.newPage({ viewport: { width: 854, height: 480 } });
  const guest = await browser.newPage();
  try {
    await page.goto("/hote?game=quiz-sabotage");
    await page.getByLabel("Pseudo").fill("Alice");
    await page.getByRole("button", { name: "Créer un salon" }).click();
    await page.getByText("Connecter la TV").click();
    await page.getByText("Associer l’écran TV").click();
    const link = await page
      .getByRole("link", { name: "Ouvrir l’écran associé" })
      .getAttribute("href");
    await tv.goto(link!);
    await page.getByRole("button", { name: "Fermer", exact: true }).click();
    const code = await page.locator("strong").first().innerText();
    await guest.goto("/jouer");
    await guest.getByLabel("Pseudo").fill("Jo");
    await guest.getByLabel("Code du salon").fill(code);
    await guest.getByRole("button", { name: "Rejoindre" }).click();
    await page.getByRole("button", { name: "Accepter Jo" }).click();
    const qr = tv.getByRole("img", { name: "QR code d’invitation" });
    await expect(qr).toBeVisible();
    const src = await qr.getAttribute("src");
    await Promise.all(
      [page, guest].map((p) => p.getByText("Je suis prêt").click()),
    );
    await expect(qr).toHaveCount(0);
    if (process.env.SOFA_SABOTAGE_FAST_TEST === "1") {
      await page.getByRole("button", { name: "Mettre en pause" }).click();
    } else await expect(tv.locator('[data-scene="intro"]')).toBeVisible();
    await Promise.all([tv, page, guest].map(watchReturn));
    page.once("dialog", (d) => void d.accept());
    await page.getByRole("button", { name: "Interrompre la partie" }).click();
    await page.getByRole("button", { name: "Retour au salon" }).click();
    await expect(qr).toHaveAttribute("src", src!);
    await expect(tv.getByText("0 / 2")).toBeVisible();
    await expect(page.getByText("Je suis prêt")).toBeEnabled();
    await expect(guest.getByText("Je suis prêt")).toBeEnabled();
    await Promise.all([tv, page, guest].map(expectCleanReturn));
  } finally {
    await tv.close();
    await guest.close();
  }
});
