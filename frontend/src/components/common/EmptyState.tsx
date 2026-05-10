import type { ReactNode } from "react";
import styles from "./EmptyState.module.css";

type EmptyStateProps = {
  children: ReactNode;
  className?: string;
};

export function EmptyState({ children, className = "" }: EmptyStateProps) {
  return <p className={`${styles.empty} ${className}`}>{children}</p>;
}
