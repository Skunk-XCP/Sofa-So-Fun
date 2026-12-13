import type { Config } from "@react-router/dev/config";
import { publicPaths } from "@sofa/shared/public-routes";
export default { ssr: false, prerender: publicPaths } satisfies Config;
