import type { Route } from "./+types/project";
import { PortfolioRoutePage } from "../pages/PortfolioRoutePage";
import { portfolio } from "../content/portfolio";
import {
  createNotFoundMetadata,
  createProjectMetadata,
} from "../shared/seo";

export const meta: Route.MetaFunction = ({ params }) => {
  const project = portfolio.projects.find((item) => item.slug === params.slug);

  return project
    ? createProjectMetadata(project)
    : createNotFoundMetadata();
};

export default function ProjectRoute() {
  return <PortfolioRoutePage section="project" />;
}
