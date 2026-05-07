import type { ReactNode } from "react";
import styles from "./TerminalPanel.module.css";

type Props = {
  title?: string;
  command?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
};

export function TerminalPanel({ title, command, children, footer, className = "" }: Props) {
  return (
    <section className={`${styles.panel} ${className}`}>
      {title || command ? (
        <header className={styles.header}>
          <span>{command ? `>_ ${command}` : `[ ${title} ]`}</span>
        </header>
      ) : null}
      <div className={styles.body}>{children}</div>
      {footer ? <footer className={styles.footer}>{footer}</footer> : null}
    </section>
  );
}
