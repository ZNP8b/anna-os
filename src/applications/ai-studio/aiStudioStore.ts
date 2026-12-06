import { createStore } from "zustand/vanilla";
import type { StoreApi } from "zustand/vanilla";
import type { AppInstanceLifecycle } from "../../windows/appInstanceLifecycle";
import { demoConversation } from "./conversation";
import type { PreparedImageMetadata } from "./conversation";
import {
  AI_STUDIO_INPUT_CONFIG,
  AI_STUDIO_PLAYBACK_CONFIG,
} from "./aiStudioConfig";
import { publicAssetUrl } from "../../shared/publicAssetUrl";

export type AiStudioPhase =
  | "initialEmpty"
  | "promptPartial"
  | "promptAutoRevealing"
  | "promptCompleting"
  | "promptReady"
  | "promptCanceled"
  | "responseStreaming"
  | "imageGenerating"
  | "imageLoading"
  | "turnComplete"
  | "conversationComplete";

export type AiStudioMessage = {
  id: string;
  turnId: string;
  role: "user" | "assistant";
  content: string;
  image?: PreparedImageMetadata;
  imageStatus?: AiStudioImageStatus;
  playbackStatus?: "canceled" | "complete";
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
  responseStatus: "idle" | "streaming" | "complete" | "canceled";
  responseText: string;
  responseRevealedCount: number;
  turnStatus: "in-progress" | "complete";
  imageId: string | null;
  imageStatus: AiStudioImageStatus;
};

export type AiStudioStoreState = AiStudioSnapshot & {
  messages: AiStudioMessage[];
  selectConversation: (conversationId: string) => boolean;
  revealPrompt: (count?: number) => void;
  deletePromptCodePoints: (count?: number) => void;
  startAutomaticPromptReveal: () => void;
  submitPrompt: (options?: {
    prefersReducedMotion?: boolean;
    automaticMode?: boolean;
  }) => void;
  nextTurn: () => void;
  cancelCurrentOperation: () => void;
  resetConversation: () => void;
  setReducedMotionPreference: (prefersReducedMotion: boolean) => void;
  getSnapshot: () => AiStudioSnapshot;
};

