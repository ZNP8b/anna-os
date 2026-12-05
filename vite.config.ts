import { defineConfig } from "vitest/config";
import { reactRouter } from "@react-router/dev/vite";
import type { Plugin } from "vite";
import { getDeploymentConfig } from "./src/shared/deployment";
import { createSitemapXml } from "./src/shared/sitemap";

const sitemapPlugin: Plugin = {
  name: "anna-os-sitemap",
  apply: "build",
  enforce: "post",
  generateBundle() {
    this.emitFile({
      type: "asset",
      fileName: "sitemap.xml",
      source: createSitemapXml(),
    });
  },
};

export default defineConfig(({ command }) => {
  const environment = command === "build" ? "production" : "development";

  return {
    base: getDeploymentConfig(environment).viteBase,
    plugins: [reactRouter(), sitemapPlugin],
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test/setup.ts"],
      restoreMocks: true,
    },
  };
});
