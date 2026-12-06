import { createStore } from "zustand/vanilla";
import type { StoreApi } from "zustand/vanilla";
import type { AppInstanceLifecycle } from "../../windows/appInstanceLifecycle";
import { demoConversation } from "./conversation";
import { AI_STUDIO_INPUT_CONFIG } from "./aiStudioConfig";

export type AiStudioPhase =
  | "initialEmpty"
  | "promptPartial"
  | "promptAutoRevealing"
  | "promptCompleting"
  | "promptReady"
  | "promptCanceled"
  | "responseStreaming"
  | "responseCanceled"
  | "imageGenerating"
  | "imageLoading"
  | "turnComplete"
  | "conversationComplete";

export type AiStudioMessage = {
  id: string;
  turnId: string;
  role: "user" | "assistant";
  content: string;
};

export type AiStudioImageStatus =
  | "not-started"
  | "loading"
  | "ready"
  | "error"
  | "canceled";

export type AiStudioSnapshot = {
  instanceId: number;
  operationRevision: number;
  conversationId: string;
  turnId: string;
  turnIndex: number;
  phase: AiStudioPhase;
  revealedCount: number;
  totalPromptCodePoints: number;
  responseStatus: "idle" | "complete" | "canceled";
  responseText: string;
  responseRevealedCount: number;
  turnStatus: "in-progress" | "complete";
  imageId: string | null;
  imageStatus: AiStudioImageStatus;
};

export type AiStudioStoreState = AiStudioSnapshot & {
  messages: AiStudioMessage[];
  revealPrompt: (count?: number) => void;
  deletePromptCodePoints: (count?: number) => void;
  startAutomaticPromptReveal: () => void;
  submitPrompt: (prefersReducedMotion?: boolean) => void;
  nextTurn: () => void;
  cancelCurrentOperation: () => void;
  resetConversation: () => void;
  getSnapshot: () => AiStudioSnapshot;
};

export type AiStudioStore = StoreApi<AiStudioStoreState> & {
  mount: () => void;
  dispose: () => void;
};

const SUBMIT_COMPLETION_FRAME_MS = 16;
const INITIAL_SNAPSHOT: Omit<
  AiStudioSnapshot,
  "instanceId" | "totalPromptCodePoints" | "turnId" | "imageId"
> = {
  operationRevision: 0,
  conversationId: demoConversation.id,
  turnIndex: 0,
  phase: "initialEmpty",
  revealedCount: 0,
  responseStatus: "idle",
  responseText: "",
  responseRevealedCount: 0,
  turnStatus: "in-progress",
  imageStatus: "not-started",
};

function getCodePointLength(value: string) {
  return Array.from(value).length;
}

function getRevealedCount(current: number, total: number, count: number) {
  return Math.min(total, current + Math.max(0, count));
}

function createSnapshot(
  instanceId: number,
  values: Omit<
    AiStudioSnapshot,
    "instanceId" | "totalPromptCodePoints" | "turnId" | "imageId"
  >,
): AiStudioSnapshot {
  const turn = demoConversation.turns[values.turnIndex];
  return {
    ...values,
    instanceId,
    turnId: turn.id,
    totalPromptCodePoints: getCodePointLength(turn.prompt),
    imageId: turn.image?.id ?? null,
  };
}

