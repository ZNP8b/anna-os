import { useState } from "react";
import { Bot, Plus, Send } from "lucide-react";
import styles from "./AIStudioApp.module.css";

export function AIStudioApp() {
  const [chatNumber, setChatNumber] = useState(0);

  return (
    <main className={styles.app} aria-label="AI Studio">
      <header className={styles.header}>
        <div className={styles.heading}>
          <Bot aria-hidden="true" />
          <h1>AI Studio</h1>
        </div>
        <button
          className={styles.newChat}
          type="button"
          onClick={() => setChatNumber((number) => number + 1)}
        >
          <Plus aria-hidden="true" />
          <span>Новый чат</span>
        </button>
      </header>

      <div className={styles.workspace}>
        <aside className={styles.sidebar} aria-label="Демонстрационные сценарии">
          <p className={styles.sidebarLabel}>Сценарий</p>
          <div className={styles.scenario} aria-current="page">
            <Bot aria-hidden="true" />
            <span>Рекламный визуал увлажняющего крема</span>
          </div>
        </aside>

        <section className={styles.chat} aria-label="Переписка">
          <div className={styles.history}>
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon}>
                <Bot aria-hidden="true" />
              </span>
              <h2>Начните с подготовленного сценария</h2>
              <p>
                {chatNumber === 0
                  ? "Здесь появится демонстрационный диалог о создании рекламного визуала."
                  : "Новый чат готов к началу демонстрационного сценария."}
              </p>
            </div>
          </div>

          <form className={styles.composer}>
            <textarea
              aria-label="Сообщение"
              placeholder="Ввод промпта появится в следующем этапе"
              disabled
              rows={2}
            />
            <button type="button" aria-label="Отправить сообщение" disabled>
              <Send aria-hidden="true" />
            </button>
          </form>

          <p className={styles.notice}>
            Подготовленная интерактивная демонстрация — ответы не генерируются
            AI.
          </p>
        </section>
      </div>
    </main>
  );
}
