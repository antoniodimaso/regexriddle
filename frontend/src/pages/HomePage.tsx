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

          <h1>Sharpen your skills by solving some riddles!</h1>

          <p>
            Each riddle hides a regex. Read the valid and invalid examples to understand the pattern and match the
            hidden regex. Or create your own riddle and share it with the community!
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
