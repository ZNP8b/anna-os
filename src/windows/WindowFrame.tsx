import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Rnd, type HandleClasses, type HandleStyles } from "react-rnd";
import { Minus, Maximize2, X, Shrink } from "lucide-react";
import { appRegistry } from "./appRegistry";
import { useWindowStore } from "./windowStore";
import type {
  WindowBounds,
  WindowInstance,
  WindowLayoutMode,
  WorkspaceSize,
} from "./types";
import { AppView } from "../applications/AppView";
import styles from "./WindowFrame.module.css";

type Props = {
  instance: WindowInstance;
  active: boolean;
  layoutMode: WindowLayoutMode;
  workspaceSize: WorkspaceSize | null;
  zIndex: number;
};

const resizeHandleClasses: HandleClasses = {
  bottom: styles.resizeHandle,
  bottomLeft: styles.resizeHandle,
  bottomRight: styles.resizeHandle,
  left: styles.resizeHandle,
  right: styles.resizeHandle,
  top: styles.resizeHandle,
  topLeft: styles.resizeHandle,
  topRight: styles.resizeHandle,
};

const resizeHandleStyles: HandleStyles = {
  bottom: {
    bottom: -12,
    cursor: "s-resize",
    height: 24,
    left: 32,
    width: "calc(100% - 64px)",
  },
  bottomLeft: {
    bottom: -16,
    cursor: "sw-resize",
    height: 32,
    left: -16,
    width: 32,
  },
  bottomRight: {
    bottom: -16,
    cursor: "se-resize",
    height: 32,
    right: -16,
    width: 32,
  },
  left: {
    cursor: "w-resize",
    height: "calc(100% - 64px)",
    left: -12,
    top: 32,
    width: 24,
  },
  right: {
    cursor: "e-resize",
    height: "calc(100% - 64px)",
    right: -12,
    top: 32,
    width: 24,
  },
  top: {
    cursor: "n-resize",
    height: 24,
    left: 32,
    top: -12,
    width: "calc(100% - 64px)",
  },
  topLeft: {
    cursor: "nw-resize",
    height: 32,
    left: -16,
    top: -16,
    width: 32,
  },
  topRight: {
    cursor: "ne-resize",
    height: 32,
    right: -16,
    top: -16,
    width: 32,
  },
};

type InteractionBounds = {
  revision: number;
  bounds: WindowBounds;
};

function getPresentationBounds(
  instance: WindowInstance,
  layoutMode: WindowLayoutMode,
  workspaceSize: WorkspaceSize | null,
): WindowBounds {
  if (layoutMode === "mobile") {
    return {
      x: 0,
      y: 0,
      width: workspaceSize?.width ?? instance.normalBounds.width,
      height: workspaceSize?.height ?? instance.normalBounds.height,
    };
  }

  if (instance.isMaximized && workspaceSize) {
    return {
      x: 0,
      y: 0,
      width: workspaceSize.width,
      height: workspaceSize.height,
    };
  }

  return instance.normalBounds;
}

