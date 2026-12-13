import type { RouteConfig } from "@react-router/dev/routes";
import { publicPaths, operationalPaths } from "@sofa/shared/public-routes";
export default [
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
