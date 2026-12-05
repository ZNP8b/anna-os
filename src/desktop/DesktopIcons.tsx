import styles from "./DesktopIcons.module.css";

type DesktopIcon = {
  label: string;
  kind: "about" | "works" | "contacts" | "resume";
};

const desktopIcons: DesktopIcon[] = [
  { label: "Обо мне", kind: "about" },
  { label: "Работы", kind: "works" },
  { label: "Контакты", kind: "contacts" },
  { label: "Резюме", kind: "resume" },
];

export function DesktopIcons() {
  return (
    <div className={styles.grid}>
      {desktopIcons.map((icon) => (
        <div className={styles.item} key={icon.kind}>
          <span
            className={`${styles.icon} ${styles[icon.kind]}`}
            aria-hidden="true"
          >
            <DesktopIconGlyph kind={icon.kind} />
          </span>
          <span className={styles.label}>{icon.label}</span>
        </div>
      ))}
    </div>
  );
}

function DesktopIconGlyph({ kind }: { kind: DesktopIcon["kind"] }) {
  if (kind === "about") {
    return (
      <svg viewBox="0 0 56 56" fill="none">
        <circle cx="28" cy="17" r="8" />
        <path d="M11 45v-3c0-9 7-14 17-14s17 5 17 14v3" />
      </svg>
    );
  }

  if (kind === "works") {
    return (
      <svg viewBox="0 0 56 56" fill="none">
        <path d="M8 17h17l6 6h17v20H8z" />
      </svg>
    );
  }

  if (kind === "contacts") {
    return (
      <svg viewBox="0 0 56 56" fill="none">
        <rect x="8" y="15" width="40" height="28" rx="3" />
        <path d="m9 18 19 15 19-15" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 56 56" fill="none">
      <path d="M15 8h19l9 9v31H15z" />
      <path d="M34 9v10h9M21 29h16M21 36h16" />
    </svg>
  );
}
