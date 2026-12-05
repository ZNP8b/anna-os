import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import Lightbox from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";
import { portfolio } from "../../content/portfolio";
import type { Project } from "../../content/types";
import { publicAssetUrl } from "../../shared/publicAssetUrl";
import styles from "./ProjectCase.module.css";

const lightboxPlugins = [Captions, Zoom];
const lightboxLabels = {
  Previous: "Предыдущее изображение",
  Next: "Следующее изображение",
  Close: "Закрыть просмотр",
  Slide: "Изображение",
  Carousel: "Галерея изображений",
  Lightbox: "Просмотр изображения",
  "Photo gallery": "Галерея изображений",
  "{index} of {total}": "{index} из {total}",
  Caption: "Подпись",
  "Show captions": "Показать подписи",
  "Hide captions": "Скрыть подписи",
  "Zoom in": "Увеличить",
  "Zoom out": "Уменьшить",
};

type Props = {
  project: Project;
  projects: Project[];
  navigationMode?: "window" | "standalone";
  onBack?: () => void;
  onSelectProject?: (projectId: string) => void;
};

export function ProjectCase({
  project,
  projects,
  navigationMode = "window",
  onBack,
  onSelectProject,
}: Props) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = prefersReducedMotion ?? false;
  const entryOffset = reduceMotion ? 0 : 8;
  const transitionDuration = reduceMotion ? 0 : 0.2;
  const projectIndex = projects.findIndex((item) => item.id === project.id);
  const previousProject =
    projectIndex > 0 ? projects[projectIndex - 1] : undefined;
  const nextProject =
    projectIndex < projects.length - 1 ? projects[projectIndex + 1] : undefined;
  const category = portfolio.projectCategories.find(
    (item) => item.id === project.categoryId,
  );
  const availableMaterials = project.materials.filter(
    (material) => material.src !== null,
  );
  const galleryImages = [project.cover, ...project.results];
  const lightboxSlides = galleryImages.map((image, index) => ({
    src: publicAssetUrl(image.src) ?? image.src,
    alt: image.alt,
    width: image.width,
    height: image.height,
    title: index === 0 ? project.title : image.caption,
    description:
      image.caption ??
      (image.isDemo
        ? "Демонстрационный макет, не реальный проект."
        : undefined),
  }));
  const openLightbox = (index: number) => {
    setActiveSlide(index);
    setLightboxOpen(true);
  };

  return (
    <motion.article
      className={styles.page}
      aria-labelledby="case-title"
      initial={{ opacity: reduceMotion ? 1 : 0, y: entryOffset }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: transitionDuration, ease: "easeOut" }}
    >
      {navigationMode === "standalone" ? (
        <Link className={styles.backLink} to="/works">
          <span aria-hidden="true">←</span> Все работы
        </Link>
      ) : (
        <button
          type="button"
          className={styles.backLink}
          onClick={() => onBack?.()}
        >
          <span aria-hidden="true">←</span> Все работы
        </button>
      )}

      <header className={styles.header}>
        <p className={styles.eyebrow}>
          {category?.name ?? "Без категории"}
          {project.isDemo && " · Демонстрационный проект"}
        </p>
        <h1 id="case-title">{project.title}</h1>
        <p className={styles.lead}>{project.summary}</p>
      </header>

      <figure className={styles.cover}>
        <button
          ref={triggerRef}
          type="button"
          className={styles.imageButton}
          aria-label={`Увеличить изображение: ${project.cover.alt}`}
          onClick={() => openLightbox(0)}
        >
          <motion.img
            src={publicAssetUrl(project.cover.src)}
            alt={project.cover.alt}
            width={project.cover.width}
            height={project.cover.height}
            initial={{
              opacity: reduceMotion ? 1 : 0,
              scale: reduceMotion ? 1 : 0.99,
            }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: transitionDuration, ease: "easeOut" }}
          />
        </button>
        <figcaption>
          {project.cover.caption ?? "Демонстрационная композиция"} ·{" "}
          <span className={styles.enlargeHint}>Открыть увеличенный просмотр</span>
        </figcaption>
      </figure>

      <div className={styles.briefConcept}>
        <section>
          <h2>Задача</h2>
          <p>{project.brief}</p>
        </section>
        <section>
          <h2>Концепция</h2>
          <p>{project.concept}</p>
        </section>
      </div>

      {project.process.length > 0 && (
        <section className={styles.section} aria-labelledby="process-title">
          <h2 id="process-title">Процесс</h2>
          <ol className={styles.process}>
            {project.process.map((step, index) => (
              <li key={`${project.id}-step-${index}`}>
                <span className={styles.stepNumber}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className={styles.section} aria-labelledby="results-title">
        <h2 id="results-title">Результат</h2>
        {project.results.length > 0 ? (
          <div className={styles.results}>
            {project.results.map((image) => (
              <figure key={image.src}>
                <button
                  type="button"
                  className={styles.imageButton}
                  aria-label={`Увеличить изображение: ${image.alt}`}
                  onClick={(event) => {
                    triggerRef.current = event.currentTarget;
                    openLightbox(galleryImages.findIndex((entry) => entry === image));
                  }}
                >
                  <motion.img
                    src={publicAssetUrl(image.src)}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    loading="lazy"
                    initial={{
                      opacity: reduceMotion ? 1 : 0,
                      scale: reduceMotion ? 1 : 0.99,
                    }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: transitionDuration, ease: "easeOut" }}
                  />
                </button>
                {image.caption && <figcaption>{image.caption}</figcaption>}
              </figure>
            ))}
          </div>
        ) : (
          <p className={styles.pending}>
            Подтверждённые изображения результата для этого демонстрационного
            проекта не предоставлены.
          </p>
        )}
      </section>

      {project.tools.length > 0 && (
        <section className={styles.metaSection} aria-labelledby="tools-title">
          <h2 id="tools-title">Инструменты</h2>
          <ul>
            {project.tools.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
        </section>
      )}

      {availableMaterials.length > 0 && (
        <section
          className={styles.metaSection}
          aria-labelledby="materials-title"
        >
          <h2 id="materials-title">Дополнительные материалы</h2>
          <ul>
            {availableMaterials.map((material) => (
              <li key={material.id}>
                <a href={publicAssetUrl(material.src)}>{material.title}</a>
                {material.isDemo && (
                  <span className={styles.materialNote}>
                    Демонстрационный материал
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className={styles.caseNavigation} aria-label="Навигация по проектам">
        {previousProject ? (
          navigationMode === "standalone" ? (
            <Link
              className={styles.adjacent}
              to={`/works/${previousProject.slug}`}
            >
              <span>← Предыдущий</span>
              <strong>{previousProject.title}</strong>
            </Link>
          ) : (
            <button
              type="button"
              className={styles.adjacent}
              onClick={() => onSelectProject?.(previousProject.id)}
            >
              <span>← Предыдущий</span>
              <strong>{previousProject.title}</strong>
            </button>
          )
        ) : (
          <span />
        )}
        {navigationMode === "standalone" ? (
          <Link className={styles.catalogLink} to="/works">
            Все работы
          </Link>
        ) : (
          <button
            type="button"
            className={styles.catalogLink}
            onClick={() => onBack?.()}
          >
            Все работы
          </button>
        )}
        {nextProject ? (
          navigationMode === "standalone" ? (
            <Link
              className={`${styles.adjacent} ${styles.next}`}
              to={`/works/${nextProject.slug}`}
            >
              <span>Следующий →</span>
              <strong>{nextProject.title}</strong>
            </Link>
          ) : (
            <button
              type="button"
              className={`${styles.adjacent} ${styles.next}`}
              onClick={() => onSelectProject?.(nextProject.id)}
            >
              <span>Следующий →</span>
              <strong>{nextProject.title}</strong>
            </button>
          )
        ) : (
          <span />
        )}
      </nav>

      <Lightbox
        open={lightboxOpen}
        close={() => setLightboxOpen(false)}
        index={activeSlide}
        slides={lightboxSlides}
        plugins={lightboxPlugins}
        labels={lightboxLabels}
        captions={{ descriptionTextAlign: "start", descriptionMaxLines: 6 }}
        animation={
          prefersReducedMotion
            ? { fade: 0, swipe: 0, navigation: 0 }
            : { fade: 180, swipe: 250, navigation: 180 }
        }
        on={{
          view: ({ index }) => setActiveSlide(index),
          exited: () => triggerRef.current?.focus(),
        }}
        className={styles.lightbox}
      />
    </motion.article>
  );
}
