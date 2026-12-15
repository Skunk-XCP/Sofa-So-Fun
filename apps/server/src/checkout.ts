import type { FastifyInstance } from "fastify";
import Stripe from "stripe";
import { publicCatalog } from "@sofa/shared/public-routes";

type Save = (id: string, amount: number, currency: string) => Promise<void>;
export function registerTestCheckout(
  app: FastifyInstance,
  save: Save | undefined,
  env: NodeJS.ProcessEnv = process.env,
) {
  const {
    STRIPE_TEST_SECRET: key,
    STRIPE_TEST_PRICE: price,
    STRIPE_TEST_WEBHOOK: secret,
    SOFA_TEST_ORIGIN: origin,
  } = env;
  const enabled = !!(
    save &&
    key?.startsWith("sk_test_") &&
    price &&
    /^price_[a-zA-Z0-9]+$/.test(price) &&
    secret?.startsWith("whsec_") &&
    origin &&
    /^https:\/\/[a-z\d.-]+(:\d+)?$/i.test(origin)
  );
  app.get("/api/pass", (_req, reply) =>
    reply.header("Cache-Control", "no-store").send({ enabled }),
  );
  if (!enabled || !save || !key || !secret || !price || !origin) return;
  const stripe = new Stripe(key, { maxNetworkRetries: 1, timeout: 8000 });
  let windowStart = 0,
    attempts = 0;
  app.post("/api/pass/checkout", async (req, reply) => {
    if (req.headers.origin !== origin) return reply.code(403).send();
    const lang = (req.body as { lang?: unknown } | null)?.lang;
    if (lang !== "fr" && lang !== "en") return reply.code(400).send();
    if (Date.now() - windowStart > 60000) {
      windowStart = Date.now();
      attempts = 0;
    }
    if (++attempts > 20) return reply.code(429).send();
    const back = origin + publicCatalog[lang].pass;
    try {
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        locale: lang,
        line_items: [{ price, quantity: 1 }],
        metadata: { sofaTestPass: price },
        success_url: back + "?checkout=return",
        cancel_url: back + "?checkout=cancel",
      });
      if (
        session.livemode ||
        !session.url ||
        new URL(session.url).origin !== "https://checkout.stripe.com"
      )
        return reply.code(502).send();
      return reply
        .header("Cache-Control", "no-store")
        .send({ url: session.url });
    } catch {
      return reply.code(503).send();
    }
  });
  app.register(async (webhook) => {
    webhook.addContentTypeParser(
      "application/json",
      { parseAs: "buffer" },
      (_req, body, done) => done(null, body),
    );
    webhook.post("/api/pass/webhook", async (req, reply) => {
      const sig = req.headers["stripe-signature"];
      if (typeof sig !== "string" || !Buffer.isBuffer(req.body))
        return reply.code(400).send();
      let event: Stripe.Event;
      try {
        event = stripe.webhooks.constructEvent(req.body, sig, secret);
      } catch {
        return reply.code(400).send();
      }
      if (
        !event.livemode &&
        (event.type === "checkout.session.completed" ||
          event.type === "checkout.session.async_payment_succeeded")
      ) {
        const session = event.data.object;
        if (
          !session.livemode &&
          session.mode === "payment" &&
          session.metadata?.sofaTestPass === price &&
          session.payment_status === "paid" &&
          session.amount_total !== null &&
          session.currency
        ) {
          await save(session.id, session.amount_total, session.currency);
        }
      }
      return reply.code(204).send();
    });
  });
}
