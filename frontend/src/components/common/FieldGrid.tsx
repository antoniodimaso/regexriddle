import type { ReactNode } from "react";
import styles from "./FieldGrid.module.css";

type FieldGridProps = {
  children: ReactNode;
  className?: string;
};

export function FieldGrid({ children, className = "" }: FieldGridProps) {
  return <div className={`${styles.grid} ${className}`}>{children}</div>;
}
