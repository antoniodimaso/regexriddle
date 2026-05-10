import type { ReactNode } from "react";
import styles from "./ActionRow.module.css";

type ActionRowProps = {
  children: ReactNode;
  align?: "start" | "center" | "end" | "between";
  className?: string;
};

export function ActionRow({ children, align = "end", className = "" }: ActionRowProps) {
  return <div className={`${styles.actions} ${styles[align]} ${className}`}>{children}</div>;
}
