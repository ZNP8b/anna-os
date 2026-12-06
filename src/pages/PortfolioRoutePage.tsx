import { useParams } from "react-router";
import { AboutApp } from "../applications/about/AboutApp";
import { ContactsApp } from "../applications/contacts/ContactsApp";
import { ResumeApp } from "../applications/resume/ResumeApp";
import { ProjectCase } from "../applications/works/ProjectCase";
import { WorksApp } from "../applications/works/WorksApp";
import { portfolio } from "../content/portfolio";
import { NotFoundPage } from "./NotFoundPage";

type Props = {
  section: "about" | "resume" | "works" | "project" | "contacts";
};

export function PortfolioRoutePage({ section }: Props) {
  const { slug } = useParams();

  if (section === "about") return <AboutApp navigationMode="standalone" />;
  if (section === "resume") {
    return <ResumeApp navigationMode="standalone" />;
  }
  if (section === "works") return <WorksApp navigationMode="standalone" />;
  if (section === "contacts") {
    return <ContactsApp navigationMode="standalone" />;
  }

  const project = portfolio.projects.find((item) => item.slug === slug);
  if (!project) return <NotFoundPage isProjectNotFound />;

  return (
    <ProjectCase
      project={project}
      projects={portfolio.projects}
      navigationMode="standalone"
    />
  );
}
