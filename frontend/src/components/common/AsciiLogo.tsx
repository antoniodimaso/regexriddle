import styles from "./AsciiLogo.module.css";

const desktopLogo = String.raw`
______ _____ _____  _______   ________ _________________ _      _____ 
| ___ \  ___|  __ \|  ___\ \ / /| ___ \_   _|  _  \  _  \ |    |  ___|
| |_/ / |__ | |  \/| |__  \ V / | |_/ / | | | | | | | | | |    | |__  
|    /|  __|| | __ |  __| /   \ |    /  | | | | | | | | | |    |  __| 
| |\ \| |___| |_\ \| |___/ /^\ \| |\ \ _| |_| |/ /| |/ /| |____| |___ 
\_| \_\____/ \____/\____/\/   \/\_| \_|\___/|___/ |___/ \_____/\____/ 
`;

export function AsciiLogo({ compact = false }: { compact?: boolean }) {
  return (
    <pre className={compact ? styles.compact : styles.logo} aria-label="REGEXRIDDLE">
      {compact ? ">_ REGEXRIDDLE" : desktopLogo}
    </pre>
  );
}
