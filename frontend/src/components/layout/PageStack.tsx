import type { ReactNode } from "react";
import styles from "./PageStack.module.css";

type PageStackProps = {
  children: ReactNode;
  gap?: "default" | "large";
  className?: string;
};

export function PageStack({ children, gap = "default", className = "" }: PageStackProps) {
  return <div className={`${styles.stack} ${styles[gap]} ${className}`}>{children}</div>;
}
