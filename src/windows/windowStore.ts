import { create } from "zustand";
import { appRegistry, startupAppIds } from "./appRegistry";
import { createAppInstanceLifecycle } from "./appInstanceLifecycle";
import type {
  AppId,
  WindowBounds,
  WindowInstance,
  WindowLayoutMode,
  WorkspaceSize,
} from "./types";

const DESKTOP_MIN_WIDTH = 700;
const DESKTOP_MIN_HEIGHT = 480;
let nextInstanceId = 1;

export type WindowStore = {
  instances: Partial<Record<AppId, WindowInstance>>;
  activeAppId: AppId | null;
  zOrder: AppId[];
  workspaceSize: WorkspaceSize | null;
  startupAppsInitialized: boolean;
  initializeStartupApps: () => void;
  open: (appId: AppId) => void;
  activate: (appId: AppId) => void;
  close: (appId: AppId) => void;
  finishClose: (
    appId: AppId,
    instanceId: number,
    lifecycleRevision: number,
  ) => void;
  minimize: (appId: AppId) => void;
  restore: (appId: AppId) => void;
  returnToDesktop: () => void;
  toggleMaximize: (appId: AppId) => void;
  move: (appId: AppId, bounds: WindowBounds) => void;
  resize: (appId: AppId, bounds: WindowBounds) => void;
  moveFromInteraction: (
    appId: AppId,
    expectedRevision: number,
    bounds: WindowBounds,
  ) => void;
  resizeFromInteraction: (
    appId: AppId,
    expectedRevision: number,
    bounds: WindowBounds,
  ) => void;
  setWorkspaceSize: (size: WorkspaceSize) => void;
};

function getLayoutMode(size: WorkspaceSize | null): WindowLayoutMode {
  if (!size) return "desktop";
  return size.width >= DESKTOP_MIN_WIDTH && size.height >= DESKTOP_MIN_HEIGHT
    ? "desktop"
    : "mobile";
}

function bringToFront(zOrder: AppId[], appId: AppId): AppId[] {
  return [...zOrder.filter((id) => id !== appId), appId];
}

function clampBounds(
  bounds: WindowBounds,
  appId: AppId,
  size: WorkspaceSize | null,
): WindowBounds {
  if (!size || size.width <= 0 || size.height <= 0) return bounds;

  const { minimumSize } = appRegistry[appId];
  const width = Math.min(size.width, Math.max(minimumSize.width, bounds.width));
  const height = Math.min(size.height, Math.max(minimumSize.height, bounds.height));
  const x = Math.min(Math.max(0, bounds.x), size.width - width);
  const y = Math.min(Math.max(0, bounds.y), size.height - height);

  return { x, y, width, height };
}

function getInitialBounds(
  appId: AppId,
  openWindowCount: number,
  workspaceSize: WorkspaceSize | null,
): WindowBounds {
  const initialBounds = appRegistry[appId].initialBounds;
  const cascadedBounds = {
    ...initialBounds,
    x: initialBounds.x + openWindowCount * 28,
    y: initialBounds.y + openWindowCount * 24,
  };

  return getLayoutMode(workspaceSize) === "desktop"
    ? clampBounds(cascadedBounds, appId, workspaceSize)
    : cascadedBounds;
}

function updateBounds(
  instance: WindowInstance,
  bounds: WindowBounds,
  workspaceSize: WorkspaceSize | null,
): WindowInstance {
  const desktopWorkspaceSize =
    getLayoutMode(workspaceSize) === "desktop" ? workspaceSize : null;

  return {
    ...instance,
    normalBounds: clampBounds(bounds, instance.appId, desktopWorkspaceSize),
    geometryRevision: instance.geometryRevision + 1,
  };
}

function nextVisibleActive(
  instances: Partial<Record<AppId, WindowInstance>>,
  zOrder: AppId[],
): AppId | null {
  return [...zOrder]
    .reverse()
    .find(
      (appId) =>
        instances[appId] &&
        !instances[appId].isMinimized &&
        !instances[appId].isClosing,
    ) ?? null;
}

function setBoundsFromInteraction(
  get: () => WindowStore,
  appId: AppId,
  expectedRevision: number,
  bounds: WindowBounds,
): void {
  const current = get().instances[appId];
  if (!current || current.geometryRevision !== expectedRevision || current.isClosing) return;

  get().move(appId, bounds);
}