export type AiStudioStore = StoreApi<AiStudioStoreState> & {
  mount: () => void;
  dispose: () => void;
  waitForTurn: (
    turnId: string,
    operationRevision?: number,
  ) => Promise<AiStudioSnapshot | null>;
  waitForImage: (
    turnId: string,
    imageId: string,
    operationRevision?: number,
  ) => Promise<AiStudioSnapshot | null>;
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

export function createAiStudioStore(
  lifecycle: AppInstanceLifecycle,
): AiStudioStore {
  const initialLifecycle = lifecycle.getSnapshot();
  let playbackTimer: ReturnType<typeof setTimeout> | null = null;
  let imageTimeoutTimer: ReturnType<typeof setTimeout> | null = null;
  let preloadingImage: HTMLImageElement | null = null;
  let prefersReducedMotion = false;
  let turnInterruptedByClose = false;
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

  function clearImagePreload() {
    if (imageTimeoutTimer !== null) {
      clearTimeout(imageTimeoutTimer);
      imageTimeoutTimer = null;
    }

    if (!preloadingImage) return;
    preloadingImage.onload = null;
    preloadingImage.onerror = null;
    preloadingImage = null;
  }

  function cancelPlayback() {
    clearPlaybackTimer();
    clearImagePreload();
  }

  function createInitialState(
    getState: StoreApi<AiStudioStoreState>["getState"],
    setState: StoreApi<AiStudioStoreState>["setState"],
  ): AiStudioStoreState {
    function isCurrentRun(operationRevision: number, turnId: string) {
      const state = getState();
      const currentLifecycle = lifecycle.getSnapshot();
      return (
        isInstanceActive() &&
        currentLifecycle.instanceId === initialLifecycle.instanceId &&
        state.operationRevision === operationRevision &&
        state.turnId === turnId
      );
    }

    function isCurrentImageRun(
      operationRevision: number,
      turnId: string,
      imageId: string,
    ) {
      return (
        isCurrentRun(operationRevision, turnId) &&
        getState().imageId === imageId
      );
    }

    function updateAssistantMessage(
      turnId: string,
      update: (message: AiStudioMessage) => AiStudioMessage,
    ) {
      const state = getState();
      setState({
        messages: state.messages.map((message) =>
          message.turnId === turnId && message.role === "assistant"
            ? update(message)
            : message,
        ),
      });
    }

    function finishTurn(
      operationRevision: number,
      turnId: string,
      imageStatus: AiStudioImageStatus,
    ) {
      if (!isCurrentRun(operationRevision, turnId)) return;
      const state = getState();
      const isFinalTurn = state.turnIndex === demoConversation.turns.length - 1;
      updateAssistantMessage(turnId, (message) => ({
        ...message,
        playbackStatus: "complete",
      }));
      setState({
        phase: isFinalTurn ? "conversationComplete" : "turnComplete",
        turnStatus: "complete",
        imageStatus,
      });
      if (!isFinalTurn) getState().nextTurn();
    }

    function settleImageResource(
      operationRevision: number,
      turnId: string,
      imageId: string,
      status: "ready" | "error",
    ) {
      if (!isCurrentImageRun(operationRevision, turnId, imageId)) return;
      if (imageTimeoutTimer !== null) {
        clearTimeout(imageTimeoutTimer);
        imageTimeoutTimer = null;
      }
      if (preloadingImage) {
        preloadingImage.onload = null;
        preloadingImage.onerror = null;
        preloadingImage = null;
      }
      setState({ imageStatus: status });
      if (getState().phase === "imageLoading") {
        updateAssistantMessage(turnId, (message) => ({
          ...message,
          imageStatus: status,
        }));
        finishTurn(operationRevision, turnId, status);
      }
    }

    function finishImageGeneration(operationRevision: number, turnId: string) {
      if (!isCurrentRun(operationRevision, turnId)) return;
      const state = getState();
      if (state.phase !== "imageGenerating") return;
      if (state.imageStatus === "loading") {
        setState({ phase: "imageLoading" });
        return;
      }
      updateAssistantMessage(turnId, (message) => ({
        ...message,
        imageStatus: state.imageStatus,
      }));
      finishTurn(operationRevision, turnId, state.imageStatus);
    }

    function preloadImage(
      operationRevision: number,
      turnId: string,
      image: PreparedImageMetadata,
    ) {
      if (typeof Image === "undefined") {
        settleImageResource(operationRevision, turnId, image.id, "error");
        return;
      }

      const imageElement = new Image();
      preloadingImage = imageElement;
      imageElement.onload = () =>
        settleImageResource(
          operationRevision,
          turnId,
          image.id,
          imageElement.naturalWidth > 0 ? "ready" : "error",
        );
      imageElement.onerror = () =>
        settleImageResource(
          operationRevision,
          turnId,
          image.id,
          "error",
        );
      imageTimeoutTimer = setTimeout(
        () =>
          settleImageResource(
            operationRevision,
            turnId,
            image.id,
            "error",
          ),
        AI_STUDIO_PLAYBACK_CONFIG.imageLoadTimeoutMs,
      );
      imageElement.src = publicAssetUrl(image.src) ?? image.src;
      if (imageElement.complete) {
        settleImageResource(
          operationRevision,
          turnId,
          image.id,
          imageElement.naturalWidth > 0 ? "ready" : "error",
        );
      }
    }

    function beginImageGeneration(operationRevision: number, turnId: string) {
      if (!isCurrentRun(operationRevision, turnId)) return;
      const state = getState();
      const turn = demoConversation.turns[state.turnIndex];
      if (!turn.image) {
        finishTurn(operationRevision, turnId, "not-started");
        return;
      }

      setState({ phase: "imageGenerating", imageStatus: "loading" });
      updateAssistantMessage(turnId, (message) => ({
        ...message,
        imageStatus: "loading",
      }));
      preloadImage(operationRevision, turnId, turn.image);

      if (prefersReducedMotion) {
        finishImageGeneration(operationRevision, turnId);
        return;
      }

      playbackTimer = setTimeout(
        () => {
          playbackTimer = null;
          finishImageGeneration(operationRevision, turnId);
        },
        AI_STUDIO_PLAYBACK_CONFIG.generationDelayMs,
      );
    }

    function finishResponse(operationRevision: number, turnId: string) {
      if (!isCurrentRun(operationRevision, turnId)) return;
      const state = getState();
      const turn = demoConversation.turns[state.turnIndex];
      updateAssistantMessage(turnId, (message) => ({
        ...message,
        content: turn.response,
      }));
      setState({
        phase: turn.image ? "imageGenerating" : "turnComplete",
        responseStatus: "complete",
        responseRevealedCount: getCodePointLength(turn.response),
        turnStatus: turn.image ? "in-progress" : "complete",
      });
      beginImageGeneration(operationRevision, turnId);
    }

    function revealResponse(operationRevision: number, turnId: string) {
      if (!isCurrentRun(operationRevision, turnId)) return;
      const state = getState();
      if (state.phase !== "responseStreaming") return;
      const turn = demoConversation.turns[state.turnIndex];
      const nextCount = Math.min(
        state.responseRevealedCount +
          AI_STUDIO_PLAYBACK_CONFIG.responseChunkSize,
        getCodePointLength(turn.response),
      );
      const responsePrefix = Array.from(turn.response)
        .slice(0, nextCount)
        .join("");
      setState({ responseRevealedCount: nextCount });
      updateAssistantMessage(turnId, (message) => ({
        ...message,
        content: responsePrefix,
      }));

      if (nextCount >= getCodePointLength(turn.response)) {
        playbackTimer = null;
        finishResponse(operationRevision, turnId);
        return;
      }
      playbackTimer = setTimeout(
        () => revealResponse(operationRevision, turnId),
        AI_STUDIO_PLAYBACK_CONFIG.responseChunkDelayMs,
      );
    }

    function startResponseStreaming(
      operationRevision: number,
      turnId: string,
    ) {
      if (prefersReducedMotion) {
        const turn = demoConversation.turns[getState().turnIndex];
        setState({
          responseStatus: "streaming",
          responseText: turn.response,
          responseRevealedCount: getCodePointLength(turn.response),
        });
        updateAssistantMessage(turnId, (message) => ({
          ...message,
          content: turn.response,
        }));
        finishResponse(operationRevision, turnId);
        return;
      }

      playbackTimer = setTimeout(
        () => revealResponse(operationRevision, turnId),
        AI_STUDIO_PLAYBACK_CONFIG.responseChunkDelayMs,
      );
    }

    function submitPreparedTurn(
      operationRevision: number,
      turnIndex: number,
    ) {
      const state = getState();
      const turn = demoConversation.turns[turnIndex];
      setState({
        operationRevision,
        phase: "responseStreaming",
        revealedCount: 0,
        responseStatus: "streaming",
        responseText: turn.response,
        responseRevealedCount: 0,
        turnStatus: "in-progress",
        imageStatus: "not-started",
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
            content: "",
            image: turn.image,
            imageStatus: turn.image ? "not-started" : undefined,
          },
        ],
      });
      startResponseStreaming(operationRevision, turn.id);
    }

    return {
      ...createSnapshot(initialLifecycle.instanceId, INITIAL_SNAPSHOT),
      messages: [],
      selectConversation: (conversationId) => {
        if (conversationId !== demoConversation.id || !isInstanceActive()) {
          return false;
        }
        getState().resetConversation();
        return true;
      },
      revealPrompt: (count = AI_STUDIO_INPUT_CONFIG.manualChunkSize) => {
        if (!isInstanceActive()) return;
        const state = getState();
        if (
          state.phase !== "initialEmpty" &&
          state.phase !== "promptPartial" &&
          state.phase !== "promptReady" &&
          state.phase !== "promptCanceled"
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
          state.phase !== "initialEmpty" &&
          state.phase !== "promptPartial" &&
          state.phase !== "promptReady" &&
          state.phase !== "promptCanceled"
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
        if (prefersReducedMotion) {
          setState({
            operationRevision,
            revealedCount: state.totalPromptCodePoints,
            phase: "promptReady",
          });
          return;
        }

        setState({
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
      submitPrompt: (options = {}) => {
        if (!isInstanceActive()) return;
        const state = getState();
        const reduceMotion =
          options.prefersReducedMotion ?? prefersReducedMotion;
        if (
          state.revealedCount === 0 ||
          state.phase === "promptAutoRevealing" ||
          state.phase === "turnComplete" ||
          state.phase === "conversationComplete"
        ) {
          return;
        }
        if (
          options.automaticMode &&
          state.phase !== "promptReady"
        ) {
          return;
        }

        const turn = demoConversation.turns[state.turnIndex];
        const operationRevision = state.operationRevision + 1;
        if (state.revealedCount === state.totalPromptCodePoints) {
          submitPreparedTurn(operationRevision, state.turnIndex);
          return;
        }

        setState({
          operationRevision,
          phase: "promptCompleting",
        });

        if (reduceMotion) {
          setState({
            revealedCount: state.totalPromptCodePoints,
            phase: "promptReady",
          });
          submitPreparedTurn(operationRevision, state.turnIndex);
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
            submitPreparedTurn(operationRevision, state.turnIndex);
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
          selectConversation: state.selectConversation,
          revealPrompt: state.revealPrompt,
          deletePromptCodePoints: state.deletePromptCodePoints,
          startAutomaticPromptReveal: state.startAutomaticPromptReveal,
          submitPrompt: state.submitPrompt,
          nextTurn: state.nextTurn,
          cancelCurrentOperation: state.cancelCurrentOperation,
          resetConversation: state.resetConversation,
          setReducedMotionPreference: state.setReducedMotionPreference,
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
          state.phase !== "imageGenerating" &&
          state.phase !== "imageLoading"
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
          updateAssistantMessage(state.turnId, (message) => ({
            ...message,
            playbackStatus: "canceled",
          }));
          setState({
            operationRevision,
            phase:
              state.turnIndex === demoConversation.turns.length - 1
                ? "conversationComplete"
                : "turnComplete",
            responseStatus: "canceled",
            turnStatus: "complete",
          });
          if (state.turnIndex < demoConversation.turns.length - 1) {
            getState().nextTurn();
          }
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
        updateAssistantMessage(state.turnId, (message) => ({
          ...message,
          imageStatus: message.image ? "canceled" : message.imageStatus,
          playbackStatus: "canceled",
        }));
        if (state.turnIndex < demoConversation.turns.length - 1) {
          getState().nextTurn();
        }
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
          selectConversation: state.selectConversation,
          revealPrompt: state.revealPrompt,
          deletePromptCodePoints: state.deletePromptCodePoints,
          startAutomaticPromptReveal: state.startAutomaticPromptReveal,
          submitPrompt: state.submitPrompt,
          nextTurn: state.nextTurn,
          cancelCurrentOperation: state.cancelCurrentOperation,
          resetConversation: state.resetConversation,
          setReducedMotionPreference: state.setReducedMotionPreference,
          getSnapshot: state.getSnapshot,
        });
      },
      setReducedMotionPreference: (nextPreference) => {
        prefersReducedMotion = nextPreference;
        if (!nextPreference) return;

        const state = getState();
        if (state.phase === "promptAutoRevealing") {
          clearPlaybackTimer();
          setState({
            revealedCount: state.totalPromptCodePoints,
            phase: "promptReady",
          });
          return;
        }

        if (state.phase === "promptCompleting") {
          clearPlaybackTimer();
          setState({
            revealedCount: state.totalPromptCodePoints,
            phase: "promptReady",
          });
          submitPreparedTurn(state.operationRevision, state.turnIndex);
          return;
        }

        if (state.phase === "responseStreaming") {
          clearPlaybackTimer();
          const turn = demoConversation.turns[state.turnIndex];
          setState({
            responseRevealedCount: getCodePointLength(turn.response),
          });
          updateAssistantMessage(state.turnId, (message) => ({
            ...message,
            content: turn.response,
          }));
          finishResponse(state.operationRevision, state.turnId);
          return;
        }

        if (state.phase === "imageGenerating") {
          clearPlaybackTimer();
          finishImageGeneration(state.operationRevision, state.turnId);
        }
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

  function waitForSnapshot(
    matches: (snapshot: AiStudioSnapshot) => boolean,
    isStale: (snapshot: AiStudioSnapshot) => boolean,
  ) {
    return new Promise<AiStudioSnapshot | null>((resolve) => {
      let unsubscribe = () => {};
      const checkSnapshot = () => {
        const snapshot = store.getState().getSnapshot();
        if (isStale(snapshot)) {
          unsubscribe();
          resolve(null);
          return;
        }
        if (matches(snapshot)) {
          unsubscribe();
          resolve(snapshot);
        }
      };

      unsubscribe = store.subscribe(checkSnapshot);
      checkSnapshot();
    });
  }

  return Object.assign(store, {
    mount: () => {
      if (!disposed) return;
      disposed = false;
      unsubscribeLifecycle = lifecycle.subscribe(() => {
        const state = store.getState();
        if (lifecycle.getSnapshot().isClosing) {
          cancelPlayback();
          turnInterruptedByClose =
            state.phase === "responseStreaming" ||
            state.phase === "imageGenerating" ||
            state.phase === "imageLoading";
          const canceledPhase =
            state.phase === "promptAutoRevealing"
              ? "promptCanceled"
              : state.phase === "promptCompleting"
                ? state.revealedCount === 0
                  ? "initialEmpty"
                  : "promptPartial"
                : turnInterruptedByClose
                  ? state.turnIndex === demoConversation.turns.length - 1
                    ? "conversationComplete"
                    : "turnComplete"
                  : state.phase;
          store.setState({
            operationRevision: state.operationRevision + 1,
            phase: canceledPhase,
            responseStatus:
              state.phase === "responseStreaming"
                ? "canceled"
                : state.responseStatus,
            turnStatus: turnInterruptedByClose ? "complete" : state.turnStatus,
            imageStatus:
              state.phase === "imageGenerating" ||
              state.phase === "imageLoading"
                ? "canceled"
                : state.imageStatus,
          });
          if (state.phase === "responseStreaming") {
            store.setState({
              messages: store.getState().messages.map((message) =>
                message.turnId === state.turnId &&
                message.role === "assistant"
                  ? {
                      ...message,
                      playbackStatus: "canceled",
                    }
                  : message,
              ),
            });
          } else if (
            state.phase === "imageGenerating" ||
            state.phase === "imageLoading"
          ) {
            store.setState({
              messages: store.getState().messages.map((message) =>
                message.turnId === state.turnId &&
                message.role === "assistant"
                  ? {
                      ...message,
                      imageStatus: message.image ? "canceled" : undefined,
                    }
                  : message,
              ),
            });
          }
          return;
        }

        if (turnInterruptedByClose) {
          turnInterruptedByClose = false;
          const currentState = store.getState();
          if (currentState.phase === "turnComplete") {
            currentState.nextTurn();
          }
        }
      });
    },
    dispose: () => {
      if (disposed) return;
      disposed = true;
      cancelPlayback();
      unsubscribeLifecycle();
    },
    waitForTurn: (
      turnId: string,
      operationRevision = store.getState().operationRevision,
    ) =>
      waitForSnapshot(
        (snapshot) => snapshot.turnStatus === "complete",
        (snapshot) =>
          snapshot.turnId !== turnId ||
          snapshot.operationRevision !== operationRevision,
      ),
    waitForImage: (
      turnId: string,
      imageId: string,
      operationRevision = store.getState().operationRevision,
    ) =>
      waitForSnapshot(
        (snapshot) =>
          snapshot.imageStatus === "ready" ||
          snapshot.imageStatus === "error",
        (snapshot) =>
          snapshot.turnId !== turnId ||
          snapshot.imageId !== imageId ||
          snapshot.operationRevision !== operationRevision,
      ),
  });
}
