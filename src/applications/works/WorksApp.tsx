import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Link, useNavigationType } from "react-router";
import { portfolio } from "../../content/portfolio";
import { publicAssetUrl } from "../../shared/publicAssetUrl";
import type { Project } from "../../content/types";
import { ProjectCase } from "./ProjectCase";
import styles from "./WorksApp.module.css";

type CategoryFilter = string;

function getUsefulCategories(projects: Project[]) {
  const projectCategoryIds = new Set(
    projects.map((project) => project.categoryId),
  );

  return portfolio.projectCategories.filter((category) =>
    projectCategoryIds.has(category.id),
  );
}

function getProjectLayout(index: number) {
  return index % 4 === 0 ? "wide" : index % 4 === 2 ? "portrait" : "regular";
}

export function WorksApp({
  navigationMode = "window",
}: {
  navigationMode?: "window" | "standalone";
}) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const navigationType = useNavigationType();
  const shouldAnimateEntry =
    navigationMode !== "standalone" || navigationType !== "POP";
  const entryOffset = prefersReducedMotion || !shouldAnimateEntry ? 0 : 8;
  const entryOpacity =
    prefersReducedMotion || !shouldAnimateEntry ? 1 : 0;
  const transitionDuration = prefersReducedMotion ? 0 : 0.18;
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("all");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null,
  );
  const categories = getUsefulCategories(portfolio.projects);
  const showCategoryFilters = categories.length > 1;
  const visibleProjects =
    selectedCategory === "all"
      ? portfolio.projects
      : portfolio.projects.filter(
          (project) => project.categoryId === selectedCategory,
        );
  const selectedProject =
    portfolio.projects.find((project) => project.id === selectedProjectId) ??
    null;

  if (selectedProject) {
    return (
      <ProjectCase
        key={selectedProject.id}
        project={selectedProject}
        projects={portfolio.projects}
        navigationMode={navigationMode}
        onBack={() => setSelectedProjectId(null)}
        onSelectProject={setSelectedProjectId}
      />
    );
  }

  return (
    <motion.section
      className={styles.page}
      aria-labelledby="works-title"
      initial={{ opacity: entryOpacity, y: entryOffset }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: transitionDuration, ease: "easeOut" }}
    >
      <header className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>Selected work / Проекты</p>
          <h1 id="works-title">Работы</h1>
          <p className={styles.introduction}>
            {portfolio.projects.length > 0
              ? "Демонстрационные визуальные идеи и композиции."
              : "Материалы работ будут добавлены после согласования."}
          </p>
        </div>
        <p className={styles.count}>
          <span>{visibleProjects.length}</span>{" "}
          {visibleProjects.length === 1 ? "проект" : "проектов"}
        </p>
      </header>

      {showCategoryFilters && (
        <nav className={styles.filters} aria-label="Фильтр по категориям">
          <button
            type="button"
            className={styles.filter}
            aria-pressed={selectedCategory === "all"}
            onClick={() => setSelectedCategory("all")}
          >
            Все
          </button>
          {categories.map((category) => (
            <button
              type="button"
              className={styles.filter}
              key={category.id}
              aria-pressed={selectedCategory === category.id}
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.name}
            </button>
          ))}
        </nav>
      )}

      {visibleProjects.length > 0 ? (
        <ul className={styles.grid}>
          {visibleProjects.map((project, index) => {
            const category = categories.find(
              (item) => item.id === project.categoryId,
            );

            const projectContent = (
              <>
                <img
                  className={styles.cover}
                  src={publicAssetUrl(project.cover.src)}
                  alt={project.cover.alt}
                  width={project.cover.width}
                  height={project.cover.height}
                  loading="lazy"
                />
                <span className={styles.caption}>
                  <span className={styles.projectTitle}>{project.title}</span>
                  <span className={styles.projectMeta}>
                    {category?.name ?? "Без категории"}
                    {project.isDemo && " · Демонстрационный макет"}
                  </span>
                  <span className={styles.summary}>{project.summary}</span>
                </span>
              </>
            );

            return (
              <motion.li
                className={`${styles.project} ${styles[getProjectLayout(index)]}`}
                key={project.id}
                initial={{
                  opacity: entryOpacity,
                  y: entryOffset,
                }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: transitionDuration, ease: "easeOut" }}
              >
                {navigationMode === "standalone" ? (
                  <Link
                    className={styles.projectLink}
                    to={`/works/${project.slug}`}
                    aria-label={`Открыть кейс «${project.title}»`}
                  >
                    {projectContent}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={styles.projectLink}
                    onClick={() => setSelectedProjectId(project.id)}
                    aria-label={`Открыть кейс «${project.title}»`}
                  >
                    {projectContent}
                  </button>
                )}
              </motion.li>
            );
          })}
        </ul>
      ) : (
        <p className={styles.empty}>
          {portfolio.projects.length > 0
            ? "В этой категории пока нет проектов. Выберите «Все», чтобы вернуться к каталогу."
            : "Пока нет доступных проектов."}
        </p>
      )}
    </motion.section>
  );
}
