import path from "node:path";
import { defineConfig } from "vite";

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
    proxy: { "/api/meta/": { target: "http://127.0.0.1:8080", changeOrigin: false } },
  },
});