export const useWindowStore = create<WindowStore>((set, get) => ({
  instances: {},
  activeAppId: null,
  zOrder: [],
  workspaceSize: null,
  startupAppsInitialized: false,

  initializeStartupApps: () =>
    set((state) => {
      if (state.startupAppsInitialized) return state;

      const instances = { ...state.instances };
      const zOrder = [...state.zOrder];
      let nextZOrder = zOrder;

      for (const appId of startupAppIds) {
        if (instances[appId]) continue;

        const instanceId = nextInstanceId++;
        instances[appId] = {
          appId,
          instanceId,
          lifecycle: createAppInstanceLifecycle({
            instanceId,
            revision: 0,
            isClosing: false,
          }),
          normalBounds: getInitialBounds(
            appId,
            nextZOrder.length,
            state.workspaceSize,
          ),
          isMinimized: true,
          isMaximized: false,
          isClosing: false,
          lifecycleRevision: 0,
          geometryRevision: 0,
        };
        nextZOrder = [...nextZOrder, appId];
      }

      return {
        instances,
        zOrder: nextZOrder,
        startupAppsInitialized: true,
      };
    }),

  open: (appId) =>
    set((state) => {
      const current = state.instances[appId];
      const instanceId = current?.instanceId ?? nextInstanceId++;
      const lifecycleRevision = current
        ? current.lifecycleRevision + 1
        : 0;
      const lifecycle =
        current?.lifecycle ??
        createAppInstanceLifecycle({
          instanceId,
          revision: lifecycleRevision,
          isClosing: false,
        });
      lifecycle.publish({
        instanceId,
        revision: lifecycleRevision,
        isClosing: false,
      });
      const instances = {
        ...state.instances,
        [appId]: current
          ? {
              ...current,
              isMinimized: false,
              isClosing: false,
              lifecycleRevision,
            }
          : {
              appId,
              instanceId,
              lifecycle,
              normalBounds: getInitialBounds(
                appId,
                state.zOrder.length,
                state.workspaceSize,
              ),
              isMinimized: false,
              isMaximized: false,
              isClosing: false,
              lifecycleRevision: 0,
              geometryRevision: 0,
            },
      };

      return {
        instances,
        activeAppId: appId,
        zOrder: bringToFront(state.zOrder, appId),
      };
    }),

  activate: (appId) =>
    set((state) => {
      const instance = state.instances[appId];
      if (!instance || instance.isClosing) return state;
      const lifecycleRevision = instance.lifecycleRevision + 1;
      instance.lifecycle.publish({
        instanceId: instance.instanceId,
        revision: lifecycleRevision,
        isClosing: false,
      });

      return {
        instances: {
          ...state.instances,
          [appId]: {
            ...instance,
            isMinimized: false,
            lifecycleRevision,
          },
        },
        activeAppId: appId,
        zOrder: bringToFront(state.zOrder, appId),
      };
    }),

  close: (appId) =>
    set((state) => {
      const instance = state.instances[appId];
      if (!instance || instance.isClosing) return state;
      const lifecycleRevision = instance.lifecycleRevision + 1;
      instance.lifecycle.publish({
        instanceId: instance.instanceId,
        revision: lifecycleRevision,
        isClosing: true,
      });

      const instances = {
        ...state.instances,
        [appId]: {
          ...instance,
          isClosing: true,
          lifecycleRevision,
        },
      };
      const nextZOrder = state.zOrder.filter((id) => id !== appId);
      const layoutMode = getLayoutMode(state.workspaceSize);
      const activeAppId =
        state.activeAppId !== appId
          ? state.activeAppId
          : layoutMode === "mobile"
            ? null
            : nextVisibleActive(instances, nextZOrder);

      return {
        instances,
        activeAppId,
        zOrder: nextZOrder,
      };
    }),

  finishClose: (appId, instanceId, lifecycleRevision) =>
    set((state) => {
      const current = state.instances[appId];
      if (
        !current ||
        !current.isClosing ||
        current.instanceId !== instanceId ||
        current.lifecycleRevision !== lifecycleRevision
      ) {
        return state;
      }

      const instances = { ...state.instances };
      delete instances[appId];
      return { instances };
    }),

  minimize: (appId) =>
    set((state) => {
      const current = state.instances[appId];
      if (!current || current.isMinimized || current.isClosing) return state;
      const lifecycleRevision = current.lifecycleRevision + 1;
      current.lifecycle.publish({
        instanceId: current.instanceId,
        revision: lifecycleRevision,
        isClosing: false,
      });

      const instances = {
        ...state.instances,
        [appId]: {
          ...current,
          isMinimized: true,
          lifecycleRevision,
        },
      };
      const activeAppId =
        state.activeAppId !== appId
          ? state.activeAppId
          : getLayoutMode(state.workspaceSize) === "mobile"
            ? null
            : nextVisibleActive(instances, state.zOrder);

      return { instances, activeAppId };
    }),

  restore: (appId) => get().open(appId),

  returnToDesktop: () => {
    if (getLayoutMode(get().workspaceSize) !== "mobile") return;
    const activeAppId = get().activeAppId;
    if (activeAppId) get().minimize(activeAppId);
  },

  toggleMaximize: (appId) =>
    set((state) => {
      const current = state.instances[appId];
      if (
        !current ||
        current.isClosing ||
        getLayoutMode(state.workspaceSize) !== "desktop"
      ) {
        return state;
      }

      const lifecycleRevision = current.lifecycleRevision + 1;
      current.lifecycle.publish({
        instanceId: current.instanceId,
        revision: lifecycleRevision,
        isClosing: false,
      });

      return {
        instances: {
          ...state.instances,
          [appId]: {
            ...current,
            isMaximized: !current.isMaximized,
            lifecycleRevision,
            geometryRevision: current.geometryRevision + 1,
          },
        },
      };
    }),

  move: (appId, bounds) =>
    set((state) => {
      const current = state.instances[appId];
      if (!current || current.isClosing) return state;
      return {
        instances: {
          ...state.instances,
          [appId]: updateBounds(current, bounds, state.workspaceSize),
        },
      };
    }),

  resize: (appId, bounds) => get().move(appId, bounds),

  moveFromInteraction: (appId, expectedRevision, bounds) =>
    setBoundsFromInteraction(get, appId, expectedRevision, bounds),

  resizeFromInteraction: (appId, expectedRevision, bounds) =>
    setBoundsFromInteraction(get, appId, expectedRevision, bounds),

  setWorkspaceSize: (size) =>
    set((state) => {
      if (
        state.workspaceSize?.width === size.width &&
        state.workspaceSize?.height === size.height
      ) {
        return state;
      }

      const instances = { ...state.instances };
      for (const instance of Object.values(instances)) {
        if (!instance) continue;
        const { appId } = instance;

        const normalBounds =
          getLayoutMode(size) === "desktop"
            ? clampBounds(instance.normalBounds, appId, size)
            : instance.normalBounds;
        instances[appId] = {
          ...instance,
          normalBounds,
          geometryRevision: instance.geometryRevision + 1,
        };
      }

      const previousMode = getLayoutMode(state.workspaceSize);
      const nextMode = getLayoutMode(size);
      const activeInstance = state.activeAppId
        ? instances[state.activeAppId]
        : undefined;
      const activeAppId =
        nextMode === "mobile" &&
        activeInstance &&
        (activeInstance.isMinimized || activeInstance.isClosing)
          ? null
          : state.activeAppId;

      return {
        workspaceSize: size,
        instances,
        activeAppId:
          previousMode === nextMode ? state.activeAppId : activeAppId,
      };
    }),
}));

