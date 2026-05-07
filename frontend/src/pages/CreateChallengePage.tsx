import { ChallengeForm } from "../components/challenges/ChallengeForm";
import { TerminalPanel } from "../components/common/TerminalPanel";
import styles from "./CreateChallengePage.module.css";

export function CreateChallengePage() {
  return (
    <div className={styles.page}>
      <TerminalPanel title="Create challenge">
        <div className={styles.copy}>
          <h1>Build a new hidden pattern.</h1>
          <p>
            The secret regex and hidden controls are stored only on the backend. Players will see only the public examples
            and numeric feedback after each attempt.
          </p>
        </div>
      </TerminalPanel>
      <TerminalPanel title="Challenge payload">
        <ChallengeForm />
      </TerminalPanel>
    </div>
  );
}
