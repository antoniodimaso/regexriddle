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
            Choose a hidden pattern and two clues that will be shown to players. The secret examples are additional tests that will check whether 
            their answers really solve your riddle.
          </p>
        </div>
      </TerminalPanel>
      <TerminalPanel title="Challenge details">
        <ChallengeForm />
      </TerminalPanel>
    </div>
  );
}
