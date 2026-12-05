import { PortfolioRoutePage } from "../pages/PortfolioRoutePage";
import { createAboutMetadata } from "../shared/seo";

export const meta = createAboutMetadata;

export default function AboutRoute() {
  return <PortfolioRoutePage section="about" />;
}
