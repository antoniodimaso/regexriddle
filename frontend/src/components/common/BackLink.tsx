import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import styles from "./BackLink.module.css";

type BackLinkProps = {
  to: string;
  children: ReactNode;
};

export function BackLink({ to, children }: BackLinkProps) {
  return (
    <Link className={styles.backLink} to={to}>
      &lt; {children}
    </Link>
  );
}
