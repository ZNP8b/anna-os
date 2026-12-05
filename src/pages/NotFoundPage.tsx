import { Link } from "react-router-dom";
import styles from "./RoutePage.module.css";

export function NotFoundPage() {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <h1 className={styles.title}>404</h1>
        <p className={styles.description}>Страница не найдена.</p>
        <Link className={styles.link} to="/">
          На главную
        </Link>
      </section>
    </main>
  );
}
