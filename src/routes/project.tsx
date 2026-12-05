import type { MetaFunction } from "react-router";
import { PortfolioRoutePage } from "../pages/PortfolioRoutePage";
import { portfolio } from "../content/portfolio";
import { createProjectMetadata } from "../shared/seo";

export const meta: MetaFunction = ({ params }) => {
  const project = portfolio.projects.find((item) => item.slug === params.slug);

  return project
    ? createProjectMetadata(project)
    : [
        { title: "Проект не найден — AnnaOS" },
        { name: "description", content: "Запрошенный проект не найден." },
        { name: "robots", content: "noindex, follow" },
      ];
};

export default function ProjectRoute() {
  return <PortfolioRoutePage section="project" />;
}
