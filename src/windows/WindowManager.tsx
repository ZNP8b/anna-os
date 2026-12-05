import { MotionConfig } from "motion/react";
import type { WindowInstance } from "./types";
import { useWindowStore, selectWindowLayoutMode } from "./windowStore";
import { WindowFrame } from "./WindowFrame";
import styles from "./WindowManager.module.css";

export function WindowManager() {
  const workspaceSize = useWindowStore((state) => state.workspaceSize);
  const instances = useWindowStore((state) => state.instances);
  const activeAppId = useWindowStore((state) => state.activeAppId);
  const zOrder = useWindowStore((state) => state.zOrder);
  const layoutMode = selectWindowLayoutMode(workspaceSize);

  const orderedInstances = Object.values(instances)
    .filter((instance): instance is WindowInstance => instance !== undefined)
    .sort(
      (left, right) =>
        zOrder.indexOf(left.appId) - zOrder.indexOf(right.appId),
    );

  return (
    <div
      className={styles.layer}
      aria-label="Окна приложений"
    >
      <MotionConfig reducedMotion="user">
        {orderedInstances.map((instance) => {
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
