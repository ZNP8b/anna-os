import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";
import {
  Circle,
  Crop,
  Image,
  Layers3,
  Move,
  PenTool,
  Type,
} from "lucide-react";
import { useAppInstanceLifecycleSource } from "../AppInstanceContext";
import { CreamAdvertisingCard } from "../cream-advertising/CreamAdvertisingCard";
import type { CreamAdvertisingCardVisibility } from "../cream-advertising/CreamAdvertisingCard";
import {
  createPhotoshopPlayback,
  type PhotoshopPlaybackStage,
} from "./photoshopPlayback";
import styles from "./PhotoshopApp.module.css";

const tools = [
  { name: "move", Icon: Move },
  { name: "crop", Icon: Crop },
  { name: "type", Icon: Type },
  { name: "pen", Icon: PenTool },
] as const;

const layers = [
  { label: "Графические акценты", Icon: Circle, stage: "accents" },
  { label: "Преимущества", Icon: Type, stage: "benefits" },
  { label: "Подзаголовок", Icon: Type, stage: "headline" },
  { label: "Заголовок", Icon: Type, stage: "headline" },
  { label: "Исходное фото", Icon: Image, stage: "base" },
] as const;

const stageOrder: Record<PhotoshopPlaybackStage, number> = {
  base: 0,
  headline: 1,
  benefits: 2,
  accents: 3,
  complete: 4,
};

export function PhotoshopApp() {
  const lifecycle = useAppInstanceLifecycleSource();
  const [playback] = useState(() => createPhotoshopPlayback(lifecycle));
  const appRoot = useRef<HTMLDivElement>(null);
  const initialActivationUsed = useRef(false);
  const snapshot = useSyncExternalStore(
    playback.subscribe,
    playback.getSnapshot,
    playback.getSnapshot,
  );
  const prefersReducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    playback.mount();
    return playback.dispose;
  }, [playback]);

  useEffect(() => {
    playback.setReducedMotionPreference(prefersReducedMotion);
  }, [playback, prefersReducedMotion]);

  useEffect(() => {
    const root = appRoot.current;
    if (!root) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    const activateInitialPlayback = () => {
      if (initialActivationUsed.current) return;

      initialActivationUsed.current = true;
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      playback.start();
    };

    root.addEventListener("click", activateInitialPlayback);
    timer = setTimeout(activateInitialPlayback, 15_000);

    return () => {
      root.removeEventListener("click", activateInitialPlayback);
      if (timer !== null) clearTimeout(timer);
    };
  }, [playback]);

  const visibility: CreamAdvertisingCardVisibility = {
    headline: stageOrder[snapshot.stage] >= stageOrder.headline,
    benefits: stageOrder[snapshot.stage] >= stageOrder.benefits,
    accents: stageOrder[snapshot.stage] >= stageOrder.accents,
    finish: snapshot.stage === "complete",
  };
  const actionLabel =
    snapshot.status === "complete"
      ? "Повторить"
      : snapshot.status === "playing"
        ? "Создаю дизайн…"
        : "Создать дизайн";
  const documentStatus =
    snapshot.status === "complete"
      ? "Готовый макет"
      : snapshot.status === "playing"
        ? "Создание дизайна…"
        : "Исходное изображение";
  const visibleLayers = layers.filter(
    (layer) => stageOrder[snapshot.stage] >= stageOrder[layer.stage],
  );

  return (
    <div className={styles.app} ref={appRoot}>
      <header className={styles.documentBar}>
        <div className={styles.document}>
          <span className={styles.appMark} aria-hidden="true">
            Ps
          </span>
          <div className={styles.documentName}>
            <h1>Крем · рекламная карточка</h1>
            <span>Демонстрационная композиция</span>
          </div>
        </div>
        <div className={styles.documentMeta}>
          <span className={styles.canvasSize}>1200 × 1600 px</span>
          <span className={styles.status} aria-live="polite">
            {documentStatus}
          </span>
          <button
            className={styles.playbackButton}
            type="button"
            disabled={snapshot.status === "playing"}
            onClick={playback.start}
          >
            {actionLabel}
          </button>
        </div>
      </header>

      <div className={styles.editor}>
        <div className={styles.toolbar} aria-hidden="true">
          {tools.map(({ name, Icon }) => (
            <span
              className={styles.toolIcon}
              key={name}
            >
              <Icon />
            </span>
          ))}
        </div>

        <main className={styles.workspace} aria-label="Рабочая область">
          <CreamAdvertisingCard
            visibility={visibility}
            prefersReducedMotion={prefersReducedMotion}
          />
        </main>

        <aside className={styles.layers} aria-label="Слои, только просмотр">
          <div className={styles.layersHeading}>
            <div>
              <Layers3 aria-hidden="true" />
              <h2>Слои</h2>
            </div>
            <span>{visibleLayers.length}</span>
          </div>
          <ul className={styles.layerList}>
            {visibleLayers.map(({ label, Icon }, index) => (
              <li className={styles.layer} key={label}>
                <span className={styles.layerSwatch} aria-hidden="true">
                  <span />
                </span>
                <Icon className={styles.layerIcon} aria-hidden="true" />
                <span className={styles.layerName}>{label}</span>
                {index === visibleLayers.length - 1 && (
                  <span className={styles.backgroundMark}>BG</span>
                )}
              </li>
            ))}
          </ul>
          <p className={styles.layersNote}>Только просмотр</p>
        </aside>
      </div>
    </div>
  );
}
