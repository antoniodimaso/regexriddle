import { Outlet } from "react-router-dom";
import { Navbar } from "../components/navigation/Navbar";
import styles from "./AppLayout.module.css";

export function AppLayout() {
  return (
    <div className={styles.shell}>
      <Navbar />
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <span>© 2026 REGEXRIDDLE</span>
        <span>Sharpen your skills. Solve the riddle.</span>
        <span>v1.0.0</span>
      </footer>
    </div>
  );
}
