import { LinkButton } from "../components/common/Button";
import { TerminalPanel } from "../components/common/TerminalPanel";
import styles from "./HowItWorksPage.module.css";

const steps = [
  ["1", "A creator hides a pattern inside a new riddle and gives players two clues: one accepted string and one rejected string."],
  ["2", "The riddle also contains secret test cases, prepared in advance to make sure the answer really works."],
  ["3", "Players read the clues, reason about the pattern, and submit regex attempts to solve the riddle."],
  ["4", "Each attempt receives feedback: how many hidden accepted and rejected strings were handled correctly."],
  ["5", "The riddle is solved when a player writes a regex that behaves correctly on all hidden test cases."]
];

export function HowItWorksPage() {
  return (
    <div className={styles.page}>
      <TerminalPanel title="How it works">
        <div className={styles.intro}>
          <h1>REGEXRIDDLE is a game about guessing regex patterns.</h1>
          <p>
            In every challenge you are given one matching example and one rejected example, 
            then you must craft a regex that satisfies ALL the secret test strings prepared by the creator.
          </p>
        </div>
      </TerminalPanel>

      <div className={styles.steps}>
        {steps.map(([index, text]) => (
          <TerminalPanel key={index} title={`Step ${index}`}>
            <p>{text}</p>
          </TerminalPanel>
        ))}
      </div>

      <TerminalPanel title="Example">
        <div className={styles.example}>
          <div>
            <h2>Visible clue</h2>
            <p><span>Matches:</span> <code>ABC12</code></p>
            <p><span>Does not match:</span> <code>AB12</code></p>
          </div>
          <div>
            <h2>Hidden rule</h2>
            <p>Three uppercase letters followed by two digits.</p>
            <code>^[A-Z]{3}[0-9]{2}$</code>
          </div>
        </div>
      </TerminalPanel>

      <LinkButton to="/challenges">Open challenges</LinkButton>
    </div>
  );
}
