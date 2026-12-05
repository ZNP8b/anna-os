import { productionBasePath, publicOrigin } from "./deployment";

const publicBasePath = `${productionBasePath}/`;

export function canonicalPath(pathname: string): string {
  const routePath = pathname.split(/[?#]/, 1)[0] ?? "";
  const normalizedPath = `/${routePath.replace(/^\/+|\/+$/g, "")}`;
  return normalizedPath === "/" ? "/" : normalizedPath;
}

export function publicUrl(pathname: string): string {
  const path = canonicalPath(pathname);
  return `${publicOrigin}${publicBasePath}${path === "/" ? "" : path.slice(1)}`;
}
