import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import {
  motion,
  useAnimationControls,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { Globe, type LucideIcon } from "lucide-react";
import type { MotionValue } from "motion/react";
import { appRegistry } from "../windows/appRegistry";
import type { AppId } from "../windows/types";
import {
  selectWindowInstance,
  useWindowStore,
} from "../windows/windowStore";
import styles from "./DesktopDock.module.css";

type DockApp = {
  appId?: AppId;
  name: string;
  mark: string;
  Icon?: LucideIcon;
  tone:
    | "photoshop"
    | "illustrator"
    | "indesign"
    | "figma"
    | "aiStudio"
    | "pdf"
    | "browser";
};

type DockSlotMetrics = {
  centerX: number;
  bottom: number;
  width: number;
  height: number;
};

type DockMetrics = {
  left: number;
  top: number;
  slots: DockSlotMetrics[];
  viewportWidth: number;
};

const MAGNIFICATION = {
  peakScale: 1.5,
  influenceRadius: 135,
  spring: {
    mass: 0.2,
    stiffness: 220,
    damping: 24,
  },
};

const dockApps: DockApp[] = [
  { appId: "photoshop", name: "Photoshop", mark: "Ps", tone: "photoshop" },
  { name: "Illustrator", mark: "Ai", tone: "illustrator" },
  { name: "InDesign", mark: "Id", tone: "indesign" },
  { name: "Figma", mark: "Fg", tone: "figma" },
  { appId: "aiStudio", name: "AI Studio", mark: "AI", tone: "aiStudio" },
  { name: "PDF Reader", mark: "PDF", tone: "pdf" },
  {
    appId: "browser",
    name: "Browser",
    mark: "",
    Icon: Globe,
    tone: "browser",
  },
];

function getTargetScale(
  pointerX: number,
  pointerY: number,
  isActive: number,
  metrics: DockMetrics | null,
  itemIndex: number,
) {
  if (!isActive || !metrics) return 1;

  const requestedSizes = metrics.slots.map(
    ({ centerX, bottom, width, height }) => {
      const centerY = bottom - height / 2;
      const distance = Math.hypot(pointerX - centerX, pointerY - centerY);
      const normalizedDistance = Math.min(
        distance / MAGNIFICATION.influenceRadius,
        1,
      );
      const weight = (1 - normalizedDistance ** 2) ** 2;
      const verticalScale = Math.max(
        1,
        Math.min(MAGNIFICATION.peakScale, (metrics.top + bottom) / height),
      );

      return width * (1 + (verticalScale - 1) * weight);
    },
  );

  const deltas = requestedSizes.map(
    (size, index) => size - metrics.slots[index].width,
  );
  const totalDelta = deltas.reduce((total, delta) => total + delta, 0);
  let minimumLeft = Number.POSITIVE_INFINITY;
  let maximumRight = Number.NEGATIVE_INFINITY;
  let baselineMinimumLeft = Number.POSITIVE_INFINITY;
  let baselineMaximumRight = Number.NEGATIVE_INFINITY;

  metrics.slots.forEach((slot, index) => {
    const previousDelta = deltas
      .slice(0, index)
      .reduce((total, delta) => total + delta, 0);
    const offset = previousDelta + deltas[index] / 2 - totalDelta / 2;
    const baselineLeft = metrics.left + slot.centerX - slot.width / 2;
    const baselineRight = metrics.left + slot.centerX + slot.width / 2;

    baselineMinimumLeft = Math.min(baselineMinimumLeft, baselineLeft);
    baselineMaximumRight = Math.max(baselineMaximumRight, baselineRight);
    minimumLeft = Math.min(
      minimumLeft,
      metrics.left + slot.centerX + offset - requestedSizes[index] / 2,
    );
    maximumRight = Math.max(
      maximumRight,
      metrics.left + slot.centerX + offset + requestedSizes[index] / 2,
    );
  });

  const leftExpansion = baselineMinimumLeft - minimumLeft;
  const rightExpansion = maximumRight - baselineMaximumRight;
  const leftRoom = Math.max(0, baselineMinimumLeft);
  const rightRoom = Math.max(0, metrics.viewportWidth - baselineMaximumRight);
  const horizontalLimit = Math.min(
    1,
    leftExpansion > 0 ? leftRoom / leftExpansion : 1,
    rightExpansion > 0 ? rightRoom / rightExpansion : 1,
  );

  const slot = metrics.slots[itemIndex];
  const boundedDelta = deltas[itemIndex] * Math.max(0, horizontalLimit);
  return (slot.width + boundedDelta) / slot.width;
}

export function DesktopDock({
  interactive = true,
  magnificationEnabled = true,
}: {
  interactive?: boolean;
  magnificationEnabled?: boolean;
}) {
  const dockRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const metricsRef = useRef<DockMetrics | null>(null);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const pointerActive = useMotionValue(0);
  const pointerClientPosition = useRef<{ x: number; y: number } | null>(null);

  const measureDock = useCallback(() => {
    const dock = dockRef.current;
    if (!dock) return;

    const dockRect = dock.getBoundingClientRect();
    const slots = slotRefs.current.map((slot) => {
      if (!slot) return null;

      const { x, y, width, height } = slot.getBoundingClientRect();
      return {
        centerX: x - dockRect.left + width / 2,
        bottom: y - dockRect.top + height,
        width,
        height,
      };
    });

    const measuredSlots = slots.filter(
      (slot): slot is DockSlotMetrics => slot !== null,
    );
    if (measuredSlots.length !== dockApps.length) return;

    metricsRef.current = {
      left: dockRect.left,
      top: dockRect.top,
      slots: measuredSlots,
      viewportWidth: document.documentElement.clientWidth,
    };

    if (pointerActive.get()) {
      const pointer = pointerClientPosition.current;
      if (pointer) {
        pointerX.set(pointer.x - dockRect.left);
        pointerY.set(pointer.y - dockRect.top);
      }
    }
  }, [pointerActive, pointerX, pointerY]);

  const updatePointer = (event: PointerEvent<HTMLDivElement>) => {
    if (
      !interactive ||
      !magnificationEnabled ||
      (event.pointerType !== "mouse" &&
        !(event.pointerType === "pen" && event.buttons === 0))
    ) {
      return;
    }

    const metrics = metricsRef.current;
    if (!metrics) return;

    pointerClientPosition.current = {
      x: event.clientX,
      y: event.clientY,
    };
    pointerX.set(event.clientX - metrics.left);
    pointerY.set(event.clientY - metrics.top);
    pointerActive.set(1);
  };

  const resetPointer = () => {
    pointerActive.set(0);
  };

  const handlePointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    measureDock();
    updatePointer(event);
  };

  const sizeTarget0 = useTransform<number, number>(
    [pointerX, pointerY, pointerActive],
    ([x, y, active]) =>
      getTargetScale(x, y, active, metricsRef.current, 0),
  );
  const sizeTarget1 = useTransform<number, number>(
    [pointerX, pointerY, pointerActive],
    ([x, y, active]) =>
      getTargetScale(x, y, active, metricsRef.current, 1),
  );
  const sizeTarget2 = useTransform<number, number>(
    [pointerX, pointerY, pointerActive],
    ([x, y, active]) =>
      getTargetScale(x, y, active, metricsRef.current, 2),
  );
  const sizeTarget3 = useTransform<number, number>(
    [pointerX, pointerY, pointerActive],
    ([x, y, active]) =>
      getTargetScale(x, y, active, metricsRef.current, 3),
  );
  const sizeTarget4 = useTransform<number, number>(
    [pointerX, pointerY, pointerActive],
    ([x, y, active]) =>
      getTargetScale(x, y, active, metricsRef.current, 4),
  );
  const sizeTarget5 = useTransform<number, number>(
    [pointerX, pointerY, pointerActive],
    ([x, y, active]) =>
      getTargetScale(x, y, active, metricsRef.current, 5),
  );
  const sizeTarget6 = useTransform<number, number>(
    [pointerX, pointerY, pointerActive],
    ([x, y, active]) =>
      getTargetScale(x, y, active, metricsRef.current, 6),
  );

  const scale0 = useSpring(sizeTarget0, MAGNIFICATION.spring);
  const scale1 = useSpring(sizeTarget1, MAGNIFICATION.spring);
  const scale2 = useSpring(sizeTarget2, MAGNIFICATION.spring);
  const scale3 = useSpring(sizeTarget3, MAGNIFICATION.spring);
  const scale4 = useSpring(sizeTarget4, MAGNIFICATION.spring);
  const scale5 = useSpring(sizeTarget5, MAGNIFICATION.spring);
  const scale6 = useSpring(sizeTarget6, MAGNIFICATION.spring);
  const scales = [scale0, scale1, scale2, scale3, scale4, scale5, scale6];

  const offset0 = useTransform<number, number>(scales, (values) =>
    getItemOffset(values, 0, metricsRef.current),
  );
  const offset1 = useTransform<number, number>(scales, (values) =>
    getItemOffset(values, 1, metricsRef.current),
  );
  const offset2 = useTransform<number, number>(scales, (values) =>
    getItemOffset(values, 2, metricsRef.current),
  );
  const offset3 = useTransform<number, number>(scales, (values) =>
    getItemOffset(values, 3, metricsRef.current),
  );
  const offset4 = useTransform<number, number>(scales, (values) =>
    getItemOffset(values, 4, metricsRef.current),
  );
  const offset5 = useTransform<number, number>(scales, (values) =>
    getItemOffset(values, 5, metricsRef.current),
  );
  const offset6 = useTransform<number, number>(scales, (values) =>
    getItemOffset(values, 6, metricsRef.current),
  );
  const offsets = [
    offset0,
    offset1,
    offset2,
    offset3,
    offset4,
    offset5,
    offset6,
  ];

  useEffect(() => {
    if (!interactive || !magnificationEnabled) {
      pointerActive.set(0);
    }
  }, [interactive, magnificationEnabled, pointerActive]);

  useEffect(() => {
    measureDock();
    window.addEventListener("resize", measureDock);

    return () => {
      window.removeEventListener("resize", measureDock);
    };
  }, [measureDock]);

  return (
    <div
      ref={dockRef}
      className={styles.dock}
      data-shell-chrome
      data-boot-part="dock"
      aria-hidden={!interactive}
      inert={!interactive}
      onPointerEnter={handlePointerEnter}
      onPointerMove={updatePointer}
      onPointerLeave={resetPointer}
      onPointerCancel={resetPointer}
      onLostPointerCapture={resetPointer}
    >
      {dockApps.map((app, index) => {
        const name = app.appId
          ? appRegistry[app.appId].title
          : app.name;

        return (
          <span
            className={styles.slot}
            key={app.appId ?? app.name}
            ref={(element) => {
              slotRefs.current[index] = element;
            }}
          >
            {app.appId ? (
              <RegisteredDockItem
                appId={app.appId}
                name={name}
                mark={app.mark}
                Icon={app.Icon}
                tone={app.tone}
                offset={offsets[index]}
                scale={scales[index]}
              />
            ) : (
              <motion.span
                className={`${styles.app} ${styles[app.tone]}`}
                style={{ x: offsets[index], scale: scales[index] }}
                aria-hidden="true"
              >
                {app.mark}
                <span className={styles.tooltip} role="tooltip">
                  {name}
                </span>
              </motion.span>
            )}
          </span>
        );
      })}
    </div>
  );
}

