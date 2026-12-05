import { useEffect, useState } from "react";
import styles from "./SystemBar.module.css";

const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
  weekday: "short",
  day: "numeric",
  month: "short",
});
const timeFormatter = new Intl.DateTimeFormat("ru-RU", {
  hour: "2-digit",
  minute: "2-digit",
});

export function SystemBar() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => setNow(Date.now()));
    const intervalId = window.setInterval(() => setNow(Date.now()), 30_000);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearInterval(intervalId);
    };
  }, []);

  const currentDate = now === null ? null : new Date(now);

  return (
    <header className={styles.bar} data-shell-chrome>
      <p className={styles.brand}>
        <span className={styles.mark} aria-hidden="true">
          ✿
        </span>
        <span>AnnaOS</span>
      </p>
      <time
        className={styles.date}
        dateTime={currentDate?.toISOString()}
        aria-label={currentDate ? undefined : "Время загружается"}
      >
        {currentDate
          ? `${dateFormatter.format(currentDate)} · ${timeFormatter.format(currentDate)}`
          : "—"}
      </time>
    </header>
  );
}
