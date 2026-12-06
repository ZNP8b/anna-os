import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useStore } from "zustand";
import { Bot, Plus } from "lucide-react";
import { useAppInstanceLifecycleSource } from "../AppInstanceContext";
import { createAiStudioStore } from "./aiStudioStore";
import { ScriptedPromptComposer } from "./ScriptedPromptComposer";
import { demoConversation } from "./conversation";
import styles from "./AIStudioApp.module.css";

export function AIStudioApp() {
  const lifecycleSource = useAppInstanceLifecycleSource();
  const [store] = useState(() => createAiStudioStore(lifecycleSource));
  const historyRef = useRef<HTMLDivElement>(null);
  const historyWasAtEnd = useRef(true);
  const prefersReducedMotion = useReducedMotion() ?? false;
  useEffect(() => {
    store.mount();
    return () => store.dispose();
  }, [store]);
  const turnIndex = useStore(store, (state) => state.turnIndex);
  const revealedCount = useStore(store, (state) => state.revealedCount);
  const messages = useStore(store, (state) => state.messages);
  const phase = useStore(store, (state) => state.phase);
  const turn = demoConversation.turns[turnIndex];
  const prompt = Array.from(turn.prompt).slice(0, revealedCount).join("");
  const resetConversation = useStore(
    store,
    (state) => state.resetConversation,
  );

  useEffect(() => {
    const history = historyRef.current;
    if (!history) return;

    if (messages.length === 0) {
      history.scrollTop = 0;
      historyWasAtEnd.current = true;
      return;
    }

    if (!historyWasAtEnd.current) return;
    history.scrollTo({
      top: history.scrollHeight,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
    historyWasAtEnd.current = true;
  }, [messages.length, prefersReducedMotion]);

  function handleHistoryScroll() {
    const history = historyRef.current;
    if (!history) return;

    const distanceFromEnd =
      history.scrollHeight - history.scrollTop - history.clientHeight;
    historyWasAtEnd.current = distanceFromEnd <= 24;
  }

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
          onClick={resetConversation}
        >
          <Plus aria-hidden="true" />
          <span>Новый чат</span>
        </button>
      </header>

      <div className={styles.workspace}>
        <aside className={styles.sidebar} aria-label="Текущая беседа">
          <div className={styles.scenario}>
            <Bot aria-hidden="true" />
            <span>Рекламный визуал увлажняющего крема</span>
          </div>
        </aside>

        <section className={styles.chat} aria-label="Переписка">
          <div
            className={styles.history}
            aria-live="off"
            onScroll={handleHistoryScroll}
            ref={historyRef}
          >
            {messages.length === 0 ? (
              <div className={styles.emptyState}>
                <span className={styles.emptyIcon}>
                  <Bot aria-hidden="true" />
                </span>
                <h2>Продумайте рекламный визуал</h2>
                <p>
                  Определите композицию и настроение рекламного визуала
                  увлажняющего крема.
                </p>
              </div>
            ) : (
              <div className={styles.messageList}>
                {messages.map((message) => (
                  <motion.article
                    className={`${styles.message} ${
                      message.role === "user"
                        ? styles.userMessage
                        : styles.assistantMessage
                    }`}
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, y: 8 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.18,
                      ease: "easeOut",
                    }}
                    key={message.id}
                  >
                    <p className={styles.messageRole}>
                      {message.role === "user" ? "Вы" : "AI Studio"}
                    </p>
                    <p className={styles.messageText}>{message.content}</p>
                  </motion.article>
                ))}
                {phase === "conversationComplete" && (
                  <div className={styles.turnActions}>
                    <p>Диалог завершён.</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <ScriptedPromptComposer
            store={store}
            prompt={prompt}
            prefersReducedMotion={prefersReducedMotion}
          />

          <p className={styles.notice}>
            Демонстрационная версия: ответы подготовлены заранее и не
            генерируются AI.
          </p>
        </section>
      </div>
    </main>
  );
}
