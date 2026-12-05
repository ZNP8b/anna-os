const productionBasePath = "/anna-os";

export function getDeploymentConfig(environment: "development" | "production") {
  const routerBasename =
    environment === "production" ? productionBasePath : "/";

  return {
    viteBase:
      environment === "production" ? `${productionBasePath}/` : "/",
    routerBasename,
  };
}
