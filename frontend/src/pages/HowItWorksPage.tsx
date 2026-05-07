import { LinkButton } from "../components/common/Button";
import { TerminalPanel } from "../components/common/TerminalPanel";
import styles from "./HowItWorksPage.module.css";

const steps = [
  ["1", "A creator defines a secret regex, one visible matching example, and one visible non-matching example."],
  ["2", "The creator also adds hidden positive and negative control strings. These stay server-side."],
  ["3", "Other players submit their own regex attempts without seeing the secret pattern."],
  ["4", "The backend tests each attempt against the hidden controls and returns only numeric feedback."],
  ["5", "A challenge is solved when all positive controls match and all negative controls are rejected."]
];

export function HowItWorksPage() {
  return (
    <div className={styles.page}>
      <TerminalPanel title="How it works">
        <div className={styles.intro}>
          <h1>REGEXRIDDLE is “guess the rule”, but with regex.</h1>
          <p>
            The goal is not to discover the exact original expression. The goal is to write an expression that behaves
            correctly against the hidden test strings.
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
