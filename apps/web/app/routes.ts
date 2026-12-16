import type { RouteConfig } from "@react-router/dev/routes";
import { publicPaths, operationalPaths } from "@sofa/shared/public-routes";
export default [
  { path: "/labo-plateau", file: "plateau-lab.tsx" },
  { path: "/labo-defenses", file: "defense-lab.tsx" },
  { path: "/labo-sabotages", file: "sabotage-lab.tsx" },
  { path: "/labo-presentateurs", file: "presenter-lab.tsx" },
  { path: "/labo-mini-jeux", file: "mini-games-lab.tsx" },
  ...publicPaths.map((path, i) => ({
    id: "public-" + i,
    path,
    file: "public.tsx",
  })),
  ...operationalPaths.map((path, i) => ({
    id: "operational-" + i,
    path,
    file: "operational.tsx",
  })),
] satisfies RouteConfig;
