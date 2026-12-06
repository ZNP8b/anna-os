import type { AppId } from "./appRegistry";
import type { AppInstanceLifecycle } from "./appInstanceLifecycle";

export type { AppId };

export type WindowBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type WorkspaceSize = {
  width: number;
  height: number;
};

export type WindowInstance = {
  appId: AppId;
  instanceId: number;
  lifecycle: AppInstanceLifecycle;
  normalBounds: WindowBounds;
  isMinimized: boolean;
  isMaximized: boolean;
  isClosing: boolean;
  lifecycleRevision: number;
  geometryRevision: number;
};

export type WindowLayoutMode = "desktop" | "mobile";
