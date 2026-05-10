import { LinkButton } from "../components/common/Button";
import { TerminalPanel } from "../components/common/TerminalPanel";
import styles from "./HowItWorksPage.module.css";

const steps = [
  ["1", "A creator builds a riddle by hiding a pattern and showing two clues: one string that matches it and one that does not."],
  ["2", "The creator also prepares secret test cases. Players cannot see them but their regex will be checked against them."],
  ["3", "Players study the clues and try to guess the hidden pattern by submitting regex attempts to get closer to the solution."],
  ["4", "After each attempt players receive feedback. The riddle is solved when their regex passes every secret test case."]
];

const regexRuleSections = [
  {
    title: "Basics",
    items: [
      {
        token: "abc",
        meaning: "matches the exact text abc"
      },
      {
        token: "^",
        meaning: "matches the start of the string"
      },
      {
        token: "$",
        meaning: "matches the end of the string"
      },
      {
        token: "\\",
        meaning: "escapes a special symbol, for example \\. matches a real dot"
      }
    ]
  },
  {
    title: "Character sets",
    items: [
      {
        token: "[abc]",
        meaning: "matches one character: a, b, or c"
      },
      {
        token: "[a-z]",
        meaning: "matches one lowercase letter from a to z"
      },
      {
        token: "[0-9]",
        meaning: "matches one digit from 0 to 9"
      },
      {
        token: "[^0-9]",
        meaning: "matches one character that is not a digit"
      },
      {
        token: ".",
        meaning: ". matches almost any single character, except line breaks"
      }
    ]
  },
  {
    title: "Shortcuts",
    items: [
      {
        token: "\\d",
        meaning: "matches one digit, like [0-9]"
      },
      {
        token: "\\D",
        meaning: "matches one non-digit character"
      },
      {
        token: "\\w",
        meaning: "\\w matches an ASCII word character: letter, digit, or underscore"
      },
      {
        token: "\\W",
        meaning: "matches a non-word character"
      },
      {
        token: "\\s",
        meaning: "matches a whitespace character"
      },
      {
        token: "\\S",
        meaning: "matches a non-whitespace character"
      }
    ]
  },
  {
    title: "Repetition",
    items: [
      {
        token: "a?",
        meaning: "matches zero or one a"
      },
      {
        token: "a*",
        meaning: "matches zero or more a characters"
      },
      {
        token: "a+",
        meaning: "matches one or more a characters"
      },
      {
        token: "a{3}",
        meaning: "matches exactly three a characters"
      },
      {
        token: "a{2,5}",
        meaning: "matches from two to five a characters"
      },
      {
        token: "a{2,}",
        meaning: "matches two or more a characters"
      }
    ]
  },
  {
    title: "Choices and groups",
    items: [
      {
        token: "cat|dog",
        meaning: "matches cat or dog"
      },
      {
        token: "(abc)",
        meaning: "groups abc as one unit"
      },
      {
        token: "(ha)+",
        meaning: "matches ha repeated one or more times"
      },
      {
        token: "(?:abc)",
        meaning: "groups abc without capturing it"
      }
    ]
  },
  {
    title: "Useful boundaries",
    items: [
      {
        token: "\\b",
        meaning: "matches a word boundary"
      },
      {
        token: "\\B",
        meaning: "matches a position that is not a word boundary"
      }
    ]
  }
];

const regexFlags = [
  {
    flag: "i",
    meaning: "case-insensitive matching, so A and a are treated as equivalent"
  },
  {
    flag: "m",
    meaning: "^ and $ also work at the start and end of each line in multi-line text"
  },
  {
    flag: "u",
    meaning: "u enables Unicode-aware matching, useful when working with non-ASCII characters or Unicode escapes"
  }
];

const regexExamples = [
  {
    pattern: "^[0-9]+$",
    explanation: "matches a string made only of one or more digits"
  },
  {
    pattern: "^[a-z]+$",
    explanation: "matches a lowercase word with no spaces or numbers"
  },
  {
    pattern: "^[A-Z]{3}-[0-9]{4}$",
    explanation: "matches codes like ABC-1234"
  },
  {
    pattern: "^#[0-9A-Fa-f]{6}$",
    explanation: "matches hex colors like #ff00aa"
  }
];

export function HowItWorksPage() {
  return (
    <div className={styles.page}>
      <TerminalPanel title="Regex rules">
        <div className={styles.regexGuide}>
          <p>
            A regex is a pattern that describes which strings should match and which
            strings should be rejected.
          </p>

          <p>
            In REGEXRIDDLE you only write the pattern itself without wrapping slashes:
            use <code>^[0-9]+$</code>, not <code>/^[0-9]+$/</code>.
          </p>

          <p>
            If you want the whole string to follow your rule then start with{" "}
            <code>^</code> and end with <code>$</code>. Without them your regex may
            match only a small part of the string.
          </p>

          <div className={styles.regexSections}>
            {regexRuleSections.map((section) => (
              <section className={styles.regexSection} key={section.title}>
                <h3>{section.title}</h3>

                <ul className={styles.regexList}>
                  {section.items.map((item) => (
                    <li key={`${section.title}-${item.token}`}>
                      <code>{item.token}</code>
                      <span>{item.meaning}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <section className={styles.regexSection}>
            <h3>Allowed flags</h3>

            <p>
              Flags are optional letters written in the dedicated flags field. They
              change how the regex behaves.
            </p>

            <ul className={styles.regexList}>
              {regexFlags.map((item) => (
                <li key={item.flag}>
                  <code>{item.flag}</code>
                  <span>{item.meaning}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.regexSection}>
            <h3>Regex Examples</h3>

            <ul className={styles.regexList}>
              {regexExamples.map((item) => (
                <li key={item.pattern}>
                  <code>{item.pattern}</code>
                  <span>{item.explanation}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </TerminalPanel>

      <div className={styles.steps}>
        {steps.map(([index, text]) => (
          <TerminalPanel key={index} title={`Step ${index}`}>
            <p>{text}</p>
          </TerminalPanel>
        ))}
      </div>
    </div>
  );
}
