import { createStore } from "zustand/vanilla";
import type { AppInstanceLifecycle } from "../../windows/appInstanceLifecycle";

export const BROWSER_PAGE_ID = "demo-cream" as const;
export type BrowserPageId = typeof BROWSER_PAGE_ID;
export type BrowserPageStatus = "loading" | "ready";

export type BrowserSnapshot = {
  instanceId: number;
  pageId: BrowserPageId;
  status: BrowserPageStatus;
  revision: number;
};

export type BrowserActions = {
  navigate: (pageId: BrowserPageId) => boolean;
  getSnapshot: () => BrowserSnapshot;
  subscribe: (listener: () => void) => () => void;
};

export type BrowserStore = BrowserActions & {
  mount: () => void;
  dispose: () => void;
  setReducedMotionPreference: (prefersReducedMotion: boolean) => void;
};

type StoreState = BrowserSnapshot & {
  setSnapshot: (snapshot: BrowserSnapshot) => void;
};

const PAGE_LOAD_DURATION_MS = 750;

export function createBrowserStore(
  lifecycle: AppInstanceLifecycle,
): BrowserStore {
  const instanceId = lifecycle.getSnapshot().instanceId;
  const initialSnapshot: BrowserSnapshot = {
    instanceId,
    pageId: BROWSER_PAGE_ID,
    status: "loading",
    revision: 0,
  };
  let currentSnapshot = initialSnapshot;
  const store = createStore<StoreState>()((set) => ({
    ...initialSnapshot,
    setSnapshot: (snapshot) => {
      currentSnapshot = snapshot;
      set(snapshot);
    },
  }));
  let timer: ReturnType<typeof setTimeout> | null = null;
  let operationToken = 0;
  let mounted = false;
  let disposed = true;
  let prefersReducedMotion = false;
  let unsubscribeLifecycle = () => {};

  function clearTimer() {
    if (timer === null) return;
    clearTimeout(timer);
    timer = null;
  }

  function isInstanceActive() {
    const currentLifecycle = lifecycle.getSnapshot();
    return (
      !disposed &&
      currentLifecycle.instanceId === instanceId &&
      !currentLifecycle.isClosing
    );
  }

  function startLoading(revision: number) {
    clearTimer();
    const token = ++operationToken;
    if (!mounted || prefersReducedMotion || !isInstanceActive()) return;

    timer = setTimeout(() => {
      timer = null;
      if (
        !isInstanceActive() ||
        operationToken !== token ||
        store.getState().revision !== revision
      ) {
        return;
      }

      store.getState().setSnapshot({
        ...currentSnapshot,
        status: "ready",
      });
    }, PAGE_LOAD_DURATION_MS);
  }

  function navigate(pageId: BrowserPageId) {
    if (pageId !== BROWSER_PAGE_ID || !isInstanceActive()) return false;

    const revision = store.getState().revision + 1;
    store.getState().setSnapshot({
      instanceId,
      pageId,
      status: prefersReducedMotion ? "ready" : "loading",
      revision,
    });
    if (!prefersReducedMotion) startLoading(revision);
    else clearTimer();
    return true;
  }

  function stopForClose() {
    clearTimer();
    operationToken += 1;
    const snapshot = store.getState();
    store.getState().setSnapshot({
      instanceId,
      pageId: snapshot.pageId,
      status: snapshot.status,
      revision: snapshot.revision + 1,
    });
  }

  return {
    navigate,
    getSnapshot: () => currentSnapshot,
    subscribe: (listener) => store.subscribe(listener),
    setReducedMotionPreference: (nextPreference) => {
      prefersReducedMotion = nextPreference;
      if (!nextPreference || !isInstanceActive()) return;

      clearTimer();
      const snapshot = store.getState();
      if (snapshot.status === "ready") return;
      store.getState().setSnapshot({
        ...snapshot,
        status: "ready",
        revision: snapshot.revision + 1,
      });
    },
    mount: () => {
      if (mounted || lifecycle.getSnapshot().instanceId !== instanceId) return;
      disposed = false;
      mounted = true;
      unsubscribeLifecycle = lifecycle.subscribe(() => {
        const currentLifecycle = lifecycle.getSnapshot();
        if (
          currentLifecycle.instanceId === instanceId &&
          currentLifecycle.isClosing
        ) {
          stopForClose();
        }
      });

      if (currentSnapshot.status === "loading") {
        if (prefersReducedMotion) {
          store.getState().setSnapshot({
            ...currentSnapshot,
            status: "ready",
          });
        } else {
          startLoading(currentSnapshot.revision);
        }
      }
    },
    dispose: () => {
      if (!mounted) return;
      mounted = false;
      disposed = true;
      clearTimer();
      operationToken += 1;
      unsubscribeLifecycle();
      unsubscribeLifecycle = () => {};
    },
  };
}
