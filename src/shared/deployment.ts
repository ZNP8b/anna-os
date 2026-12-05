export const publicOrigin = "https://znp8b.github.io";
export const productionBasePath = "/anna-os";

export function getDeploymentConfig(environment: "development" | "production") {
  const routerBasename =
    environment === "production" ? productionBasePath : "/";

  return {
    viteBase:
      environment === "production" ? `${productionBasePath}/` : "/",
    routerBasename,
  };
}
