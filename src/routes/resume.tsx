import { PortfolioRoutePage } from "../pages/PortfolioRoutePage";
import { createResumeMetadata } from "../shared/seo";

export const meta = createResumeMetadata;

export default function ResumeRoute() {
  return <PortfolioRoutePage section="resume" />;
}
