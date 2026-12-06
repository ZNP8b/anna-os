import { useLayoutEffect, useRef } from "react";
import type {
  ChangeEvent,
  CompositionEvent,
  FormEvent,
  KeyboardEvent,
  ClipboardEvent,
} from "react";
import { PenLine, Send, X } from "lucide-react";
import { useStore } from "zustand";
import type { AiStudioStore } from "./aiStudioStore";
import styles from "./AIStudioApp.module.css";

type Props = {
  store: AiStudioStore;
  prompt: string;
  prefersReducedMotion: boolean;
  automaticMode: boolean;
};

function getInputType(event: Event) {
  return "inputType" in event && typeof event.inputType === "string"
    ? event.inputType
    : "";
}

function getCodePointLength(value: string) {
  return Array.from(value).length;
}

export function ScriptedPromptComposer({
  store,
  prompt,
  prefersReducedMotion,
  automaticMode,
}: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const compositionInProgress = useRef(false);
  const compositionCommitTime = useRef<number | null>(null);
  const pasteAwaitingBeforeInput = useRef(false);
  const ignoreChange = useRef<{ value: string; timeStamp: number } | null>(
    null,
  );
  const phase = useStore(store, (state) => state.phase);
  const revealPrompt = useStore(store, (state) => state.revealPrompt);
  const deletePromptCodePoints = useStore(
    store,
    (state) => state.deletePromptCodePoints,
  );
  const submitPrompt = useStore(store, (state) => state.submitPrompt);
  const startAutomaticPromptReveal = useStore(
    store,
    (state) => state.startAutomaticPromptReveal,
  );
  const cancelCurrentOperation = useStore(
    store,
    (state) => state.cancelCurrentOperation,
  );
  const isAutomaticRevealActive = phase === "promptAutoRevealing";
  const showAutomaticComposer = automaticMode || isAutomaticRevealActive;
  const canSubmit =
    prompt.length > 0 &&
    (automaticMode
      ? phase === "promptReady"
      : phase === "promptPartial" || phase === "promptReady");

  function submitPreparedPrompt() {
    submitPrompt({ prefersReducedMotion, automaticMode });
  }

  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
    textarea.scrollTop = textarea.scrollHeight;
  }, [prompt]);

  function handleBeforeInput(event: FormEvent<HTMLTextAreaElement>) {
    const nativeEvent = event.nativeEvent;
    const inputType = getInputType(nativeEvent);
    if (
      compositionInProgress.current ||
      ("isComposing" in nativeEvent && nativeEvent.isComposing) ||
      inputType === "insertCompositionText"
    ) {
      return;
    }

    if (!inputType) return;

    const compositionCommittedRecently =
      compositionCommitTime.current !== null &&
      nativeEvent.timeStamp - compositionCommitTime.current <= 100;
    if (
      inputType === "insertFromComposition" ||
      (inputType === "insertText" && compositionCommittedRecently)
    ) {
      event.preventDefault();
      compositionCommitTime.current = null;
      ignoreChange.current = {
        value: event.currentTarget.value,
        timeStamp: nativeEvent.timeStamp,
      };
      return;
    }

    if (inputType === "insertFromPaste") {
      event.preventDefault();
      if (!pasteAwaitingBeforeInput.current) revealPrompt();
      pasteAwaitingBeforeInput.current = false;
      ignoreChange.current = {
        value: event.currentTarget.value,
        timeStamp: nativeEvent.timeStamp,
      };
      return;
    }

    if (inputType.startsWith("delete")) {
      event.preventDefault();
      ignoreChange.current = {
        value: event.currentTarget.value,
        timeStamp: nativeEvent.timeStamp,
      };
      deletePromptCodePoints();
      return;
    }

    if (inputType.startsWith("insert")) {
      event.preventDefault();
      ignoreChange.current = {
        value: event.currentTarget.value,
        timeStamp: nativeEvent.timeStamp,
      };
      revealPrompt();
    }
  }

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    if (compositionInProgress.current) return;
    const nextValue = event.currentTarget.value;
    const ignoredChange = ignoreChange.current;
    if (
      ignoredChange &&
      (ignoredChange.value === nextValue ||
        Math.abs(event.nativeEvent.timeStamp - ignoredChange.timeStamp) <= 100)
    ) {
      ignoreChange.current = null;
      return;
    }
    ignoreChange.current = null;

    const nextLength = getCodePointLength(nextValue);
    const currentLength = getCodePointLength(prompt);
    if (nextLength < currentLength) {
      deletePromptCodePoints(currentLength - nextLength);
    } else if (nextLength > currentLength) {
      revealPrompt();
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    event.preventDefault();
    pasteAwaitingBeforeInput.current = true;
    ignoreChange.current = {
      value: event.currentTarget.value,
      timeStamp: event.nativeEvent.timeStamp,
    };
    revealPrompt();
  }

  function handleCompositionStart() {
    compositionInProgress.current = true;
  }

  function handleCompositionEnd(event: CompositionEvent<HTMLTextAreaElement>) {
    compositionInProgress.current = false;
    compositionCommitTime.current = event.nativeEvent.timeStamp;
    pasteAwaitingBeforeInput.current = false;
    ignoreChange.current = {
      value: event.currentTarget.value,
      timeStamp: event.nativeEvent.timeStamp,
    };
    revealPrompt();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.nativeEvent.isComposing ||
      compositionInProgress.current
    ) {
      return;
    }

    event.preventDefault();
    submitPreparedPrompt();
  }

  return (
    <form
      className={styles.composer}
      onSubmit={(event) => {
        event.preventDefault();
        submitPreparedPrompt();
      }}
    >
      {showAutomaticComposer ? (
        <div className={styles.automaticComposer}>
          <p aria-hidden="true">{prompt || "Подготовленный промпт"}</p>
          <div className={styles.automaticActions}>
            {isAutomaticRevealActive ? (
              <button
                className={styles.automaticAction}
                type="button"
                onClick={cancelCurrentOperation}
              >
                <X aria-hidden="true" />
                <span>Отменить ввод</span>
              </button>
            ) : phase !== "promptReady" &&
              phase !== "turnComplete" &&
              phase !== "conversationComplete" &&
              phase !== "responseStreaming" &&
              phase !== "imageGenerating" &&
              phase !== "imageLoading" ? (
              <button
                className={styles.automaticAction}
                type="button"
                onClick={startAutomaticPromptReveal}
              >
                <PenLine aria-hidden="true" />
                <span>Ввести промпт</span>
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <textarea
          aria-label="Подготовленный промпт"
          autoComplete="off"
          autoCorrect="off"
          ref={textareaRef}
          onBeforeInput={handleBeforeInput}
          onChange={handleChange}
          onCompositionEnd={handleCompositionEnd}
          onCompositionStart={handleCompositionStart}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder="Введите подготовленный промпт"
          readOnly={
            phase === "promptCompleting" ||
            phase === "turnComplete" ||
            phase === "conversationComplete" ||
            phase === "responseStreaming" ||
            phase === "imageGenerating" ||
            phase === "imageLoading"
          }
          rows={2}
          value={prompt}
        />
      )}
      <button
        type="submit"
        aria-label="Отправить подготовленный промпт"
        disabled={!canSubmit}
      >
        <Send aria-hidden="true" />
      </button>
    </form>
  );
}
