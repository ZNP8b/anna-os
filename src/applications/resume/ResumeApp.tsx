import { useContext, useState } from "react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  Copy,
  GraduationCap,
  Image,
  Languages,
  MapPin,
  Pencil,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router";
import { AppActionsContext } from "../AppActions";
import { portfolio } from "../../content/portfolio";
import { publicAssetUrl } from "../../shared/publicAssetUrl";
import styles from "./ResumeApp.module.css";

type Props = {
  navigationMode?: "window" | "standalone";
};

const toolIcons: Record<string, LucideIcon> = {
  "image-generators": Sparkles,
  "graphics-tablet": Pencil,
};

const toolMarks: Record<string, string> = {
  photoshop: "Ps",
  illustrator: "Ai",
};

export function ResumeApp({ navigationMode = "window" }: Props) {
  const { profile, resume } = portfolio;
  const { onOpenWorks, onOpenContacts } = useContext(AppActionsContext);
  const headhunter = portfolio.contacts.find(
    (contact) => contact.id === "headhunter",
  );
  const [copiedContactId, setCopiedContactId] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState("");

  async function copyContact(value: string, contactId: string) {
    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard API недоступен");
      }

      await navigator.clipboard.writeText(value);
      setCopiedContactId(contactId);
      setCopyStatus(
        `${contactId === "email" ? "Email" : "Telegram"} скопирован.`,
      );
    } catch {
      setCopiedContactId(null);
      setCopyStatus(
        "Не удалось скопировать контакт. Выделите его и скопируйте вручную.",
      );
    }
  }

  return (
    <div className={styles.container}>
      <article className={styles.resume} aria-labelledby="resume-title">
        <header className={styles.header}>
          <div className={styles.identity}>
            <p className={styles.eyebrow}>Резюме · Графический дизайн</p>
            <h1 id="resume-title">{profile.name}</h1>
            <p className={styles.specialization}>{profile.specialization}</p>
            <p className={styles.location}>
              <MapPin size={16} aria-hidden="true" />
              {resume.city}
              <span aria-hidden="true">·</span>
              {resume.workPreferences.format}
            </p>
          </div>
          {profile.image && (
            <img
              className={styles.portrait}
              src={publicAssetUrl(profile.image.src)}
              alt={profile.image.alt}
              width={profile.image.width}
              height={profile.image.height}
            />
          )}
        </header>

        <section className={styles.profile} aria-labelledby="profile-title">
          <h2 id="profile-title">Профессиональный профиль</h2>
          <div className={styles.profileCopy}>
            {resume.professionalProfile.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <p className={styles.experienceTotal}>
            Общий трудовой стаж по предоставленному резюме:{" "}
            <strong>{resume.totalWorkExperience}</strong>
          </p>
        </section>

        <div className={styles.columns}>
          <div className={styles.primaryColumn}>
            <section aria-labelledby="experience-title">
              <h2 id="experience-title">
                <BriefcaseBusiness size={19} aria-hidden="true" />
                Опыт работы
              </h2>
              <ol className={styles.timeline}>
                {portfolio.experience.map((item) => (
                  <li className={styles.experienceItem} key={item.id}>
                    <h3>{item.role}</h3>
                    <p className={styles.meta}>
                      {item.organization}
                      {item.city ? ` · ${item.city}` : ""}
                    </p>
                    <p className={styles.period}>
                      {item.startDate} — {item.endDate}
                      {item.duration ? ` · ${item.duration}` : ""}
                    </p>
                    {item.responsibilities && (
                      <ul className={styles.responsibilities}>
                        {item.responsibilities.map((responsibility) => (
                          <li key={responsibility}>{responsibility}</li>
                        ))}
                      </ul>
                    )}
                    {item.reflection && (
                      <p className={styles.reflection}>{item.reflection}</p>
                    )}
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="education-title">
              <h2 id="education-title">
                <GraduationCap size={20} aria-hidden="true" />
                Образование
              </h2>
              <div className={styles.education}>
                <strong>{portfolio.education[0]?.institution}</strong>
                <span>
                  {portfolio.education[0]?.level} ·{" "}
                  {portfolio.education[0]?.specialty}
                </span>
                <span>Окончание: {portfolio.education[0]?.completionDate}</span>
              </div>
            </section>

            <section aria-labelledby="skills-title">
              <h2 id="skills-title">Профессиональные навыки</h2>
              <div className={styles.skillGroups}>
                {portfolio.disciplines.map((discipline) => (
                  <section className={styles.skillGroup} key={discipline}>
                    <h3>{discipline}</h3>
                    <ul>
                      {portfolio.skills
                        .filter((skill) => skill.disciplineId === discipline)
                        .map((skill) => (
                          <li key={skill.id}>{skill.name}</li>
                        ))}
                    </ul>
                  </section>
                ))}
              </div>
            </section>
          </div>

          <aside className={styles.secondaryColumn}>
            <section aria-labelledby="tools-title">
              <h2 id="tools-title">Инструменты</h2>
              <ul className={styles.toolList}>
                {portfolio.tools.map((tool) => {
                  const Icon = toolIcons[tool.id] ?? Image;
                  const mark = toolMarks[tool.id];

                  return (
                    <li className={styles.tool} key={tool.id}>
                      <span className={styles.toolIcon} aria-hidden="true">
                        {mark ? (
                          <span className={styles.toolMark}>{mark}</span>
                        ) : (
                          <Icon size={18} />
                        )}
                      </span>
                      <span>
                        <strong>{tool.name}</strong>
                        <small>{tool.description}</small>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section aria-labelledby="qualities-title">
              <h2 id="qualities-title">Личные качества</h2>
              <ul className={styles.qualityList}>
                {resume.qualities.map((quality) => (
                  <li key={quality}>{quality}</li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="preferences-title">
              <h2 id="preferences-title">Предпочтения по работе</h2>
              <dl className={styles.preferences}>
                <div>
                  <dt>Формат</dt>
                  <dd>{resume.workPreferences.format}</dd>
                </div>
                <div>
                  <dt>Занятость</dt>
                  <dd>{resume.workPreferences.employmentTypes.join(", ")}</dd>
                </div>
                <div>
                  <dt>График</dt>
                  <dd>{resume.workPreferences.schedule}</dd>
                </div>
                <div>
                  <dt>Командировки</dt>
                  <dd>{resume.workPreferences.businessTrips}</dd>
                </div>
              </dl>
            </section>

            <section aria-labelledby="languages-title">
              <h2 id="languages-title">
                <Languages size={18} aria-hidden="true" />
                Языки
              </h2>
              <ul className={styles.languageList}>
                {resume.languages.map((language) => (
                  <li key={language.name}>
                    <strong>{language.name}</strong>
                    <span>{language.level}</span>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>

        <section className={styles.contacts} aria-labelledby="contacts-title">
          <h2 id="contacts-title">Контакты</h2>
          <ul className={styles.contactList}>
            {portfolio.contacts
              .filter((contact) => contact.value !== null && contact.href !== null)
              .map((contact) => {
                const isExternal = contact.href?.startsWith("https://");
                const canCopy =
                  contact.id === "email" || contact.id === "telegram";
                const hasCopied = copiedContactId === contact.id;
                const copiedLabel =
                  contact.id === "email" ? "Email скопирован" : "Telegram скопирован";
                const copyLabel =
                  contact.id === "email" ? "Копировать email" : "Копировать Telegram";

                return (
                  <li key={contact.id}>
                    <span className={styles.contactText}>
                      <span>{contact.label}</span>
                      <a
                        href={contact.href ?? undefined}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noopener noreferrer" : undefined}
                      >
                        {contact.value}
                        {isExternal && (
                          <ArrowUpRight size={14} aria-hidden="true" />
                        )}
                      </a>
                    </span>
                    {canCopy && (
                      <button
                        type="button"
                        className={styles.copyButton}
                        aria-label={
                          hasCopied ? copiedLabel : copyLabel
                        }
                        onClick={() =>
                          copyContact(contact.value ?? "", contact.id)
                        }
                      >
                        {hasCopied ? (
                          <Check size={16} aria-hidden="true" />
                        ) : (
                          <Copy size={16} aria-hidden="true" />
                        )}
                        <span>
                          {hasCopied ? copiedLabel : copyLabel}
                        </span>
                      </button>
                    )}
                  </li>
                );
              })}
          </ul>
          <p className={styles.copyStatus} aria-live="polite" aria-atomic="true">
            {copyStatus}
          </p>
        </section>

        <nav className={styles.employerActions} aria-label="Действия для работодателя">
          <h2>Действия для работодателя</h2>
          <div className={styles.actionLinks}>
            {navigationMode === "standalone" ? (
              <>
                <Link to="/works">Посмотреть работы</Link>
                <Link to="/contacts">Связаться со мной</Link>
              </>
            ) : (
              <>
                <button type="button" onClick={onOpenWorks}>
                  Посмотреть работы
                </button>
                <button type="button" onClick={onOpenContacts}>
                  Связаться со мной
                </button>
              </>
            )}
            {headhunter?.href && (
              <a
                href={headhunter.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                Резюме на HeadHunter
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}
          </div>
        </nav>
      </article>
    </div>
  );
}
