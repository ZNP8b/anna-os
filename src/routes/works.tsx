import type { Route } from "./+types/works";
import { PortfolioRoutePage } from "../pages/PortfolioRoutePage";
import { createWorksMetadata } from "../shared/seo";

export const meta: Route.MetaFunction = createWorksMetadata;

export default function WorksRoute() {
  return <PortfolioRoutePage section="works" />;
}
