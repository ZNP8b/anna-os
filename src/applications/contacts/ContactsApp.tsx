import { useContext, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  Send,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router";
import { AppActionsContext } from "../AppActions";
import { portfolio } from "../../content/portfolio";
import styles from "./ContactsApp.module.css";

type Props = {
  navigationMode?: "window" | "standalone";
};

const contactIcons: Record<string, LucideIcon> = {
  email: Mail,
  telegram: Send,
};

export function ContactsApp({ navigationMode = "window" }: Props) {
  const [copyStatus, setCopyStatus] = useState("");
  const [copiedContactId, setCopiedContactId] = useState<string | null>(null);
  const { onOpenResume } = useContext(AppActionsContext);
  const contacts = portfolio.contacts.filter(
    (contact) => contact.value !== null && contact.href !== null,
  );

  async function copyContact(value: string, contactId: string) {
    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard API недоступен");
      }

      await navigator.clipboard.writeText(value);
      setCopiedContactId(contactId);
      setCopyStatus("Скопировано");
    } catch {
      setCopiedContactId(null);
      setCopyStatus(
        "Не удалось скопировать. Выделите контакт и скопируйте вручную.",
      );
    }
  }

  return (
    <article className={styles.page} aria-labelledby="contacts-title">
      <header className={styles.intro}>
        <p className={styles.eyebrow}>Будем на связи</p>
        <h1 id="contacts-title">Давайте знакомиться!</h1>
        <p className={styles.introduction}>
          Открыта к новым творческим задачам и сотрудничеству. Буду рада
          обсудить ваши идеи, проекты и предложения
        </p>
        <span className={styles.flower} aria-hidden="true">✿</span>
      </header>

      <section className={styles.details} aria-label="Способы связи">
        {contacts.map((contact) => {
          const Icon = contactIcons[contact.id];
          const isExternal = contact.href?.startsWith("https://");
          const isCopyable =
            contact.id === "email" || contact.id === "telegram";

          return (
            <div className={styles.contact} key={contact.id}>
              <span className={styles.icon} aria-hidden="true">
                {Icon ? (
                  <Icon size={21} strokeWidth={1.8} />
                ) : (
                  <span className={styles.brandMark}>
                    {contact.id === "vkontakte" ? "vk" : "hh"}
                  </span>
                )}
              </span>
              <a
                className={styles.contactLink}
                href={contact.href ?? undefined}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
              >
                <span className={styles.contactLabel}>{contact.label}</span>
                <span className={styles.contactValue}>{contact.value}</span>
                <ArrowUpRight
                  className={styles.externalIcon}
                  size={18}
                  aria-hidden="true"
                />
              </a>
              {isCopyable && (
                <button
                  className={styles.copyButton}
                  type="button"
                  aria-label={`Скопировать ${contact.label.toLowerCase()}`}
                  onClick={() =>
                    copyContact(contact.value ?? "", contact.id)
                  }
                >
                  {copiedContactId === contact.id ? (
                    <Check size={18} aria-hidden="true" />
                  ) : (
                    <Copy size={18} aria-hidden="true" />
                  )}
                  <span className={styles.copyLabel}>
                    {copiedContactId === contact.id
                      ? "Скопировано"
                      : "Копировать"}
                  </span>
                </button>
              )}
            </div>
          );
        })}
      </section>

      <p className={styles.status} aria-live="polite" aria-atomic="true">
        {copyStatus}
      </p>

      <nav className={styles.resume} aria-label="Резюме AnnaOS">
        <span className={styles.resumeMark} aria-hidden="true">CV</span>
        <span className={styles.resumeCopy}>
          <strong>Моё резюме</strong>
          <span>Профессиональные навыки и образование</span>
        </span>
        {navigationMode === "standalone" ? (
          <Link className={styles.resumeLink} to="/resume">
            <span className={styles.visuallyHidden}>Открыть резюме AnnaOS</span>
            <ArrowUpRight size={20} aria-hidden="true" />
          </Link>
        ) : (
          <button
            className={styles.resumeLink}
            type="button"
            aria-label="Открыть резюме AnnaOS"
            onClick={onOpenResume}
          >
            <ArrowUpRight size={20} aria-hidden="true" />
          </button>
        )}
      </nav>
    </article>
  );
}
