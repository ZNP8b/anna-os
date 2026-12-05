import { portfolio } from "../../content/portfolio";
import { publicAssetUrl } from "../../shared/publicAssetUrl";
import styles from "./ResumeApp.module.css";

export function ResumeApp() {
  const { profile } = portfolio;
  const featuredProjects = portfolio.projects.slice(0, 3);
  const contacts = portfolio.contacts.filter(
    (contact) => contact.value !== null,
  );

  return (
    <div className={styles.container}>
      <article className={styles.resume} aria-labelledby="resume-title">
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Портфолио / Резюме</p>
            <h1 id="resume-title">
              {profile.name ?? "Имя будет добавлено после согласования"}
            </h1>
            <p className={styles.specialization}>
              {profile.specialization ??
                "Специализация будет добавлена после согласования"}
            </p>
            <p className={styles.summary}>
              {profile.introduction ??
                "Профессиональный профиль будет добавлен после согласования."}
            </p>
          </div>
          <div className={styles.actions} data-print-hide>
            <button type="button" onClick={() => window.print()}>
              Печать
            </button>
            {portfolio.resumePdf && (
              <a href={publicAssetUrl(portfolio.resumePdf)} download>
                Скачать PDF
              </a>
            )}
          </div>
        </header>

        {contacts.length > 0 && (
          <section className={styles.contactLine} aria-label="Контакты">
            {contacts.map((contact) =>
              contact.href ? (
                <a href={contact.href} key={contact.id}>
                  {contact.label}: {contact.value}
                </a>
              ) : (
                <span key={contact.id}>
                  {contact.label}: {contact.value}
                </span>
              ),
            )}
          </section>
        )}

        <div className={styles.mainSections}>
          <section aria-labelledby="experience-title">
            <h2 id="experience-title">Опыт</h2>
            {portfolio.experience.length > 0 ? (
              <ol className={styles.timeline}>
                {portfolio.experience.map((item) => (
                  <li key={item.id}>
                    <h3>{item.role}</h3>
                    <p className={styles.meta}>
                      {[item.organization, item.startDate, item.endDate]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {item.description && <p>{item.description}</p>}
                    {item.isDemo && (
                      <p className={styles.demoLabel}>Демонстрационная запись</p>
                    )}
                  </li>
                ))}
              </ol>
            ) : (
              <p className={styles.pending}>
                Опыт будет добавлен только после предоставления и согласования
                фактов.
              </p>
            )}
          </section>

          <section aria-labelledby="education-title">
            <h2 id="education-title">Образование</h2>
            {portfolio.education.length > 0 ? (
              <ol className={styles.timeline}>
                {portfolio.education.map((item) => (
                  <li key={item.id}>
                    <h3>{item.qualification}</h3>
                    <p className={styles.meta}>
                      {[item.institution, item.completionDate]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {item.description && <p>{item.description}</p>}
                    {item.isDemo && (
                      <p className={styles.demoLabel}>Демонстрационная запись</p>
                    )}
                  </li>
                ))}
              </ol>
            ) : (
              <p className={styles.pending}>
                Сведения об образовании появятся после согласования.
              </p>
            )}
          </section>
        </div>

        <aside className={styles.sideSections}>
          <section aria-labelledby="resume-skills-title">
            <h2 id="resume-skills-title">Навыки</h2>
            {portfolio.skills.length > 0 ? (
              <ul>
                {portfolio.skills.map((skill) => (
                  <li key={skill.id}>{skill.name}</li>
                ))}
              </ul>
            ) : (
              <p className={styles.pending}>
                Навыки будут добавлены после согласования.
              </p>
            )}
          </section>
          <section aria-labelledby="resume-tools-title">
            <h2 id="resume-tools-title">Инструменты</h2>
            {portfolio.tools.length > 0 ? (
              <ul>
                {portfolio.tools.map((tool) => (
                  <li key={tool.id}>{tool.name}</li>
                ))}
              </ul>
            ) : (
              <p className={styles.pending}>
                Инструменты будут добавлены после согласования.
              </p>
            )}
          </section>
          <section aria-labelledby="resume-projects-title">
            <h2 id="resume-projects-title">Избранные проекты</h2>
            {featuredProjects.length > 0 ? (
              <ul>
                {featuredProjects.map((project) => (
                  <li key={project.id}>
                    <span>{project.title}</span>
                    {project.isDemo && (
                      <span className={styles.demoLabel}>
                        Демонстрационный макет
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.pending}>
                Проекты будут добавлены после согласования.
              </p>
            )}
          </section>
        </aside>
      </article>
    </div>
  );
}
