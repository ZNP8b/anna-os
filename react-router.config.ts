import { env } from "node:process";
import type { Config } from "@react-router/dev/config";
import { portfolio } from "./src/content/portfolio";
import { getDeploymentConfig } from "./src/shared/deployment";

const publicPaths = ["/", "/about", "/resume", "/works", "/contacts"];
const projectPaths = portfolio.projects.map(
  (project) => `/works/${project.slug}`,
);
const environment =
  env.NODE_ENV === "production" ? "production" : "development";

export default {
  appDirectory: "src",
  buildDirectory: "build",
  basename: getDeploymentConfig(environment).routerBasename,
  ssr: false,
  routeDiscovery: { mode: "initial" },
  prerender: [...publicPaths, ...projectPaths, "/404"],
} satisfies Config;
