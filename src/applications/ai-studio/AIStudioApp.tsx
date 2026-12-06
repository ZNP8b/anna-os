import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useStore } from "zustand";
import { Bot, Download, Plus, X } from "lucide-react";
import { useMediaQuery } from "usehooks-ts";
import { useAppInstanceLifecycleSource } from "../AppInstanceContext";
import { createAiStudioStore } from "./aiStudioStore";
import { ScriptedPromptComposer } from "./ScriptedPromptComposer";
import { demoConversation } from "./conversation";
import { publicAssetUrl } from "../../shared/publicAssetUrl";
import styles from "./AIStudioApp.module.css";

const ProjectLightbox = lazy(() => import("../../shared/ProjectLightbox"));

export function AIStudioApp() {
  const lifecycleSource = useAppInstanceLifecycleSource();
  const [store] = useState(() => createAiStudioStore(lifecycleSource));
  const historyRef = useRef<HTMLDivElement>(null);
  const lightboxTriggerRef = useRef<HTMLButtonElement | null>(null);
  const historyWasAtEnd = useRef(true);
  const [lightboxImage, setLightboxImage] = useState<
    (typeof demoConversation.turns)[number]["image"]
  >();
  const [hasOpenedLightbox, setHasOpenedLightbox] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const automaticMode = useMediaQuery("(pointer: coarse) and (hover: none)", {
    initializeWithValue: false,
  });
  const prefersReducedMotion =
    useMediaQuery("(prefers-reduced-motion: reduce)", {
      initializeWithValue: false,
    }) || false;
  useEffect(() => {
    store.mount();
    return () => store.dispose();
  }, [store]);
  useEffect(() => {
    store.getState().setReducedMotionPreference(prefersReducedMotion);
  }, [prefersReducedMotion, store]);
  const turnIndex = useStore(store, (state) => state.turnIndex);
  const revealedCount = useStore(store, (state) => state.revealedCount);
  const messages = useStore(store, (state) => state.messages);
  const phase = useStore(store, (state) => state.phase);
  const responseRevealedCount = useStore(
    store,
    (state) => state.responseRevealedCount,
  );
  const turn = demoConversation.turns[turnIndex];
  const prompt = Array.from(turn.prompt).slice(0, revealedCount).join("");
  const resetConversation = useStore(
    store,
    (state) => state.resetConversation,
  );
  const cancelCurrentOperation = useStore(
    store,
    (state) => state.cancelCurrentOperation,
  );
  const responseStatus = useStore(store, (state) => state.responseStatus);
  const imageStatus = useStore(store, (state) => state.imageStatus);
  const lastAssistantMessage = [...messages]
    .reverse()
    .find((message) => message.role === "assistant");
  const canCancelPlayback =
    phase === "responseStreaming" ||
    phase === "imageGenerating" ||
    phase === "imageLoading";
  const playbackStatus =
    phase === "responseStreaming"
      ? "AI Studio формирует подготовленный ответ…"
      : phase === "imageGenerating"
        ? "Создаю изображение…"
        : phase === "imageLoading"
          ? "Загружаю изображение…"
          : lastAssistantMessage?.imageStatus === "canceled" ||
              imageStatus === "canceled"
            ? "Создание изображения отменено."
            : lastAssistantMessage?.playbackStatus === "canceled" ||
                responseStatus === "canceled"
              ? "Ответ остановлен."
              : lastAssistantMessage?.imageStatus === "error" ||
                  imageStatus === "error"
                ? "Не удалось загрузить изображение."
                : lastAssistantMessage?.playbackStatus === "complete"
                  ? phase === "conversationComplete"
                    ? "Ответ готов. Диалог завершён."
                    : "Ответ готов. Доступно следующее уточнение."
                  : "";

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
  }, [
    messages.length,
    prefersReducedMotion,
    responseRevealedCount,
    imageStatus,
  ]);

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
                    {message.playbackStatus === "canceled" && (
                      <p className={styles.imageStatus}>Ответ остановлен.</p>
                    )}
                    {message.image && (
                      <figure className={styles.result}>
                        {message.imageStatus === "ready" ||
                        message.imageStatus === "loading" ? (
                          <button
                            aria-label="Открыть изображение в увеличенном виде"
                            className={styles.resultPreview}
                            onClick={(event) => {
                              lightboxTriggerRef.current = event.currentTarget;
                              setLightboxImage(message.image);
                              setHasOpenedLightbox(true);
                              setLightboxOpen(true);
                            }}
                            type="button"
                          >
                            <motion.img
                              className={styles.resultImage}
                              src={
                                publicAssetUrl(message.image.src) ??
                                message.image.src
                              }
                              alt={message.image.alt}
                              width={message.image.width}
                              height={message.image.height}
                              initial={
                                prefersReducedMotion
                                  ? false
                                  : { filter: "blur(12px)" }
                              }
                              animate={{
                                filter:
                                  prefersReducedMotion ||
                                  message.imageStatus === "ready"
                                    ? "blur(0px)"
                                    : "blur(12px)",
                              }}
                              transition={{
                                duration: prefersReducedMotion ? 0 : 0.45,
                                ease: "easeOut",
                              }}
                            />
                          </button>
                        ) : (
                          <p className={styles.imageStatus}>
                            {message.imageStatus === "error"
                              ? "Не удалось загрузить изображение."
                              : message.imageStatus === "canceled"
                                ? "Создание изображения отменено."
                                : "Подготавливаю изображение…"}
                          </p>
                        )}
                        {message.imageStatus === "ready" &&
                          message.image.downloadName && (
                            <figcaption>
                              <a
                                href={
                                  publicAssetUrl(message.image.src) ??
                                  message.image.src
                                }
                                download={message.image.downloadName}
                              >
                                <Download aria-hidden="true" />
                                <span>Скачать изображение</span>
                              </a>
                            </figcaption>
                          )}
                      </figure>
                    )}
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

          {(playbackStatus || canCancelPlayback) && (
            <div className={styles.playbackStatus}>
              <p role="status" aria-live="polite">
                {playbackStatus}
              </p>
              {canCancelPlayback && (
                <button type="button" onClick={cancelCurrentOperation}>
                  <X aria-hidden="true" />
                  <span>Отменить</span>
                </button>
              )}
            </div>
          )}

          <ScriptedPromptComposer
            store={store}
            prompt={prompt}
            prefersReducedMotion={prefersReducedMotion}
            automaticMode={automaticMode}
          />

          <p className={styles.notice}>
            Демонстрационная версия: ответы подготовлены заранее и не
            генерируются AI.
          </p>
        </section>
      </div>
      {hasOpenedLightbox && lightboxImage && (
        <Suspense fallback={null}>
          <ProjectLightbox
            open={lightboxOpen}
            close={() => setLightboxOpen(false)}
            index={0}
            slides={[
              {
                src:
                  publicAssetUrl(lightboxImage.src) ?? lightboxImage.src,
                alt: lightboxImage.alt,
                width: lightboxImage.width,
                height: lightboxImage.height,
                title: "Результат AI Studio",
                description: lightboxImage.alt,
              },
            ]}
            prefersReducedMotion={prefersReducedMotion}
            onView={() => {}}
            onExited={() => lightboxTriggerRef.current?.focus()}
            className="ai-studio-lightbox"
          />
        </Suspense>
      )}
    </main>
  );
}
