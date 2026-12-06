import { AnimatePresence, motion } from "motion/react";
import { publicAssetUrl } from "../../shared/publicAssetUrl";
import { CREAM_ADVERTISING_TIMING } from "./creamAdvertisingConfig";
import styles from "./CreamAdvertisingCard.module.css";

export type CreamAdvertisingCardVisibility = {
  headline: boolean;
  benefits: boolean;
  accents: boolean;
  finish: boolean;
};

type Props = {
  visibility: CreamAdvertisingCardVisibility;
  prefersReducedMotion: boolean;
};

const creamImage = publicAssetUrl(
  "/assets/portfolio/ai-studio/cream-product-refinement-02.webp",
);

export function CreamAdvertisingCard({
  visibility,
  prefersReducedMotion,
}: Props) {
  const revealTransition = {
    duration: prefersReducedMotion
      ? 0
      : CREAM_ADVERTISING_TIMING.revealDurationSeconds,
    ease: "easeOut" as const,
  };

  return (
    <div className={styles.presentation}>
      <article className={styles.card} aria-label="Рекламная карточка крема">
        <img
          className={styles.photo}
          src={creamImage}
          alt="Баночка крема с цветущими ветвями на тёплом светлом фоне"
        />
        <AnimatePresence initial={false}>
          {visibility.headline && (
            <motion.div
              className={styles.wash}
              key="wash"
              aria-hidden="true"
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: prefersReducedMotion
                  ? 0
                  : CREAM_ADVERTISING_TIMING.washDurationSeconds,
                ease: "easeOut",
              }}
            />
          )}
        </AnimatePresence>
        <div className={styles.copy}>
          <AnimatePresence initial={false}>
            {visibility.headline && (
              <motion.div
                key="headline"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{
                  opacity: 0,
                  transition: {
                    duration: prefersReducedMotion
                      ? 0
                      : CREAM_ADVERTISING_TIMING.exitDurationSeconds,
                  },
                }}
                transition={revealTransition}
              >
                <p className={styles.eyebrow}>
                  <span className={styles.eyebrowRule} aria-hidden="true" />
                  Ежедневный уход
                </p>
                <h2>
                  Увлажняющий
                  <br />
                  <span>крем</span>
                </h2>
                <p className={styles.subtitle}>Для лица</p>
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence initial={false}>
            {visibility.benefits && (
              <motion.div
                key="benefits"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{
                  opacity: 0,
                  transition: {
                    duration: prefersReducedMotion
                      ? 0
                      : CREAM_ADVERTISING_TIMING.exitDurationSeconds,
                  },
                }}
                transition={revealTransition}
              >
                <span className={styles.divider} aria-hidden="true" />
                <motion.ul
                  className={styles.benefits}
                  aria-label="Демонстрационные подписи"
                >
                  {[
                    "Ежедневный ритуал",
                    "Мягкая забота",
                    "Комфортный уход",
                  ].map((benefit, index) => (
                    <motion.li
                      key={benefit}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 4 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: prefersReducedMotion
                          ? 0
                          : CREAM_ADVERTISING_TIMING.benefitLineDurationSeconds,
                        delay: prefersReducedMotion
                          ? 0
                          : index *
                            CREAM_ADVERTISING_TIMING.benefitLineStaggerSeconds,
                        ease: "easeOut",
                      }}
                    >
                      {benefit}
                    </motion.li>
                  ))}
                </motion.ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <AnimatePresence initial={false}>
          {visibility.accents && (
            <motion.div
              className={styles.artMark}
              aria-hidden="true"
              key="accents"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{
                opacity: 0,
                transition: {
                  duration: prefersReducedMotion
                    ? 0
                    : CREAM_ADVERTISING_TIMING.exitDurationSeconds,
                },
              }}
              transition={revealTransition}
            >
              <span />
              <span />
              <span />
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence initial={false}>
          {visibility.finish && (
            <motion.p
              className={styles.demoLabel}
              key="finish"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                transition: {
                  duration: prefersReducedMotion
                    ? 0
                  : CREAM_ADVERTISING_TIMING.exitDurationSeconds,
                },
              }}
              transition={revealTransition}
            >
              Демонстрационная композиция
            </motion.p>
          )}
        </AnimatePresence>
      </article>
    </div>
  );
}
