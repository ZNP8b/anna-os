export type AppInstanceLifecycleSnapshot = {
  instanceId: number;
  revision: number;
  isClosing: boolean;
};

export type AppInstanceLifecycle = {
  getSnapshot: () => AppInstanceLifecycleSnapshot;
  subscribe: (listener: () => void) => () => void;
  publish: (snapshot: AppInstanceLifecycleSnapshot) => void;
};

export function createAppInstanceLifecycle(
  snapshot: AppInstanceLifecycleSnapshot,
): AppInstanceLifecycle {
  let currentSnapshot = snapshot;
  const listeners = new Set<() => void>();

  return {
    getSnapshot: () => currentSnapshot,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    publish: (nextSnapshot) => {
      if (
        currentSnapshot.instanceId === nextSnapshot.instanceId &&
        currentSnapshot.revision === nextSnapshot.revision &&
        currentSnapshot.isClosing === nextSnapshot.isClosing
      ) {
        return;
      }

      currentSnapshot = nextSnapshot;
      for (const listener of listeners) listener();
    },
  };
}
