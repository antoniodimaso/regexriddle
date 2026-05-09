import { LinkButton } from "../components/common/Button";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { AsciiLogo } from "../components/common/AsciiLogo";
import styles from "./HomePage.module.css";
import { useAuth } from "../hooks/useAuth";

export function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className={styles.page}>
      <TerminalPanel>
        <section className={styles.hero}>
          <AsciiLogo />

          <h1>Sharpen your skills. Solve the riddle.</h1>

          <p>
            Each challenge hides a pattern. Use regular expressions to match the
            correct strings and reject the wrong ones.
          </p>

          <div className={styles.actions}>
            <LinkButton to={isAuthenticated ? "/challenges" : "/login"}>
              {isAuthenticated ? "Start" : "Log in to start"}
            </LinkButton>
            <LinkButton to="/how-it-works" variant="ghost">
              How it works
            </LinkButton>
          </div>
        </section>
      </TerminalPanel>
    </div>
  );
}