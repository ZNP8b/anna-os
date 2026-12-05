import styles from "./DesktopDock.module.css";

type DockApp = {
  name: string;
  mark: string;
  tone:
    | "photoshop"
    | "illustrator"
    | "indesign"
    | "figma"
    | "aiStudio"
    | "pdf";
};

const dockApps: DockApp[] = [
  { name: "Photoshop", mark: "Ps", tone: "photoshop" },
  { name: "Illustrator", mark: "Ai", tone: "illustrator" },
  { name: "InDesign", mark: "Id", tone: "indesign" },
  { name: "Figma", mark: "Fg", tone: "figma" },
  { name: "AI Studio", mark: "AI", tone: "aiStudio" },
  { name: "PDF Reader", mark: "PDF", tone: "pdf" },
];

export function DesktopDock({ hidden = false }: { hidden?: boolean }) {
  return (
    <div
      className={`${styles.dock} ${hidden ? styles.hidden : ""}`}
      data-shell-chrome
      data-boot-part="dock"
      aria-hidden="true"
    >
      {dockApps.map((app) => (
        <span
          className={`${styles.app} ${styles[app.tone]}`}
          key={app.name}
          title={app.name}
          aria-hidden="true"
        >
          {app.mark}
        </span>
      ))}
    </div>
  );
}
