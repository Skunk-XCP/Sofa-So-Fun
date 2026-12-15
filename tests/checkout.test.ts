import Fastify from "fastify";
import { expect, test, vi } from "vitest";
import Stripe from "stripe";
import { registerTestCheckout } from "../apps/server/src/checkout";

const secret = "whsec_local_fixture";
const env = {
  STRIPE_TEST_SECRET: "sk_test_fixture",
  STRIPE_TEST_WEBHOOK: secret,
  STRIPE_TEST_PRICE: "price_fixture",
  SOFA_TEST_ORIGIN: "https://sofa.example",
};
test("Aucun paiement sans base ou en configuration réelle", async () => {
  for (const [save, key] of [
    [undefined, env.STRIPE_TEST_SECRET],
    [vi.fn(), "sk_live_fixture"],
  ] as const) {
    const app = Fastify();
    registerTestCheckout(app, save, { ...env, STRIPE_TEST_SECRET: key });
    expect((await app.inject("/api/pass")).json()).toEqual({ enabled: false });
    expect(
      (await app.inject({ method: "POST", url: "/api/pass/checkout" }))
        .statusCode,
    ).toBe(404);
    await app.close();
  }
});
test("Le serveur contrôle l’origine, la signature, le mode et le statut du règlement", async () => {
  const save = vi.fn();
  const app = Fastify();
  registerTestCheckout(app, save, env);
  expect((await app.inject("/api/pass")).json()).toEqual({ enabled: true });
  expect(
    (
      await app.inject({
        method: "POST",
        url: "/api/pass/checkout",
        headers: { origin: "https://other.example" },
        payload: { lang: "fr" },
      })
    ).statusCode,
  ).toBe(403);
  async function simulate(paid: boolean, live: boolean, valid: boolean) {
    const payload = JSON.stringify({
      type: "checkout.session.completed",
      livemode: live,
      data: {
        object: {
          mode: "payment",
          id: "cs_test_fixture",
          livemode: live,
          amount_total: 123,
          currency: "eur",
          payment_status: paid ? "paid" : "unpaid",
          metadata: { sofaTestPass: env.STRIPE_TEST_PRICE },
        },
      },
    });
    const header = Stripe.webhooks.generateTestHeaderString({
      payload,
      secret,
    });
    return (
      await app.inject({
        method: "POST",
        url: "/api/pass/webhook",
        headers: {
          "stripe-signature": valid ? header : "invalid",
          "content-type": "application/json",
        },
        payload,
      })
    ).statusCode;
  }
  expect(await simulate(true, false, false)).toBe(400);
  expect(await simulate(false, false, true)).toBe(204);
  expect(await simulate(true, true, true)).toBe(204);
  expect(save).not.toHaveBeenCalled();
  expect(await simulate(true, false, true)).toBe(204);
  expect(save).toHaveBeenCalledWith("cs_test_fixture", 123, "eur");
  await app.close();
});
