import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
if (process.env.NODE_ENV === "production")
  throw Error("La recette est réservée au développement.");
const npm = process.env.npm_execpath;
if (!npm || !existsSync(npm)) throw Error("Utiliser npm run recette");
function run(command, args) {
  const result = spawnSync(command, args, { stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
if (!process.env.DATABASE_URL) {
  if (spawnSync("docker", ["info"], { stdio: "ignore" }).status !== 0)
    run("docker", ["desktop", "start", "--timeout", "90"]);
  run("docker", ["compose", "up", "-d", "db"]);
  for (let attempt = 0; attempt < 30; attempt++) {
    if (
      spawnSync(
        "docker",
        [
          "compose",
          "exec",
          "-T",
          "db",
          "pg_isready",
          "-U",
          "sofa",
          "-d",
          "sofa_so_fun",
        ],
        { stdio: "ignore" },
      ).status === 0
    )
      break;
    if (attempt === 29) throw Error("PostgreSQL indisponible");
    await wait(1000);
  }
  process.env.DATABASE_URL =
    "postgresql://sofa:sofa_dev@127.0.0.1:55432/sofa_so_fun";
}
if (!process.env.VITE_CAST_RECEIVER_ID)
  console.log(
    "Récepteur Cast non configuré. Association TV par lien disponible.",
  );
if (!process.env.VITE_PUBLIC_ORIGIN)
  console.log(
    "Aucune origine publique. Sitemap et liens canoniques désactivés.",
  );
run(process.execPath, [npm, "run", "build"]);
run(process.execPath, [npm, "run", "start:lab"]);