export function WindowFrame({
  instance,
  active,
  layoutMode,
  workspaceSize,
  zIndex,
}: Props) {
  const definition = appRegistry[instance.appId];
  const Icon = definition.Icon;
  const titleRef = useRef<HTMLHeadingElement>(null);
  const interactionRevision = useRef<number | null>(null);
  const [interactionBounds, setInteractionBounds] =
    useState<InteractionBounds | null>(null);
  const isMobile = layoutMode === "mobile";
  const isVisible =
    !instance.isClosing &&
    !instance.isMinimized &&
    (!isMobile || active);
  const presentationBounds = getPresentationBounds(
    instance,
    layoutMode,
    workspaceSize,
  );
  const bounds =
    interactionBounds?.revision === instance.geometryRevision
      ? interactionBounds.bounds
      : presentationBounds;
  const getState = useWindowStore.getState;

  useEffect(() => {
    interactionRevision.current = null;
  }, [instance.geometryRevision]);

  useEffect(() => {
    if (active && isVisible) titleRef.current?.focus();
  }, [active, isVisible, layoutMode]);

  function startPointerInteraction() {
    interactionRevision.current = getState().instances[instance.appId]?.geometryRevision ?? null;
  }

  function updateInteractionBounds(nextBounds: WindowBounds) {
    const current = getState().instances[instance.appId];
    if (
      !current ||
      interactionRevision.current === null ||
      current.geometryRevision !== interactionRevision.current
    ) {
      setInteractionBounds(null);
      return;
    }

    setInteractionBounds({
      revision: interactionRevision.current,
      bounds: nextBounds,
    });
  }

  function finishPointerInteraction(nextBounds: WindowBounds, resize: boolean) {
    const expectedRevision = interactionRevision.current;
    interactionRevision.current = null;
    setInteractionBounds(null);
    if (expectedRevision === null) return;

    const action = resize
      ? getState().resizeFromInteraction
      : getState().moveFromInteraction;
    action(instance.appId, expectedRevision, nextBounds);
  }

  const isDesktopWindow = !isMobile && !instance.isClosing;
  const resizingEnabled =
    isDesktopWindow && isVisible && !instance.isMaximized;

  return (
    <Rnd
      bounds="parent"
      position={{ x: bounds.x, y: bounds.y }}
      size={{ width: bounds.width, height: bounds.height }}
      minWidth={isMobile ? 0 : definition.minimumSize.width}
      minHeight={isMobile ? 0 : definition.minimumSize.height}
      maxWidth={workspaceSize?.width}
      maxHeight={workspaceSize?.height}
      resizeHandleClasses={resizeHandleClasses}
      resizeHandleStyles={resizeHandleStyles}
      disableDragging={!isDesktopWindow}
      enableResizing={resizingEnabled}
      dragHandleClassName={styles.header}
      cancel={`.${styles.controls}, button, a, input, textarea, select, [data-no-drag]`}
      style={{ zIndex }}
      onDragStart={startPointerInteraction}
      onDrag={(_event, data) =>
        updateInteractionBounds({
          ...bounds,
          x: data.x,
          y: data.y,
        })
      }
      onDragStop={(_event, data) =>
        finishPointerInteraction({ ...bounds, x: data.x, y: data.y }, false)
      }
      onResizeStart={startPointerInteraction}
      onResize={(_event, _direction, element, _delta, position) =>
        updateInteractionBounds({
          x: position.x,
          y: position.y,
          width: element.offsetWidth,
          height: element.offsetHeight,
        })
      }
      onResizeStop={(_event, _direction, element, _delta, position) =>
        finishPointerInteraction(
          {
            x: position.x,
            y: position.y,
            width: element.offsetWidth,
            height: element.offsetHeight,
          },
          true,
        )
      }
    >
      <div
        className={styles.visualHost}
        inert={!isVisible}
        aria-hidden={!isVisible}
        aria-labelledby={`window-title-${instance.instanceId}`}
        style={{ pointerEvents: isVisible ? "auto" : "none" }}
        onPointerDown={() => getState().activate(instance.appId)}
      >
        <AnimatePresence
          initial={false}
          onExitComplete={() => {
            if (instance.isClosing) {
              getState().finishClose(
                instance.appId,
                instance.instanceId,
                instance.lifecycleRevision,
              );
            }
          }}
        >
          {!instance.isClosing && (
            <motion.div
              key={instance.instanceId}
              className={`${styles.window} ${active ? styles.active : ""} ${isMobile ? styles.mobile : ""}`}
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{
                opacity: isVisible ? 1 : 0,
                scale: isVisible ? 1 : 0.985,
              }}
              exit={{ opacity: 0, scale: 0.985 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <header className={styles.header} data-window-chrome>
                <div className={styles.titleArea}>
                  <Icon className={styles.appIcon} aria-hidden="true" />
                  <h2
                    className={styles.title}
                    id={`window-title-${instance.instanceId}`}
                    ref={titleRef}
                    tabIndex={-1}
                  >
                    {definition.title}
                  </h2>
                </div>
                <div className={styles.controls}>
                  {isDesktopWindow && (
                    <>
                      <button
                        type="button"
                        aria-label={instance.isMaximized ? "Восстановить окно" : "Развернуть окно"}
                        title={instance.isMaximized ? "Восстановить" : "Развернуть"}
                        aria-pressed={instance.isMaximized}
                        onClick={() => getState().toggleMaximize(instance.appId)}
                      >
                        {instance.isMaximized ? (
                          <Shrink aria-hidden="true" />
                        ) : (
                          <Maximize2 aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        aria-label="Свернуть окно"
                        title="Свернуть"
                        onClick={() => getState().minimize(instance.appId)}
                      >
                        <Minus aria-hidden="true" />
                      </button>
                    </>
                  )}
                  {isMobile && (
                    <button
                      type="button"
                      aria-label="На рабочий стол"
                      title="На рабочий стол"
                      onClick={() => getState().returnToDesktop()}
                    >
                      <Minus aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Закрыть окно"
                    title="Закрыть"
                    onClick={() => getState().close(instance.appId)}
                  >
                    <X aria-hidden="true" />
                  </button>
                </div>
              </header>
              <div
                className={styles.content}
                data-content-layout={definition.contentLayout}
                role="region"
                aria-label={`${definition.title} — содержимое`}
                tabIndex={0}
              >
                <AppView
                  appId={instance.appId}
                  lifecycle={instance.lifecycle}
                  actions={{
                    onOpenWorks: () => getState().open("works"),
                    onOpenResume: () => getState().open("resume"),
                    onOpenContacts: () => getState().open("contacts"),
                  }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Rnd>
  );
}