function completeSubmittedTurn(
  getState: StoreApi<AiStudioStoreState>["getState"],
  setState: StoreApi<AiStudioStoreState>["setState"],
  operationRevision: number,
  turnId: string,
) {
  const state = getState();
  if (
    state.operationRevision !== operationRevision ||
    state.turnId !== turnId ||
    state.phase !== "promptReady" ||
    state.revealedCount !== state.totalPromptCodePoints
  ) {
    return;
  }

  const turn = demoConversation.turns[state.turnIndex];
  const isFinalTurn = state.turnIndex === demoConversation.turns.length - 1;
  setState({
    messages: [
      ...state.messages,
      {
        id: `${turn.id}-user`,
        turnId: turn.id,
        role: "user",
        content: turn.prompt,
      },
      {
        id: `${turn.id}-assistant`,
        turnId: turn.id,
        role: "assistant",
        content: turn.response,
      },
    ],
    revealedCount: 0,
    phase: isFinalTurn ? "conversationComplete" : "turnComplete",
    responseStatus: "complete",
    responseText: turn.response,
    responseRevealedCount: getCodePointLength(turn.response),
    turnStatus: "complete",
    imageStatus: "not-started",
  });

  if (!isFinalTurn) getState().nextTurn();
}

export function createAiStudioStore(
  lifecycle: AppInstanceLifecycle,
): AiStudioStore {
  const initialLifecycle = lifecycle.getSnapshot();
  let playbackTimer: ReturnType<typeof setTimeout> | null = null;
  let disposed = true;
  let unsubscribeLifecycle = () => {};

  function isInstanceActive() {
    const currentLifecycle = lifecycle.getSnapshot();
    return (
      !disposed &&
      currentLifecycle.instanceId === initialLifecycle.instanceId &&
      !currentLifecycle.isClosing
    );
  }

  function clearPlaybackTimer() {
    if (playbackTimer !== null) {
      clearTimeout(playbackTimer);
      playbackTimer = null;
    }
  }

  function cancelPlayback() {
    clearPlaybackTimer();
  }

  function createInitialState(
    getState: StoreApi<AiStudioStoreState>["getState"],
    setState: StoreApi<AiStudioStoreState>["setState"],
  ): AiStudioStoreState {
    return {
      ...createSnapshot(initialLifecycle.instanceId, INITIAL_SNAPSHOT),
      messages: [],
      revealPrompt: (count = AI_STUDIO_INPUT_CONFIG.manualChunkSize) => {
        if (!isInstanceActive()) return;
        const state = getState();
        if (
          state.phase === "promptAutoRevealing" ||
          state.phase === "promptCompleting" ||
          state.phase === "promptCanceled" ||
          state.phase === "turnComplete" ||
          state.phase === "conversationComplete"
        ) {
          return;
        }

        const revealedCount = getRevealedCount(
          state.revealedCount,
          state.totalPromptCodePoints,
          count,
        );
        setState({
          revealedCount,
          phase:
            revealedCount === state.totalPromptCodePoints
              ? "promptReady"
              : "promptPartial",
        });
      },
      deletePromptCodePoints: (count = 1) => {
        if (!isInstanceActive()) return;
        const state = getState();
        if (
          state.phase === "promptAutoRevealing" ||
          state.phase === "promptCompleting" ||
          state.phase === "turnComplete" ||
          state.phase === "conversationComplete"
        ) {
          return;
        }

        const revealedCount = Math.max(
          0,
          state.revealedCount - Math.max(0, count),
        );
        setState({
          revealedCount,
          phase: revealedCount === 0 ? "initialEmpty" : "promptPartial",
        });
      },
      startAutomaticPromptReveal: () => {
        if (!isInstanceActive()) return;
        const state = getState();
        if (
          state.phase !== "initialEmpty" &&
          state.phase !== "promptPartial" &&
          state.phase !== "promptCanceled"
        ) {
          return;
        }

        cancelPlayback();
        const operationRevision = state.operationRevision + 1;
        const turnId = state.turnId;
        setState({
          ...state,
          operationRevision,
          phase: "promptAutoRevealing",
        });

        const revealNextCodePoint = () => {
          const currentLifecycle = lifecycle.getSnapshot();
          const currentState = getState();
          if (
            !isInstanceActive() ||
            currentLifecycle.instanceId !== initialLifecycle.instanceId ||
            currentState.operationRevision !== operationRevision ||
            currentState.turnId !== turnId ||
            currentState.phase !== "promptAutoRevealing"
          ) {
            return;
          }

          const revealedCount = getRevealedCount(
            currentState.revealedCount,
            currentState.totalPromptCodePoints,
            1,
          );
          if (revealedCount >= currentState.totalPromptCodePoints) {
            playbackTimer = null;
            setState({ revealedCount, phase: "promptReady" });
            return;
          }

          setState({ revealedCount, phase: "promptAutoRevealing" });
          playbackTimer = setTimeout(
            revealNextCodePoint,
            AI_STUDIO_INPUT_CONFIG.automaticRevealDelayMs,
          );
        };

        playbackTimer = setTimeout(
          revealNextCodePoint,
          AI_STUDIO_INPUT_CONFIG.automaticRevealDelayMs,
        );
      },
      submitPrompt: (prefersReducedMotion = false) => {
        if (!isInstanceActive()) return;
        const state = getState();
        if (
          state.revealedCount === 0 ||
          state.phase === "promptAutoRevealing" ||
          state.phase === "promptCanceled" ||
          state.phase === "turnComplete" ||
          state.phase === "conversationComplete"
        ) {
          return;
        }

        const turn = demoConversation.turns[state.turnIndex];
        if (state.revealedCount === state.totalPromptCodePoints) {
          completeSubmittedTurn(
            getState,
            setState,
            state.operationRevision,
            state.turnId,
          );
          return;
        }

        const operationRevision = state.operationRevision + 1;
        setState({
          operationRevision,
          phase: "promptCompleting",
        });

        if (prefersReducedMotion) {
          setState({
            revealedCount: state.totalPromptCodePoints,
            phase: "promptReady",
          });
          completeSubmittedTurn(
            getState,
            setState,
            operationRevision,
            turn.id,
          );
          return;
        }

        const startedAt = Date.now();
        const initialRevealedCount = state.revealedCount;
        const remainingCount =
          state.totalPromptCodePoints - initialRevealedCount;
        const revealRemainingPrompt = () => {
          const currentLifecycle = lifecycle.getSnapshot();
          const currentState = getState();
          if (
            !isInstanceActive() ||
            currentLifecycle.instanceId !== initialLifecycle.instanceId ||
            currentState.operationRevision !== operationRevision ||
            currentState.turnId !== turn.id ||
            currentState.phase !== "promptCompleting"
          ) {
            return;
          }

          const progress = Math.min(
            1,
            (Date.now() - startedAt) /
              AI_STUDIO_INPUT_CONFIG.submitCompletionDurationMs,
          );
          const targetCount =
            initialRevealedCount + Math.ceil(remainingCount * progress);
          const revealedCount = getRevealedCount(
            currentState.revealedCount,
            currentState.totalPromptCodePoints,
            Math.max(0, targetCount - currentState.revealedCount),
          );
          if (revealedCount !== currentState.revealedCount) {
            setState({ revealedCount });
          }

          if (progress === 1) {
            playbackTimer = null;
            setState({ phase: "promptReady" });
            completeSubmittedTurn(
              getState,
              setState,
              operationRevision,
              turn.id,
            );
            return;
          }

          playbackTimer = setTimeout(
            revealRemainingPrompt,
            SUBMIT_COMPLETION_FRAME_MS,
          );
        };

        playbackTimer = setTimeout(
          revealRemainingPrompt,
          SUBMIT_COMPLETION_FRAME_MS,
        );
      },
      nextTurn: () => {
        if (!isInstanceActive()) return;
        const state = getState();
        if (state.phase !== "turnComplete") return;

        const turnIndex = state.turnIndex + 1;
        if (turnIndex >= demoConversation.turns.length) return;
        cancelPlayback();
        setState({
          ...createSnapshot(initialLifecycle.instanceId, {
            ...INITIAL_SNAPSHOT,
            operationRevision: state.operationRevision + 1,
            turnIndex,
          }),
          messages: state.messages,
          revealPrompt: state.revealPrompt,
          deletePromptCodePoints: state.deletePromptCodePoints,
          startAutomaticPromptReveal: state.startAutomaticPromptReveal,
          submitPrompt: state.submitPrompt,
          nextTurn: state.nextTurn,
          cancelCurrentOperation: state.cancelCurrentOperation,
          resetConversation: state.resetConversation,
          getSnapshot: state.getSnapshot,
        });
      },
      cancelCurrentOperation: () => {
        if (!isInstanceActive()) return;
        const state = getState();
        if (
          state.phase !== "promptAutoRevealing" &&
          state.phase !== "promptCompleting" &&
          state.phase !== "responseStreaming" &&
          state.phase !== "imageGenerating"
        ) {
          return;
        }
        cancelPlayback();
        const operationRevision = state.operationRevision + 1;
        if (state.phase === "promptAutoRevealing") {
          setState({ operationRevision, phase: "promptCanceled" });
          return;
        }

        if (state.phase === "promptCompleting") {
          setState({
            operationRevision,
            phase:
              state.revealedCount === 0 ? "initialEmpty" : "promptPartial",
          });
          return;
        }

        if (state.phase === "responseStreaming") {
          setState({
            operationRevision,
            phase: "responseCanceled",
            responseStatus: "canceled",
          });
          return;
        }

        setState({
          operationRevision,
          phase:
            state.turnIndex === demoConversation.turns.length - 1
              ? "conversationComplete"
              : "turnComplete",
          turnStatus: "complete",
          imageStatus: "canceled",
        });
      },
      resetConversation: () => {
        if (!isInstanceActive()) return;
        cancelPlayback();
        const state = getState();
        setState({
          ...createSnapshot(initialLifecycle.instanceId, {
            ...INITIAL_SNAPSHOT,
            operationRevision: state.operationRevision + 1,
          }),
          messages: [],
          revealPrompt: state.revealPrompt,
          deletePromptCodePoints: state.deletePromptCodePoints,
          startAutomaticPromptReveal: state.startAutomaticPromptReveal,
          submitPrompt: state.submitPrompt,
          nextTurn: state.nextTurn,
          cancelCurrentOperation: state.cancelCurrentOperation,
          resetConversation: state.resetConversation,
          getSnapshot: state.getSnapshot,
        });
      },
      getSnapshot: () => {
        const state = getState();
        return {
          instanceId: state.instanceId,
          operationRevision: state.operationRevision,
          conversationId: state.conversationId,
          turnId: state.turnId,
          turnIndex: state.turnIndex,
          phase: state.phase,
          revealedCount: state.revealedCount,
          totalPromptCodePoints: state.totalPromptCodePoints,
          responseStatus: state.responseStatus,
          responseText: state.responseText,
          responseRevealedCount: state.responseRevealedCount,
          turnStatus: state.turnStatus,
          imageId: state.imageId,
          imageStatus: state.imageStatus,
        };
      },
    };
  }

  const store = createStore<AiStudioStoreState>()((set, get) =>
    createInitialState(get, set),
  );

  return Object.assign(store, {
    mount: () => {
      if (!disposed) return;
      disposed = false;
      unsubscribeLifecycle = lifecycle.subscribe(() => {
        if (!lifecycle.getSnapshot().isClosing) return;
        cancelPlayback();
        const state = store.getState();
        const canceledPhase =
          state.phase === "promptAutoRevealing"
            ? "promptCanceled"
            : state.phase === "promptCompleting"
              ? state.revealedCount === 0
                ? "initialEmpty"
                : "promptPartial"
              : state.phase;
        store.setState({
          operationRevision: state.operationRevision + 1,
          phase: canceledPhase,
        });
      });
    },
    dispose: () => {
      if (disposed) return;
      disposed = true;
      cancelPlayback();
      unsubscribeLifecycle();
    },
  });
}
