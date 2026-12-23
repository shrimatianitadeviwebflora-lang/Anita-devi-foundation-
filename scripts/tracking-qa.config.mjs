import path from "node:path";
import { defineConfig } from "vite";

const backendPort = Number(process.env.TRACKING_QA_BACKEND_PORT ?? 8080);
if (!Number.isInteger(backendPort) || backendPort < 1 || backendPort > 65535)
  throw new Error("Invalid local tracking QA backend port");

// An isolated Vite entry avoids TanStack's HTML fallback for the QA harness.
// No SSR, production configuration or third-party tracking script is loaded.
export default defineConfig({
  cacheDir: "node_modules/.vite-tracking-qa",
  resolve: { alias: { "@": path.resolve(process.cwd(), "src") } },
  server: {
    host: "127.0.0.1",
    port: 8081,
    strictPort: true,
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/.donations/**",
        "**/supabase/.temp/**",
      ],
    },
    proxy: { "/api/meta/": { target: `http://127.0.0.1:${backendPort}`, changeOrigin: false } },
  },
});