function RegisteredDockItem({
  appId,
  name,
  mark,
  Icon,
  tone,
  offset,
  scale,
}: {
  appId: AppId;
  name: string;
  mark: string;
  Icon?: LucideIcon;
  tone: DockApp["tone"];
  offset: MotionValue<number>;
  scale: MotionValue<number>;
}) {
  const instance = useWindowStore(selectWindowInstance(appId));
  const isActive = useWindowStore((state) => state.activeAppId === appId);
  const bounceControls = useAnimationControls();
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [isLaunching, setIsLaunching] = useState(false);
  const launchLock = useRef(false);
  const windowState = !instance
    ? "closed"
    : instance.isMinimized
      ? "minimized"
      : isActive
        ? "active"
        : "open";

  const handleClick = async () => {
    if (launchLock.current) return;

    const windowStore = useWindowStore.getState();
    const isClosed = !windowStore.instances[appId];

    if (isClosed && !prefersReducedMotion) {
      launchLock.current = true;
      setIsLaunching(true);
      try {
        await bounceControls.start({
          y: [0, -14, 0, -14, 0],
          transition: { duration: 1.4, ease: "easeInOut" },
        });
      } finally {
        launchLock.current = false;
        setIsLaunching(false);
      }
    }

    windowStore.open(appId);
  };

  return (
    <motion.button
      className={`${styles.app} ${styles[tone]}`}
      type="button"
      data-window-state={windowState}
      aria-label={name}
      aria-busy={isLaunching}
      disabled={isLaunching}
      style={{ x: offset, scale }}
      animate={bounceControls}
      whileTap={{ filter: "brightness(0.82)" }}
      onClick={handleClick}
    >
      {Icon ? <Icon aria-hidden="true" /> : mark}
      <span className={styles.tooltip} role="tooltip">
        {name}
      </span>
    </motion.button>
  );
}

function getItemOffset(
  scales: number[],
  itemIndex: number,
  metrics: DockMetrics | null,
) {
  if (!metrics) return 0;

  const deltas = scales.map(
    (scale, index) => metrics.slots[index].width * (scale - 1),
  );
  const previousDelta = deltas
    .slice(0, itemIndex)
    .reduce((total, delta) => total + delta, 0);
  const totalDelta = deltas.reduce((total, delta) => total + delta, 0);

  return previousDelta + deltas[itemIndex] / 2 - totalDelta / 2;
}
