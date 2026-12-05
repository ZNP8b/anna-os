import type { AppId } from "./appRegistry";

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
  normalBounds: WindowBounds;
  isMinimized: boolean;
  isMaximized: boolean;
  isClosing: boolean;
  lifecycleRevision: number;
  geometryRevision: number;
};

export type WindowLayoutMode = "desktop" | "mobile";
