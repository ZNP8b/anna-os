import type { Route } from "./+types/resume";
import { PortfolioRoutePage } from "../pages/PortfolioRoutePage";
import { createResumeMetadata } from "../shared/seo";

export const meta: Route.MetaFunction = createResumeMetadata;

export default function ResumeRoute() {
  return <PortfolioRoutePage section="resume" />;
}
