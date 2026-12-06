import {
  projectHasVisibleDemo,
  routeHasVisibleDemo,
} from "../content/publication";
import { portfolio } from "../content/portfolio";
import type { Project } from "../content/types";
import { publicUrl } from "./site";

type SocialImage = {
  path: string;
  alt: string;
  width: number;
  height: number;
};

type RouteMetadataOptions = {
  title: string;
  description: string;
  pathname?: string;
  image?: SocialImage;
  structuredData?: Record<string, string>;
  noIndex?: boolean;
};

export function createRouteMetadata({
  title,
  description,
  pathname,
  image,
  structuredData,
  noIndex = false,
}: RouteMetadataOptions) {
  const canonical = pathname ? publicUrl(pathname) : undefined;

  return [
    { title },
    { name: "description", content: description },
    ...(canonical
      ? [{ tagName: "link", rel: "canonical", href: canonical }]
      : []),
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: "AnnaOS" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    ...(canonical ? [{ property: "og:url", content: canonical }] : []),
    ...(noIndex ? [{ name: "robots", content: "noindex, follow" }] : []),
    ...(structuredData ? [{ "script:ld+json": structuredData }] : []),
    { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    ...(image
      ? [
          { property: "og:image", content: publicUrl(image.path) },
          { property: "og:image:alt", content: image.alt },
          { property: "og:image:width", content: String(image.width) },
          { property: "og:image:height", content: String(image.height) },
          { name: "twitter:image", content: publicUrl(image.path) },
          { name: "twitter:image:alt", content: image.alt },
        ]
      : []),
  ];
}

export function createHomeMetadata() {
  const description =
    "AnnaOS — интерактивное портфолио графического дизайнера с разделами о профиле, работах, резюме и контактах.";

  return createRouteMetadata({
    title: "AnnaOS — портфолио графического дизайнера",
    description,
    pathname: "/",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "AnnaOS",
      description,
      url: publicUrl("/"),
    },
  });
}

export function createAboutMetadata() {
  const pathname = "/about";
  const noIndex = routeHasVisibleDemo(pathname);

  return createRouteMetadata({
    title: "Обо мне — AnnaOS",
    description: noIndex
      ? "Профиль AnnaOS с демонстрационными материалами, отмеченными отдельно."
      : "Привет, я Анна — графический дизайнер. Создаю визуальные решения на пересечении искусства, дизайна и современных технологий.",
    pathname,
    noIndex,
  });
}

export function createResumeMetadata() {
  const pathname = "/resume";
  const noIndex = routeHasVisibleDemo(pathname);

  return createRouteMetadata({
    title: "Дворянчикова Анна — резюме графического дизайнера",
    description: `Резюме ${portfolio.profile.name ?? "графического дизайнера"}: профильное образование, художественные навыки и опыт работы. ${portfolio.resume.city}, ${portfolio.resume.workPreferences.format.toLowerCase()}.`,
    pathname,
    noIndex,
  });
}

export function createWorksMetadata() {
  const pathname = "/works";

  return createRouteMetadata({
    title: "Работы — AnnaOS",
    description:
      "Каталог визуальных идей и композиций в портфолио AnnaOS. Демонстрационные материалы отмечены отдельно.",
    pathname,
    noIndex: routeHasVisibleDemo(pathname),
  });
}

export function createContactsMetadata() {
  const pathname = "/contacts";
  const noIndex = routeHasVisibleDemo(pathname);

  return createRouteMetadata({
    title: "Контакты — AnnaOS",
    description: noIndex
      ? "Контактный раздел AnnaOS содержит демонстрационные записи."
      : "Свяжитесь с Анной по электронной почте, в Telegram или ВКонтакте. Открыта к творческим задачам и сотрудничеству.",
    pathname,
    noIndex,
  });
}

export function createProjectMetadata(project: Project) {
  const noIndex = projectHasVisibleDemo(project);
  const description = noIndex
    ? `${project.summary} Демонстрационный проект.`
    : project.summary;
  const image = !noIndex
    ? {
        path: project.cover.src,
        alt: project.cover.alt,
        width: project.cover.width,
        height: project.cover.height,
      }
    : undefined;

  return createRouteMetadata({
    title: `${project.title} — Работы AnnaOS`,
    description,
    pathname: `/works/${project.slug}`,
    image,
    noIndex,
    structuredData: !noIndex
      ? {
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title,
          description: project.summary,
          url: publicUrl(`/works/${project.slug}`),
        }
      : undefined,
  });
}

export function createNotFoundMetadata() {
  return createRouteMetadata({
    title: "Страница не найдена — AnnaOS",
    description: "Запрошенная страница не найдена.",
    noIndex: true,
  });
}

export const notFoundMetadata = createNotFoundMetadata;
