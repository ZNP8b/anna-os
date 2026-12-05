import { NavLink, Outlet } from "react-router-dom";
import styles from "./StandaloneLayout.module.css";

const sections = [
  { to: "/about", label: "Обо мне" },
  { to: "/works", label: "Работы" },
  { to: "/resume", label: "Резюме" },
  { to: "/contacts", label: "Контакты" },
];

export function StandaloneLayout() {
  return (
    <div className={styles.layout}>
      <header className={styles.header} data-print-hide>
        <NavLink className={styles.brand} to="/" aria-label="AnnaOS — главная">
          <span aria-hidden="true">✿</span> AnnaOS
        </NavLink>
        <nav className={styles.navigation} aria-label="Разделы портфолио">
          {sections.map((section) => (
            <NavLink
              className={({ isActive }) =>
                isActive
                  ? `${styles.navigationLink} ${styles.active}`
                  : styles.navigationLink
              }
              key={section.to}
              to={section.to}
              end={section.to === "/works"}
            >
              {section.label}
            </NavLink>
          ))}
        </nav>
        <NavLink className={styles.returnLink} to="/">
          Вернуться в AnnaOS
        </NavLink>
      </header>
      <main className={styles.content}>
        <Outlet />
      </main>
      <footer className={styles.footer} data-print-hide>
        <NavLink to="/">Открыть интерактивную AnnaOS →</NavLink>
      </footer>
    </div>
  );
}
