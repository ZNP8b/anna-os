import type { Route } from "./+types/about";
import { PortfolioRoutePage } from "../pages/PortfolioRoutePage";
import { createAboutMetadata } from "../shared/seo";

export const meta: Route.MetaFunction = createAboutMetadata;

export default function AboutRoute() {
  return <PortfolioRoutePage section="about" />;
}
