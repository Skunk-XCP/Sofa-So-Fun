import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import { fileURLToPath } from "node:url";

const server = Fastify();
server.addHook("onSend", async (_request, reply, payload) => {
  reply.header("X-Robots-Tag", "noindex");
  if (reply.getHeader("content-type")?.startsWith("video/mp4")) {
    reply.header("Access-Control-Allow-Origin", "*");
  }
  return payload;
});
await server.register(fastifyStatic, {
  root: fileURLToPath(new URL("./public/", import.meta.url)),
  wildcard: false,
});
const address = await server.listen({ host: "127.0.0.1", port: 4174 });
console.log("Prototype Cast · " + address);
