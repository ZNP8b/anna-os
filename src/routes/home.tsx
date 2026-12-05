import type { Route } from "./+types/home";
import { createHomeMetadata } from "../shared/seo";

export const meta: Route.MetaFunction = createHomeMetadata;

export { IntroPage as default } from "../intro/IntroPage";
