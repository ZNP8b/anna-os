import { copyFile } from "node:fs/promises";
import { resolve } from "node:path";

const clientBuildDirectory = resolve("build/client");
const prerenderedNotFoundPage = resolve(
  clientBuildDirectory,
  "404",
  "index.html",
);
const githubPagesNotFoundPage = resolve(clientBuildDirectory, "404.html");

await copyFile(prerenderedNotFoundPage, githubPagesNotFoundPage);
