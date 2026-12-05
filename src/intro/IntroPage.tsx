import styles from "./IntroPage.module.css";

export function IntroPage() {
  return (
    <main className={styles.page} aria-labelledby="annaos-title">
      <section className={styles.card}>
        <span className={styles.mark} aria-hidden="true">
          ✿
        </span>
        <p className={styles.eyebrow}>Интерактивное портфолио</p>
        <h1 className={styles.title} id="annaos-title">
          AnnaOS
        </h1>
        <p className={styles.description}>
          Пространство графического дизайна. Портфолио готовится к открытию.
        </p>
      </section>
    </main>
  );
}
