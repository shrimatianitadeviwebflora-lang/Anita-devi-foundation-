import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ command, mode }) => {
  const publicEnv = loadEnv(mode, process.cwd(), "NEXT_PUBLIC_SUPABASE_");
  if (command === "serve") {
    for (const [name, value] of Object.entries(
      loadEnv(mode, process.cwd(), [
        "RAZORPAY_",
        "META_CAPI_",
        "DONATION_",
        "NEXT_PUBLIC_SUPABASE_",
        "SUPABASE_SERVICE_ROLE_KEY",
      ]),
    )) {
      process.env[name] ??= value;
    }
  }
  return {
    define: {
      "import.meta.env.NEXT_PUBLIC_SUPABASE_URL": JSON.stringify(
        publicEnv["NEXT_PUBLIC_SUPABASE_URL"] ?? "",
      ),
      "import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(
        publicEnv["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] ?? "",
      ),
    },
    resolve: {
      alias: { "@": path.resolve(process.cwd(), "src") },
      dedupe: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@tanstack/react-query",
        "@tanstack/query-core",
      ],
    },
    build: {
      assetsInlineLimit: 0,
    },
    environments: {
      client: {
        build: {
          assetsInlineLimit: 0,
          rolldownOptions: {
            output: {
              manualChunks(id) {
                const normalized = id.replace(/\\/g, "/");
                if (
                  normalized.includes("/src/content/zip-gallery") ||
                  normalized.includes("/src/content/gallery")
                ) {
                  return "gallery-data";
                }
                if (normalized.includes("/src/content/ui.hi")) {
                  return "ui-hi";
                }
                if (normalized.includes("/src/content/ui.en")) {
                  return "ui-en";
                }
                if (
                  normalized.includes("/src/components/donation/DonationDialog") ||
                  normalized.includes("/src/components/donation/PaymentStep") ||
                  normalized.includes("/src/components/donation/receipt")
                ) {
                  return "donation-dialog";
                }
                if (normalized.includes("/src/components/site/FoundationDocuments")) {
                  return "foundation-docs";
                }
                if (normalized.includes("/src/components/site/PageShowcase")) {
                  return "page-showcase";
                }
                if (normalized.includes("/src/components/site/Sections")) {
                  return "home-sections";
                }
                if (
                  normalized.includes("node_modules/recharts") ||
                  normalized.includes("node_modules/d3-")
                ) {
                  return "vendor-charts";
                }
                if (normalized.includes("node_modules/@supabase/")) {
                  return "vendor-supabase";
                }
                if (
                  normalized.includes("node_modules/react/") ||
                  normalized.includes("node_modules/react-dom/") ||
                  normalized.includes("node_modules/scheduler/")
                ) {
                  return "vendor-react";
                }
                if (normalized.includes("node_modules/@tanstack/")) {
                  return "vendor-tanstack";
                }
                return undefined;
              },
            },
          },
        },
      },
    },
    plugins: [
      tailwindcss(),
      tsConfigPaths({ projects: ["./tsconfig.json"] }),
      tanstackStart({
        server: { entry: "server" },
        importProtection: {
          behavior: "error",
          client: {
            files: [
              "**/server/**",
              "**/utils/supabase/server.ts",
              "**/utils/supabase/middleware.ts",
            ],
            specifiers: ["server-only"],
          },
        },
      }),
      ...(command === "build"
        ? [
            nitro({
              defaultPreset: "cloudflare-module",
              vercel: { functions: { regions: ["fra1"] } },
            }),
          ]
        : []),
      viteReact(),
    ],
    server: {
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
      host: "0.0.0.0",
      port: 8080,
      allowedHosts: [".trycloudflare.com"],
    },
  };
});
