import type { ReactNode } from "react";
import styles from "./PageIntro.module.css";

type PageIntroProps = {
  title?: string;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
};

export function PageIntro({ title, description, children, className = "" }: PageIntroProps) {
  return (
    <div className={`${styles.intro} ${className}`}>
      {title ? <h1>{title}</h1> : null}
      {description ? <p>{description}</p> : null}
      {children}
    </div>
  );
}
