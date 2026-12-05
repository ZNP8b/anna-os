import type { Route } from "./+types/not-found";
import { notFoundMetadata } from "../shared/seo";

export const meta: Route.MetaFunction = notFoundMetadata;

export { NotFoundPage as default } from "../pages/NotFoundPage";
