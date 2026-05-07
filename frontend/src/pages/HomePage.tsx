import { LinkButton } from "../components/common/Button";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { AsciiLogo } from "../components/common/AsciiLogo";
import styles from "./HomePage.module.css";

const examples = [
  {
    title: "#01 USERNAMES",
    difficulty: "EASY",
    matches: ["alex_123", "user_007", "Zed42"],
    rejects: ["_hidden", "4runner", "user-name"]
  },
  {
    title: "#02 EMAIL ADDRESSES",
    difficulty: "MEDIUM",
    matches: ["test@example.com", "hello@regex.dev"],
    rejects: ["plainaddress", "user@.com"]
  },
  {
    title: "#03 HEX COLORS",
    difficulty: "MEDIUM",
    matches: ["#fff", "#1A2b3C", "ff00aa"],
    rejects: ["#ggg", "#12345g", "blue"]
  }
];

export function HomePage() {
  return (
    <div className={styles.page}>
      <TerminalPanel>
        <section className={styles.hero}>
          <AsciiLogo />
          <h1>Decode the hidden regex.</h1>
          <p>
            Each challenge hides a pattern. Use regular expressions to match the correct strings and reject the wrong
            ones. Sharpen your skills. Solve the riddle.
          </p>
          <div className={styles.actions}>
            <LinkButton to="/challenges">Start</LinkButton>
            <LinkButton to="/how-it-works" variant="ghost">How it works</LinkButton>
          </div>
        </section>
      </TerminalPanel>

      <div className={styles.sectionTitle}>
        <span>&gt;_ FEATURED CHALLENGES</span>
        <LinkButton to="/challenges" variant="ghost">View all challenges</LinkButton>
      </div>

      <div className={styles.featuredGrid}>
        {examples.map((item) => (
          <article className={styles.exampleCard} key={item.title}>
            <header>
              <h2>{item.title}</h2>
              <span>{item.difficulty}</span>
            </header>
            <div className={styles.exampleColumns}>
              <div>
                <strong className={styles.match}>MATCHES ✓</strong>
                {item.matches.map((value) => <code key={value}>{value}</code>)}
              </div>
              <div>
                <strong className={styles.reject}>DOES NOT MATCH ✗</strong>
                {item.rejects.map((value) => <code key={value}>{value}</code>)}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
