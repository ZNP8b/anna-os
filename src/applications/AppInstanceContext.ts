import { createContext, useContext, useSyncExternalStore } from "react";
import type {
  AppInstanceLifecycle,
  AppInstanceLifecycleSnapshot,
} from "../windows/appInstanceLifecycle";

export const AppInstanceContext = createContext<AppInstanceLifecycle | null>(
  null,
);

export function useAppInstanceLifecycleSource(): AppInstanceLifecycle {
  const lifecycle = useContext(AppInstanceContext);
  if (!lifecycle) {
    throw new Error("AppInstanceContext is required for window applications.");
  }
  return lifecycle;
}

export function useAppInstanceLifecycle(): AppInstanceLifecycleSnapshot {
  const lifecycle = useAppInstanceLifecycleSource();

  return useSyncExternalStore(
    lifecycle.subscribe,
    lifecycle.getSnapshot,
    lifecycle.getSnapshot,
  );
}
