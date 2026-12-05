import { DesktopDock } from "./DesktopDock";
import { DesktopIcons } from "./DesktopIcons";
import { SystemBar } from "./SystemBar";
import mascotUrl from "./assets/mascot.svg";
import styles from "./Desktop.module.css";

export function Desktop() {
  return (
    <main className={styles.frame} aria-label="Рабочий стол AnnaOS">
      <SystemBar />
      <section className={styles.workspace} aria-label="Рабочая область">
        <DesktopIcons />
        <img className={styles.mascot} src={mascotUrl} alt="" />
        <DesktopDock />
      </section>
    </main>
  );
}
