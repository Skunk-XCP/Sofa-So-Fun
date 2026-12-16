import { registerTestCheckout } from "./checkout";
import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import { access, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Server } from "socket.io";
import type { ClientEvents, ServerEvents } from "@sofa/shared/protocol";
import { operationalPaths, publicPaths } from "@sofa/shared/public-routes";
import { attachMultiplayer } from "./multiplayer/rooms";
import { resetScores, scoreTap } from "./games/tap";
import { roundMs } from "@sofa/shared/tap-round";
import { connectResults } from "./db/results";
import { attachRoomEngine } from "./engine/socket";

const app = Fastify({
  logger: { redact: ["req.headers.authorization", "req.headers.cookie"] },
});
const io = new Server<ClientEvents, ServerEvents>(app.server);
const lab =
  process.argv.includes("--room-lab") && process.env.NODE_ENV !== "production";
const client = fileURLToPath(
  new URL("../../web/build/client/", import.meta.url),
);
const roomBundle = lab
  ? (
      await readdir(
        new URL("../../web/build/client/assets/", import.meta.url),
      ).catch(() => [] as string[])
    ).find((file) => /^room-lab-[\w-]+\.js$/.test(file))
  : undefined;
const results = await connectResults(process.env.DATABASE_URL, app.log);
if (lab) registerTestCheckout(app, results?.saveTestCheckout);
const stopEngine = attachRoomEngine(
  io.of("/rooms"),
  lab,
  {
    testShield: lab && process.env.SOFA_SABOTAGE_TEST_SHIELD === "1",
    testItems: process.env.SOFA_SABOTAGE_TEST_ITEMS === "1",
    directMiniGame: process.env.SOFA_SABOTAGE_FAST_TEST === "1",
  },
  roomBundle,
  (id, game, view) => {
    if (game !== "quiz-sabotage" || !Array.isArray(view.ranking)) return;
    const scores = view.ranking.flatMap((row) =>
      row &&
      typeof row === "object" &&
      "score" in row &&
      typeof row.score === "number"
        ? [row.score]
        : [],
    );
    void results
      ?.saveMatch(id, game, scores)
      .catch((err) => app.log.error({ err }, "Sauvegarde du classement"));
  },
);

const stopRooms = lab
  ? attachMultiplayer(io, { roundMs, resetScores, scoreTap }, (room) => {
      void results
        ?.save(room)
        .catch((err) => app.log.error({ err }, "Sauvegarde de la manche"));
    })
  : undefined;
app.addHook("preClose", async () => {
  stopEngine();
  stopRooms?.();
  io.disconnectSockets(true);
  io.engine.close();
});
app.addHook("onClose", async () => results?.close());
app.get("/api/status", async () => ({
  database: results ? await results.health() : null,
}));

if (
  await access(client).then(
    () => true,
    () => false,
  )
) {
  await app.register(fastifyStatic, { root: client, serve: false });
  await app.register(fastifyStatic, {
    root: fileURLToPath(
      new URL("../../web/build/client/assets/", import.meta.url),
    ),
    prefix: "/assets/",
    setHeaders(response, path) {
      // Only fingerprinted WebP assets are safe to reuse without revalidation.
      if (/-[\w-]{8,}\.webp$/.test(path)) {
        response.header("Cache-Control", "public, max-age=31536000, immutable");
      }
    },
    decorateReply: false,
    index: false,
  });
  app.get("/robots.txt", (_request, reply) => reply.sendFile("robots.txt"));
  app.get("/sitemap.xml", (_request, reply) => reply.sendFile("sitemap.xml"));
  for (const path of publicPaths) {
    app.get(path, (_request, reply) =>
      reply.sendFile(
        path === "/" ? "index.html" : path.slice(1) + "/index.html",
      ),
    );
    if (path !== "/")
      app.get(path + "/", (_request, reply) => reply.redirect(path, 308));
  }
  if (lab) {
    const { attachDefenseLab } = await import("./defense-lab");
    attachDefenseLab(io.of("/defense-lab"));
    app.get("/labo-defenses", (_request, reply) =>
      reply
        .header("Cache-Control", "no-store")
        .header("X-Robots-Tag", "noindex")
        .sendFile("__spa-fallback.html", { cacheControl: false }),
    );
    app.get("/labo-plateau", (_request, reply) =>
      reply
        .header("Cache-Control", "no-store")
        .header("X-Robots-Tag", "noindex")
        .sendFile("__spa-fallback.html", { cacheControl: false }),
    );
    app.get("/labo-presentateurs", (_request, reply) =>
      reply
        .header("Cache-Control", "no-store")
        .header("X-Robots-Tag", "noindex")
        .sendFile("__spa-fallback.html", { cacheControl: false }),
    );
    app.get("/labo-sabotages", (_request, reply) =>
      reply
        .header("Cache-Control", "no-store")
        .header("X-Robots-Tag", "noindex")
        .sendFile("__spa-fallback.html", { cacheControl: false }),
    );
    app.get("/labo-mini-jeux", (_request, reply) =>
      reply
        .header("Cache-Control", "no-store")
        .header("X-Robots-Tag", "noindex")
        .sendFile("__spa-fallback.html", { cacheControl: false }),
    );
  }
  for (const path of operationalPaths) {
    app.get(path, (_request, reply) =>
      reply
        .header("Cache-Control", "no-store")
        .header("X-Robots-Tag", "noindex")
        .sendFile("__spa-fallback.html", { cacheControl: false }),
    );
  }
}

await app.listen({
  port:
    lab && process.env.SOFA_E2E_PORT ? Number(process.env.SOFA_E2E_PORT) : 3001,
  host: lab && process.env.SOFA_E2E_PORT ? "127.0.0.1" : "0.0.0.0",
});
