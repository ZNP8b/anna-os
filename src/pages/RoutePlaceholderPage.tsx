import { Link } from "react-router-dom";
import styles from "./RoutePage.module.css";

type RoutePlaceholderPageProps = {
  title: string;
};

export function RoutePlaceholderPage({ title }: RoutePlaceholderPageProps) {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.description}>
          Этот раздел появится на следующем этапе разработки AnnaOS.
        </p>
        <Link className={styles.link} to="/">
          Вернуться на главную
        </Link>
      </section>
    </main>
  );
}
