import { createStore } from "zustand/vanilla";
import type { AppInstanceLifecycle } from "../../windows/appInstanceLifecycle";
import { PHOTOSHOP_PLAYBACK_TIMING } from "./photoshopConfig";

export type PhotoshopPlaybackStage =
  | "base"
  | "headline"
  | "benefits"
  | "accents"
  | "complete";

export type PhotoshopPlaybackSnapshot = {
  status: "idle" | "playing" | "complete";
  stage: PhotoshopPlaybackStage;
  revision: number;
};

export type PhotoshopPlaybackActions = {
  start: () => void;
  reset: () => void;
  getSnapshot: () => PhotoshopPlaybackSnapshot;
  isComplete: () => boolean;
};

type PlaybackState = PhotoshopPlaybackSnapshot & {
  setSnapshot: (snapshot: PhotoshopPlaybackSnapshot) => void;
};

export type PhotoshopPlayback = PhotoshopPlaybackActions & {
  subscribe: (listener: () => void) => () => void;
  mount: () => void;
  dispose: () => void;
  setReducedMotionPreference: (prefersReducedMotion: boolean) => void;
};

const NEXT_STAGE: Partial<
  Record<PhotoshopPlaybackStage, PhotoshopPlaybackStage>
> = {
  base: "headline",
  headline: "benefits",
  benefits: "accents",
  accents: "complete",
};

const INITIAL_SNAPSHOT: PhotoshopPlaybackSnapshot = {
  status: "idle",
  stage: "base",
  revision: 0,
};

export function createPhotoshopPlayback(
  lifecycle: AppInstanceLifecycle,
): PhotoshopPlayback {
  const instanceId = lifecycle.getSnapshot().instanceId;
  let currentSnapshot = INITIAL_SNAPSHOT;
  const store = createStore<PlaybackState>()((set) => ({
    ...INITIAL_SNAPSHOT,
    setSnapshot: (snapshot) => {
      currentSnapshot = snapshot;
      set(snapshot);
    },
  }));
  let timer: ReturnType<typeof setTimeout> | null = null;
  let playbackRunToken = 0;
  let mounted = false;
  let prefersReducedMotion = false;
  let unsubscribeLifecycle = () => {};

  function clearTimer() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function isLifecycleActive() {
    const currentLifecycle = lifecycle.getSnapshot();
    return (
      currentLifecycle.instanceId === instanceId &&
      !currentLifecycle.isClosing
    );
  }

  function isCurrentRun(revision: number, runToken: number) {
    return (
      mounted &&
      isLifecycleActive() &&
      playbackRunToken === runToken &&
      store.getState().revision === revision
    );
  }

  function finish(revision: number, runToken: number) {
    if (!isCurrentRun(revision, runToken)) return;
    store.getState().setSnapshot({
      status: "complete",
      stage: "complete",
      revision,
    });
  }

  function scheduleNext(revision: number, runToken: number) {
    const stage = store.getState().stage;
    const nextStage = NEXT_STAGE[stage];
    const delay =
      stage === "complete"
        ? undefined
        : PHOTOSHOP_PLAYBACK_TIMING.stageDelaysMs[stage];
    if (!nextStage || delay === undefined) return;

    timer = setTimeout(() => {
      timer = null;
      if (!isCurrentRun(revision, runToken)) return;

      store.getState().setSnapshot({
        status: nextStage === "complete" ? "complete" : "playing",
        stage: nextStage,
        revision,
      });

      if (nextStage !== "complete") scheduleNext(revision, runToken);
    }, delay);
  }

  function start() {
    if (!isLifecycleActive()) return;

    const current = store.getState();
    if (current.status === "playing") return;

    clearTimer();
    const revision = current.revision + 1;
    const runToken = ++playbackRunToken;
    if (prefersReducedMotion) {
      store.getState().setSnapshot({
        status: "complete",
        stage: "complete",
        revision,
      });
      return;
    }

    store.getState().setSnapshot({
      status: "playing",
      stage: "base",
      revision,
    });
    if (mounted) scheduleNext(revision, runToken);
  }

  function reset() {
    clearTimer();
    playbackRunToken += 1;
    const current = store.getState();
    store.getState().setSnapshot({
      status: "idle",
      stage: "base",
      revision: current.revision + 1,
    });
  }

  return {
    start,
    reset,
    subscribe: store.subscribe,
    getSnapshot: () => currentSnapshot,
    isComplete: () => currentSnapshot.status === "complete",
    setReducedMotionPreference: (nextPreference: boolean) => {
      prefersReducedMotion = nextPreference;
      if (nextPreference && store.getState().status === "playing") {
        clearTimer();
        finish(store.getState().revision, playbackRunToken);
      }
    },
    mount: () => {
      if (mounted) return;
      if (!isLifecycleActive()) return;

      mounted = true;
      unsubscribeLifecycle = lifecycle.subscribe(() => {
        const currentLifecycle = lifecycle.getSnapshot();
        if (
          currentLifecycle.instanceId === instanceId &&
          currentLifecycle.isClosing
        ) {
          clearTimer();
          playbackRunToken += 1;
          const current = store.getState();
          store.getState().setSnapshot({
            status: current.status,
            stage: current.stage,
            revision: current.revision + 1,
          });
        }
      });
      if (store.getState().status === "playing") {
        scheduleNext(store.getState().revision, playbackRunToken);
      }
    },
    dispose: () => {
      if (!mounted) return;
      mounted = false;
      clearTimer();
      playbackRunToken += 1;
      unsubscribeLifecycle();
      unsubscribeLifecycle = () => {};
    },
  };
}
