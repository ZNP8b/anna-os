import { useLayoutEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  stagger,
  useAnimate,
  type AnimationOptions,
  type DOMKeyframesDefinition,
} from "motion/react";
import { Desktop } from "../desktop/Desktop";
import styles from "./IntroPage.module.css";

const WELCOME_READ_DELAY_SECONDS = 1.1;

export function IntroPage() {
  const [scope, animate] = useAnimate();
  const [isFinished, setIsFinished] = useState(false);
  const [isLoadingStageHidden, setIsLoadingStageHidden] = useState(false);

  useLayoutEffect(() => {
    let cancelled = false;
    const activeAnimations: ReturnType<typeof animate>[] = [];

    const play = async (
      target: string,
      keyframes: DOMKeyframesDefinition,
      duration: number,
      delay?: AnimationOptions["delay"],
    ) => {
      if (cancelled) return;

      const animation = animate(target, keyframes, { duration, delay });
      activeAnimations.push(animation);
      await animation;
    };

    const runSequence = async () => {
      await Promise.all([
        play("[data-intro-logo]", { opacity: 0, y: 4, scale: 0.98 }, 0),
        play("[data-intro-fill]", { scaleX: 0 }, 0),
        play("[data-intro-welcome]", { opacity: 0, y: 6 }, 0),
        play(
          "[data-intro-navigation]",
          { opacity: 0, visibility: "hidden" },
          0,
        ),
        play("[data-boot-part='desktop-shell']", { opacity: 0 }, 0),
        play(
          "[data-boot-part='shortcut'], [data-boot-part='mascot'], [data-boot-part='dock']",
          { opacity: 0, y: 8 },
          0,
        ),
      ]);

      await play(
        "[data-intro-logo]",
        { opacity: 1, y: 0, scale: 1 },
        0.4,
      );
      await play("[data-intro-fill]", { scaleX: 1 }, 0.65);
      await Promise.all([
        play("[data-intro-loading]", { opacity: 0, y: -4 }, 0.45),
        play("[data-intro-fill]", { opacity: 0 }, 0.45),
        play("[data-intro-welcome]", { opacity: 1, y: 0 }, 0.45),
      ]);
      if (!cancelled) setIsLoadingStageHidden(true);
      await Promise.all([
        play(
          "[data-boot-part='desktop-shell']",
          { opacity: 1 },
          0.55,
          WELCOME_READ_DELAY_SECONDS,
        ),
        play(
          "[data-intro-backdrop]",
          { opacity: 0 },
          0.55,
          WELCOME_READ_DELAY_SECONDS,
        ),
        play(
          "[data-intro-welcome]",
          { opacity: 0, y: -4 },
          0.55,
          WELCOME_READ_DELAY_SECONDS,
        ),
      ]);

      await play("[data-boot-part='mascot']", { opacity: 1, y: 0 }, 0.4);
      await play(
        "[data-boot-part='shortcut']",
        { opacity: 1, y: 0 },
        0.4,
        stagger(0.05),
      );

      await Promise.all([
        play("[data-boot-part='dock']", { opacity: 1, y: 0 }, 0.4),
        play("[data-intro-overlay]", { opacity: 0 }, 0.22),
      ]);
      if (!cancelled) setIsFinished(true);
    };

    void runSequence();

    return () => {
      cancelled = true;
      activeAnimations.forEach((animation) => animation.stop());
    };
  }, [animate]);

  return (
    <div className={styles.root} ref={scope}>
      <Desktop />
      <section
        className={`${styles.overlay} ${isFinished ? styles.finished : ""}`}
        data-intro-overlay
        aria-label="Вступление AnnaOS"
        aria-hidden={isFinished}
        inert={isFinished}
      >
        <div
          className={styles.backdrop}
          data-intro-backdrop
          aria-hidden="true"
        />
        <div className={styles.content}>
          <div
            className={`${styles.loading} ${isLoadingStageHidden ? styles.loadingHidden : ""}`}
            data-intro-loading
          >
            <div className={styles.logo} data-intro-logo>
              <span className={styles.mark} aria-hidden="true">
                ✿
              </span>
              <span>AnnaOS</span>
            </div>
            <div
              className={styles.loadingTrack}
              role="img"
              aria-label="Анимация вступления"
            >
              <span className={styles.loadingFill} data-intro-fill />
            </div>
          </div>
          <div className={styles.welcome} data-intro-welcome>
            <h1>Добро пожаловать!</h1>
            <p>Тёплое пространство для работ, идей и творческих историй.</p>
            <nav
              className={styles.navigation}
              data-intro-navigation
              aria-label="Разделы портфолио"
            >
              <Link to="/about">Обо мне</Link>
              <Link to="/resume">Резюме</Link>
              <Link to="/works">Работы</Link>
              <Link to="/contacts">Контакты</Link>
            </nav>
          </div>
        </div>
      </section>
    </div>
  );
}
