import { portfolio } from "./portfolio";
import type { Project } from "./types";

function profileHasVisibleContent(): boolean {
  const { profile } = portfolio;

  return Boolean(
    profile.name ||
      profile.specialization ||
      profile.introduction ||
      profile.biography ||
      profile.approach ||
      profile.image ||
      profile.interests.length ||
      portfolio.disciplines.length ||
      portfolio.skills.length ||
      portfolio.tools.length,
  );
}

export function projectHasVisibleDemo(project: Project): boolean {
  return (
    project.isDemo ||
    project.cover.isDemo ||
    project.results.some((image) => image.isDemo) ||
    project.materials.some(
      (material) => material.src !== null && material.isDemo,
    )
  );
}

export function routeHasVisibleDemo(
  pathname: string,
  slug?: string,
): boolean {
  if (pathname === "/about") {
    return (
      (portfolio.profile.image?.isDemo ?? false) ||
      (portfolio.isDemo && profileHasVisibleContent())
    );
  }

  if (pathname === "/resume") {
    return (
      portfolio.experience.some((item) => item.isDemo) ||
      portfolio.education.some((item) => item.isDemo) ||
      portfolio.contacts.some(
        (contact) => contact.value !== null && contact.isDemo,
      ) ||
      (portfolio.isDemo &&
        Boolean(
          portfolio.profile.name ||
            portfolio.profile.specialization ||
            portfolio.profile.introduction ||
            portfolio.skills.length ||
            portfolio.tools.length,
        )) ||
      portfolio.projects.slice(0, 3).some(projectHasVisibleDemo)
    );
  }

  if (pathname === "/works") {
    return portfolio.projects.some(projectHasVisibleDemo);
  }

  if (pathname === "/contacts") {
    return (
      portfolio.contacts.some(
        (contact) => contact.value !== null && contact.isDemo,
      ) ||
      portfolio.socialLinks.some(
        (socialLink) => socialLink.href !== null && socialLink.isDemo,
      )
    );
  }

  if (pathname.startsWith("/works/")) {
    const project = portfolio.projects.find((item) => item.slug === slug);
    return project ? projectHasVisibleDemo(project) : true;
  }

  return false;
}

export function getIndexablePaths(): string[] {
  const fixedPaths = ["/", "/about", "/resume", "/works", "/contacts"];
  const projectPaths = portfolio.projects.map(
    (project) => `/works/${project.slug}`,
  );

  return [...fixedPaths, ...projectPaths].filter(
    (pathname) => !routeHasVisibleDemo(pathname, pathname.split("/").at(-1)),
  );
}
