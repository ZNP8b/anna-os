export const appIds = ["about", "works", "contacts", "resume"] as const;

export type AppId = (typeof appIds)[number];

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
