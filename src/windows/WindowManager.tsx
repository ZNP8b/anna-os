import { MotionConfig } from "motion/react";
import type { AppId } from "./types";
import { useWindowStore, selectWindowLayoutMode } from "./windowStore";
import { WindowFrame } from "./WindowFrame";
import styles from "./WindowManager.module.css";

export function WindowManager() {
  const workspaceSize = useWindowStore((state) => state.workspaceSize);
  const instances = useWindowStore((state) => state.instances);
  const activeAppId = useWindowStore((state) => state.activeAppId);
  const zOrder = useWindowStore((state) => state.zOrder);
  const layoutMode = selectWindowLayoutMode(workspaceSize);

  const orderedAppIds = Object.keys(instances)
    .filter((appId) => instances[appId as AppId])
    .sort(
      (left, right) =>
        zOrder.indexOf(left as AppId) - zOrder.indexOf(right as AppId),
    );

  return (
    <div
      className={styles.layer}
      aria-label="Окна приложений"
    >
      <MotionConfig reducedMotion="user">
        {orderedAppIds.map((appId) => {
          const instance = instances[appId as AppId];
          if (!instance) return null;

          return (
            <WindowFrame
              key={instance.instanceId}
              instance={instance}
              active={activeAppId === instance.appId}
              layoutMode={layoutMode}
              workspaceSize={workspaceSize}
              zIndex={zOrder.indexOf(instance.appId) + 1}
            />
          );
        })}
      </MotionConfig>
    </div>
  );
}
