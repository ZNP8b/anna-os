import { useEffect, useState, useSyncExternalStore } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Globe,
  LockKeyhole,
  Search,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useAppInstanceLifecycleSource } from "../AppInstanceContext";
import {
  CreamAdvertisingCard,
  type CreamAdvertisingCardVisibility,
} from "../cream-advertising/CreamAdvertisingCard";
import { BROWSER_PAGE_ID, createBrowserStore } from "./browserStore";
import styles from "./BrowserApp.module.css";

const finishedComposition: CreamAdvertisingCardVisibility = {
  headline: true,
  benefits: true,
  accents: true,
  finish: true,
};

export function BrowserApp() {
  const lifecycle = useAppInstanceLifecycleSource();
  const [browser] = useState(() => createBrowserStore(lifecycle));
  const snapshot = useSyncExternalStore(
    browser.subscribe,
    browser.getSnapshot,
    browser.getSnapshot,
  );
  const prefersReducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    browser.setReducedMotionPreference(prefersReducedMotion);
  }, [browser, prefersReducedMotion]);

  useEffect(() => {
    browser.mount();
    browser.navigate(BROWSER_PAGE_ID);
    return browser.dispose;
  }, [browser]);

  return (
    <div className={styles.app}>
      <header className={styles.browserChrome} aria-label="Browser">
        <div className={styles.tabBar}>
          <div className={styles.tab}>
            <Globe aria-hidden="true" />
            <span>Увлажняющий крем для лица</span>
          </div>
          <span className={styles.tabCloseMark} aria-hidden="true">
            ×
          </span>
        </div>
        <div className={styles.addressBar}>
          <span className={styles.navigationMarks} aria-hidden="true">
            <ArrowLeft />
            <ArrowRight />
          </span>
          <div className={styles.address}>
            <LockKeyhole aria-hidden="true" />
            <span>demo.local/product/cream</span>
          </div>
          <span className={styles.chromeMenuMark} aria-hidden="true">
            ···
          </span>
        </div>
        {snapshot.status === "loading" && (
          <div
            className={styles.loadingTrack}
            role="progressbar"
            aria-label="Подготовка демонстрационной страницы"
          >
            <span />
          </div>
        )}
      </header>

      <main
        className={styles.pageViewport}
        aria-label="Демонстрационная страница товара"
      >
        {snapshot.status === "ready" && snapshot.pageId === BROWSER_PAGE_ID && (
          <motion.div
            className={styles.pageContent}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.22,
              ease: "easeOut",
            }}
          >
            <header className={styles.marketHeader}>
              <span className={styles.demoWordmark} aria-label="Demo, макет">
                demo
              </span>
              <div className={styles.decorativeSearch} aria-hidden="true">
                <Search />
                <span>Поиск товаров — макет</span>
              </div>
              <span className={styles.demoBadge}>Демо</span>
            </header>

            <nav className={styles.breadcrumbs} aria-label="Навигационная цепочка">
              <span>Главная</span>
              <span aria-hidden="true">/</span>
              <span>Уход за лицом</span>
              <span aria-hidden="true">/</span>
              <span>Крем</span>
            </nav>

            <h1 className={styles.productTitle}>Увлажняющий крем для лица</h1>

            <div className={styles.productLayout}>
              <section
                className={styles.advertisingCard}
                aria-label="Готовая рекламная композиция"
              >
                <CreamAdvertisingCard
                  visibility={finishedComposition}
                  prefersReducedMotion={prefersReducedMotion}
                />
              </section>

              <aside className={styles.productInfo}>
                <p className={styles.infoEyebrow}>Страница товара</p>
                <h2>Макет карточки</h2>
                <p>
                  Подготовленная рекламная композиция в демонстрационном
                  контексте маркетплейса.
                </p>
                <div className={styles.infoNote}>
                  Здесь нет оформления заказа или сведений о реальном товаре.
                </div>
              </aside>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
