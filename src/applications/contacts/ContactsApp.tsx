import { useState } from "react";
import { portfolio } from "../../content/portfolio";
import styles from "./ContactsApp.module.css";

export function ContactsApp() {
  const [copyStatus, setCopyStatus] = useState("");
  const contacts = portfolio.contacts.filter(
    (contact) => contact.value !== null,
  );
  const socialLinks = portfolio.socialLinks.filter(
    (socialLink) => socialLink.href !== null,
  );

  async function copyContact(value: string) {
    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard API недоступен");
      }

      await navigator.clipboard.writeText(value);
      setCopyStatus("Контакт скопирован.");
    } catch {
      setCopyStatus("Не удалось скопировать контакт. Выделите его вручную.");
    }
  }

  return (
    <article className={styles.page} aria-labelledby="contacts-title">
      <p className={styles.eyebrow}>04 / Контакт</p>
      <h1 id="contacts-title">Давайте знакомиться</h1>
      <p className={styles.introduction}>
        По вопросам сотрудничества можно будет связаться после добавления
        согласованных контактных данных.
      </p>

      {contacts.length > 0 || socialLinks.length > 0 ? (
        <div className={styles.details}>
          {contacts.map((contact) => (
            <section className={styles.contact} key={contact.id}>
              <h2>{contact.label}</h2>
              <div className={styles.contactActions}>
                {contact.href ? (
                  <a href={contact.href}>{contact.value}</a>
                ) : (
                  <span>{contact.value}</span>
                )}
                <button
                  type="button"
                  onClick={() => copyContact(contact.value ?? "")}
                >
                  Скопировать
                </button>
              </div>
            </section>
          ))}
          {socialLinks.length > 0 && (
            <nav aria-label="Социальные и профессиональные ссылки">
              <h2>Ссылки</h2>
              <ul>
                {socialLinks.map((socialLink) => (
                  <li key={socialLink.id}>
                    <a
                      href={socialLink.href ?? undefined}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {socialLink.label} <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      ) : (
        <p className={styles.pending}>
          Контактные данные и ссылки будут добавлены после согласования.
        </p>
      )}

      <p className={styles.status} aria-live="polite" aria-atomic="true">
        {copyStatus}
      </p>
    </article>
  );
}
