import type { ReactNode } from "react";
import styles from "./Alert.module.css";

export function Alert({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "success" | "danger" }) {
  return <div className={`${styles.alert} ${styles[tone]}`}>{children}</div>;
}
