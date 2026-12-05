import { Link } from "react-router-dom";
import styles from "./RoutePage.module.css";

type Props = {
  isProjectNotFound?: boolean;
};

export function NotFoundPage({ isProjectNotFound = false }: Props) {
  return (
    <section className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>404</h1>
        <p className={styles.description}>Страница не найдена.</p>
        {isProjectNotFound && (
          <Link className={styles.link} to="/works">
            К каталогу работ
          </Link>
        )}
        <Link className={styles.link} to="/">
          В интерактивную AnnaOS
        </Link>
      </div>
    </section>
  );
}
