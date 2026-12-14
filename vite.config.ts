import { copyFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const repositoryBase = "/kairoza-quick-pay/";

/**
 * Production builds default to the GitHub Pages repository subpath. Local dev
 * stays at "/", Vercel builds stay at "/", and CI can override the base path.
 */
function deploymentBase(mode: string) {
  const configured =
    process.env.VITE_BASE_PATH ??
    (process.env.VERCEL ? "/" : mode === "development" ? "/" : repositoryBase);
  return configured.endsWith("/") ? configured : `${configured}/`;
}

export default defineConfig(({ mode }) => ({
  base: deploymentBase(mode),
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "github-pages-spa-fallback",
      apply: "build",
      closeBundle() {
        const dist = resolve(process.cwd(), "dist");
        const index = resolve(dist, "index.html");
        if (existsSync(index)) copyFileSync(index, resolve(dist, "404.html"));
      },
    },
  ],
}));