export const selectActiveAppId = (state: WindowStore) => state.activeAppId;

export const selectWindowInstance =
  (appId: AppId) => (state: WindowStore) =>
    state.instances[appId];

export const selectOpenWindow = (state: WindowStore) => state.open;
export const selectActivateWindow = (state: WindowStore) => state.activate;
export const selectCloseWindow = (state: WindowStore) => state.close;
export const selectFinishWindowClose = (state: WindowStore) =>
  state.finishClose;
export const selectMinimizeWindow = (state: WindowStore) => state.minimize;
export const selectRestoreWindow = (state: WindowStore) => state.restore;
export const selectReturnToDesktop = (state: WindowStore) =>
  state.returnToDesktop;
export const selectToggleMaximize = (state: WindowStore) =>
  state.toggleMaximize;
export const selectMoveWindow = (state: WindowStore) => state.move;
export const selectResizeWindow = (state: WindowStore) => state.resize;
export const selectMoveFromInteraction = (state: WindowStore) =>
  state.moveFromInteraction;
export const selectResizeFromInteraction = (state: WindowStore) =>
  state.resizeFromInteraction;
export const selectSetWorkspaceSize = (state: WindowStore) =>
  state.setWorkspaceSize;
export const selectWorkspaceSize = (state: WindowStore) =>
  state.workspaceSize;
export const selectWindowZOrder = (state: WindowStore) => state.zOrder;

export function selectWindowLayoutMode(
  size: WorkspaceSize | null,
): WindowLayoutMode {
  return getLayoutMode(size);
}
