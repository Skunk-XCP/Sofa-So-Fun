import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
const target = "http://localhost:3001";
export default defineConfig({
  plugins: [reactRouter()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: { "/socket.io": { target, ws: true }, "/api": { target } },
  },
});
