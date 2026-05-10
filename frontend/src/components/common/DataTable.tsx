import type { ReactNode } from "react";
import styles from "./DataTable.module.css";

type DataTableProps = {
  children: ReactNode;
  minWidth?: string;
  className?: string;
};

export function DataTable({ children, minWidth = "42rem", className = "" }: DataTableProps) {
  return (
    <div className={`${styles.wrap} ${className}`} style={{ ["--table-min-width" as string]: minWidth }}>
      {children}
    </div>
  );
}
