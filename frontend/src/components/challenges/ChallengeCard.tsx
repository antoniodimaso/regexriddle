import { Link } from "react-router-dom";
import type { Challenge } from "../../types/challenge";
import { Badge } from "../common/Badge";
import styles from "./ChallengeCard.module.css";

function getDifficultyTone(difficulty?: string | null) {
  if (difficulty === "EASY") return "success";
  if (difficulty === "HARD") return "danger";
  if (difficulty === "MEDIUM") return "warning";
  return "neutral";
}

export function ChallengeCard({ challenge }: { challenge: Challenge }) {
  const author = challenge.author?.username ?? challenge.authorUsername ?? "unknown";
  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <div>
          <span className={styles.id}>#{challenge.id.slice(0, 6)}</span>
          <h3>{challenge.title}</h3>
        </div>
        <Badge tone={getDifficultyTone(challenge.difficulty)}>{challenge.difficulty ?? "riddle"}</Badge>
      </header>

      <p className={styles.description}>{challenge.description || "Decode the hidden pattern from the examples."}</p>

      <div className={styles.examples}>
        <div>
          <span className={styles.match}>MATCHES ✓</span>
          <code>{challenge.positiveExample}</code>
        </div>
        <div>
          <span className={styles.noMatch}>DOES NOT MATCH ✗</span>
          <code>{challenge.negativeExample}</code>
        </div>
      </div>

      <footer className={styles.footer}>
        <span>by {author}</span>
        <Link to={`/challenges/${challenge.id}`}>[ Open ]</Link>
      </footer>
    </article>
  );
}
