import { LinkButton } from "../components/common/Button";
import { TerminalPanel } from "../components/common/TerminalPanel";

export function NotFoundPage() {
  return (
    <TerminalPanel title="404">
      <h1>Route not found.</h1>
      <p style={{ color: "var(--color-muted)", lineHeight: 1.7 }}>The page you are looking for does not exist.</p>
      <LinkButton to="/">Return home</LinkButton>
    </TerminalPanel>
  );
}
