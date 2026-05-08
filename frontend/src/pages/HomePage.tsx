import { LinkButton } from "../components/common/Button";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { AsciiLogo } from "../components/common/AsciiLogo";
import styles from "./HomePage.module.css";

export function HomePage() {
  return (
    <div className={styles.page}>
      <TerminalPanel>
        <section className={styles.hero}>
          <AsciiLogo />

          <h1>Decode the hidden regex.</h1>

          <p>
            Each challenge hides a pattern. Use regular expressions to match the
            correct strings and reject the wrong ones. Sharpen your skills. Solve
            the riddle.
          </p>

          <div className={styles.actions}>
            <LinkButton to="/challenges">Start</LinkButton>
            <LinkButton to="/how-it-works" variant="ghost">
              How it works
            </LinkButton>
          </div>
        </section>
      </TerminalPanel>
    </div>
  );
}