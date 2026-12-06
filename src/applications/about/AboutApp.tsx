import { useContext } from "react";
import {
  Check,
  Image,
  Lightbulb,
  PenLine,
  PenTool,
  Search,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router";
import { AppActionsContext } from "../AppActions";
import { portfolio } from "../../content/portfolio";
import { publicAssetUrl } from "../../shared/publicAssetUrl";
import styles from "./AboutApp.module.css";

type Props = {
  navigationMode?: "window" | "standalone";
};

const processIcons: LucideIcon[] = [Search, Lightbulb, PenLine, Check];

const toolIcons: Record<string, LucideIcon> = {
  "image-generators": Sparkles,
  "graphics-tablet": PenTool,
};

const toolMarks: Record<string, string> = {
  photoshop: "Ps",
  illustrator: "Ai",
};

export function AboutApp({ navigationMode = "window" }: Props) {
  const { onOpenWorks, onOpenResume, onOpenContacts } =
    useContext(AppActionsContext);
  const { profile } = portfolio;

  return (
    <article className={styles.page} aria-labelledby="about-title">
      <header className={styles.intro}>
        <div className={styles.introCopy}>
          <p className={styles.eyebrow}>Знакомство</p>
          <h1 id="about-title">Привет, я {profile.name}!</h1>
          <p className={styles.specialization}>{profile.specialization}</p>
          <p className={styles.lead}>{profile.introduction}</p>
        </div>
        <figure className={styles.portrait}>
          <div className={styles.portraitFrame}>
            {profile.image ? (
              <img
                src={publicAssetUrl(profile.image.src)}
                alt={profile.image.alt}
                width={profile.image.width}
                height={profile.image.height}
              />
            ) : (
              <div className={styles.portraitPlaceholder}>
                <span className={styles.portraitMark} aria-hidden="true">
                  А
                </span>
                <span>Место для портрета</span>
                <small>Фото добавляется только после согласования</small>
              </div>
            )}
          </div>
        </figure>
      </header>

      <section className={styles.biography} aria-labelledby="biography-title">
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>01 / Путь</p>
          <h2 id="biography-title">Немного обо мне</h2>
        </div>
        <div className={styles.biographyCopy}>
          {profile.biography?.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <section className={styles.philosophy} aria-labelledby="philosophy-title">
        <p className={styles.eyebrow}>02 / Взгляд</p>
        <h2 id="philosophy-title">Моя философия дизайна</h2>
        <blockquote>
          <span className={styles.quoteMark} aria-hidden="true">“</span>
          <p>{profile.designPhilosophy.quote}</p>
        </blockquote>
        <p className={styles.philosophyDescription}>
          {profile.designPhilosophy.description}
        </p>
      </section>

      <section className={styles.process} aria-labelledby="process-title">
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>03 / Процесс</p>
          <h2 id="process-title">Мой подход к работе</h2>
        </div>
        <ol className={styles.processGrid}>
          {profile.workProcess.map((step, index) => {
            const Icon = processIcons[index];

            return (
              <li className={styles.processStep} key={step.id}>
                <div className={styles.stepTopline}>
                  <span className={styles.stepNumber}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {Icon && <Icon aria-hidden="true" size={20} />}
                </div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <section className={styles.skills} aria-labelledby="skills-title">
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>04 / Компетенции</p>
          <h2 id="skills-title">Профессиональные навыки</h2>
        </div>
        <div className={styles.skillGrid}>
          {portfolio.disciplines.map((category) => (
            <section className={styles.skillGroup} key={category}>
              <h3>{category}</h3>
              <ul>
                {portfolio.skills
                  .filter((skill) => skill.disciplineId === category)
                  .map((skill) => (
                    <li key={skill.id}>{skill.name}</li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <section className={styles.tools} aria-labelledby="tools-title">
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>05 / В работе</p>
          <h2 id="tools-title">Мои инструменты</h2>
        </div>
        <ul className={styles.toolList}>
          {portfolio.tools.map((tool) => {
            const Icon = toolIcons[tool.id];
            const mark = toolMarks[tool.id];

            return (
              <li className={styles.tool} key={tool.id}>
                <span className={styles.toolIcon} aria-hidden="true">
                  {mark ? (
                    <span className={styles.toolMark}>{mark}</span>
                  ) : Icon ? (
                    <Icon size={22} />
                  ) : (
                    <Image size={22} />
                  )}
                </span>
                <span className={styles.toolCopy}>
                  <strong>{tool.name}</strong>
                  <span>{tool.description}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={styles.values} aria-labelledby="values-title">
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>06 / Принципы</p>
          <h2 id="values-title">Что для меня важно</h2>
        </div>
        <div className={styles.valuesCopy}>
          {profile.valuesDescription.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <ul className={styles.valueTags}>
            {profile.values.map((value) => (
              <li key={value}>{value}</li>
            ))}
          </ul>
        </div>
      </section>

      <nav className={styles.links} aria-label="Продолжить знакомство">
        <p>Продолжим знакомство?</p>
        {navigationMode === "standalone" ? (
          <>
            <Link to="/works">
              Посмотреть мои работы <span aria-hidden="true">→</span>
            </Link>
            <Link to="/resume">
              Резюме <span aria-hidden="true">→</span>
            </Link>
            <Link to="/contacts">
              Связаться со мной <span aria-hidden="true">→</span>
            </Link>
          </>
        ) : (
          <>
            <button type="button" onClick={onOpenWorks}>
              Посмотреть мои работы <span aria-hidden="true">→</span>
            </button>
            <button type="button" onClick={onOpenResume}>
              Резюме <span aria-hidden="true">→</span>
            </button>
            <button type="button" onClick={onOpenContacts}>
              Связаться со мной <span aria-hidden="true">→</span>
            </button>
          </>
        )}
      </nav>
    </article>
  );
}
