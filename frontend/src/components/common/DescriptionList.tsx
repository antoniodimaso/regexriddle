import type { ReactNode } from "react";
import styles from "./DescriptionList.module.css";

type DescriptionItem = {
  label: string;
  value: ReactNode;
};

type DescriptionListProps = {
  items: DescriptionItem[];
  variant?: "meta" | "stats";
  className?: string;
};

export function DescriptionList({ items, variant = "meta", className = "" }: DescriptionListProps) {
  return (
    <dl className={`${styles.list} ${styles[variant]} ${className}`}>
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
