import { AsciiLogo } from "../components/common/AsciiLogo";
import { ActionRow } from "../components/common/ActionRow";
import { LinkButton } from "../components/common/Button";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { PageStack } from "../components/layout/PageStack";
import { useAuth } from "../hooks/useAuth";
import styles from "./HomePage.module.css";

export function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <PageStack gap="large">
      <TerminalPanel>
        <section className={styles.hero}>
          <AsciiLogo />

          <h1>Sharpen your skills. Solve the riddle.</h1>

          <p>
            Each challenge hides a pattern. Use regular expressions to match the
            correct strings and reject the wrong ones.
          </p>

          <ActionRow align="center">
            <LinkButton to={isAuthenticated ? "/challenges" : "/login"}>
              {isAuthenticated ? "Start" : "Log in to start"}
            </LinkButton>
            <LinkButton to="/how-it-works" variant="ghost">
              How it works
            </LinkButton>
          </ActionRow>
        </section>
      </TerminalPanel>
    </PageStack>
  );
}
