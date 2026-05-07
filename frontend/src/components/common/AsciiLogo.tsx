import styles from "./AsciiLogo.module.css";

const desktopLogo = String.raw`
 ____  _____ ____ _____  __ ____  ___ ____  ____  _     _____
|  _ \| ____/ ___| ____|/ /|  _ \|_ _|  _ \|  _ \| |   | ____|
| |_) |  _|| |  _|  _| / / | |_) || || | | | | | | |   |  _|
|  _ <| |__| |_| | |__/ /  |  _ < | || |_| | |_| | |___| |___
|_| \_\_____\____|_____/_/  |_| \_\___|____/|____/|_____|_____|
`;

export function AsciiLogo({ compact = false }: { compact?: boolean }) {
  return (
    <pre className={compact ? styles.compact : styles.logo} aria-label="REGEXRIDDLE">
      {compact ? ">_ REGEXRIDDLE" : desktopLogo}
    </pre>
  );
}
