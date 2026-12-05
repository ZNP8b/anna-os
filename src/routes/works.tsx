import { PortfolioRoutePage } from "../pages/PortfolioRoutePage";
import { createWorksMetadata } from "../shared/seo";

export const meta = createWorksMetadata;

export default function WorksRoute() {
  return <PortfolioRoutePage section="works" />;
}
