import { defineConfig } from "vitest/config";
import { reactRouter } from "@react-router/dev/vite";
import { getDeploymentConfig } from "./src/shared/deployment";

export default defineConfig(({ command }) => {
  const environment = command === "build" ? "production" : "development";

  return {
    base: getDeploymentConfig(environment).viteBase,
    plugins: [reactRouter()],
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test/setup.ts"],
      restoreMocks: true,
    },
  };
});
