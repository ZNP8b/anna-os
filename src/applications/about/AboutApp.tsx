import { useContext } from "react";
import { Link } from "react-router-dom";
import { AppActionsContext } from "../AppActions";
import { portfolio } from "../../content/portfolio";
import { publicAssetUrl } from "../../shared/publicAssetUrl";
import styles from "./AboutApp.module.css";

type Props = {
  navigationMode?: "window" | "standalone";
};

export function AboutApp({ navigationMode = "window" }: Props) {
  const { onOpenWorks, onOpenContacts } = useContext(AppActionsContext);
  const { profile } = portfolio;

  return (
    <article className={styles.page} aria-labelledby="about-title">
      <header className={styles.intro}>
        <div className={styles.introCopy}>
          <p className={styles.eyebrow}>01 / Профиль</p>
          <h1 id="about-title">Обо мне</h1>
          <p className={styles.lead}>
            {profile.introduction ??
              "Вводный текст будет добавлен после согласования."}
          </p>
          <p className={styles.name}>
            {profile.name ?? "Имя будет добавлено после согласования"}
          </p>
          <p className={styles.muted}>
            {profile.specialization ??
              "Специализация будет добавлена после согласования"}
          </p>
        </div>
        <figure className={styles.portrait}>
          {profile.image ? (
            <img
              src={publicAssetUrl(profile.image.src)}
              alt={profile.image.alt}
              width={profile.image.width}
              height={profile.image.height}
            />
          ) : (
            <div className={styles.portraitPlaceholder}>
              <span>Место для портрета</span>
              <small>Фото добавляется только после согласования</small>
            </div>
          )}
          <figcaption>Портрет автора</figcaption>
        </figure>
      </header>

      <section className={styles.biography} aria-labelledby="biography-title">
        <h2 id="biography-title">Биография</h2>
        <p>
          {profile.biography ??
            "Биография будет добавлена после предоставления и согласования фактов."}
        </p>
      </section>

      <section className={styles.section} aria-labelledby="directions-title">
        <h2 id="directions-title">Направления</h2>
        {portfolio.disciplines.length > 0 ? (
          <ul className={styles.directionList}>
            {portfolio.disciplines.map((discipline) => (
              <li key={discipline}>{discipline}</li>
            ))}
          </ul>
        ) : (
          <p className={styles.muted}>
            Направления будут добавлены после согласования.
          </p>
        )}
      </section>

      <div className={styles.columns}>
        <section className={styles.section} aria-labelledby="skills-title">
          <h2 id="skills-title">Навыки</h2>
          {portfolio.skills.length > 0 ? (
            <ul className={styles.plainList}>
              {portfolio.skills.map((skill) => (
                <li key={skill.id}>{skill.name}</li>
              ))}
            </ul>
          ) : (
            <p className={styles.muted}>
              Навыки будут добавлены после согласования.
            </p>
          )}
        </section>

        <section className={styles.section} aria-labelledby="tools-title">
          <h2 id="tools-title">Инструменты</h2>
          {portfolio.tools.length > 0 ? (
            <ul className={styles.plainList}>
              {portfolio.tools.map((tool) => (
                <li key={tool.id}>{tool.name}</li>
              ))}
            </ul>
          ) : (
            <p className={styles.muted}>
              Инструменты будут добавлены после согласования.
            </p>
          )}
        </section>
      </div>

      <div className={styles.columns}>
        <section className={styles.section} aria-labelledby="approach-title">
          <h2 id="approach-title">Подход к работе</h2>
          <p>
            {profile.approach ??
              "Описание подхода появится после согласования."}
          </p>
        </section>
        <section className={styles.section} aria-labelledby="interests-title">
          <h2 id="interests-title">Интересы</h2>
          {profile.interests.length > 0 ? (
            <ul className={styles.plainList}>
              {profile.interests.map((interest) => (
                <li key={interest}>{interest}</li>
              ))}
            </ul>
          ) : (
            <p className={styles.muted}>
              Интересы будут добавлены после согласования.
            </p>
          )}
        </section>
      </div>

      <nav className={styles.links} aria-label="Разделы портфолио">
        {navigationMode === "standalone" ? (
          <>
            <Link to="/works">
              Смотреть работы <span aria-hidden="true">→</span>
            </Link>
            <Link to="/contacts">
              Контакты <span aria-hidden="true">→</span>
            </Link>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onOpenWorks}
            >
              Смотреть работы <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              onClick={onOpenContacts}
            >
              Контакты <span aria-hidden="true">→</span>
            </button>
          </>
        )}
      </nav>
    </article>
  );
}
