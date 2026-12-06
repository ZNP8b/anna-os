import { useEffect } from "react";
import useMeasure from "react-use-measure";
import { DesktopDock } from "./DesktopDock";
import { DesktopIcons } from "./DesktopIcons";
import { SystemBar } from "./SystemBar";
import { WindowManager } from "../windows/WindowManager";
import {
  selectWindowLayoutMode,
  useWindowStore,
} from "../windows/windowStore";
import mascotUrl from "./assets/mascot.svg";
import styles from "./Desktop.module.css";

export function Desktop({ introActive = false }: { introActive?: boolean }) {
  const [workspaceRef, workspaceBounds] = useMeasure();
  const workspaceSize = useWindowStore((state) => state.workspaceSize);
  const setWorkspaceSize = useWindowStore((state) => state.setWorkspaceSize);
  const initializeStartupApps = useWindowStore(
    (state) => state.initializeStartupApps,
  );
  const layoutMode = selectWindowLayoutMode(workspaceSize);

  useEffect(() => {
    initializeStartupApps();
  }, [initializeStartupApps]);

  useEffect(() => {
    if (workspaceBounds.width <= 0 || workspaceBounds.height <= 0) return;
    setWorkspaceSize({
      width: workspaceBounds.width,
      height: workspaceBounds.height,
    });
  }, [
    setWorkspaceSize,
    workspaceBounds.height,
    workspaceBounds.width,
  ]);

  return (
    <main
      className={styles.frame}
      aria-label="Рабочий стол AnnaOS"
      aria-hidden={introActive}
      data-boot-part="desktop-shell"
      inert={introActive}
      tabIndex={-1}
    >
      <SystemBar />
      <section
        className={styles.workspace}
        ref={workspaceRef}
        aria-label="Рабочая область"
      >
        <DesktopIcons />
        <img
          className={styles.mascot}
          src={mascotUrl}
          alt=""
          data-boot-part="mascot"
        />
        <WindowManager />
      </section>
      <DesktopDock
        interactive={!introActive}
        magnificationEnabled={layoutMode === "desktop"}
      />
    </main>
  );
}
