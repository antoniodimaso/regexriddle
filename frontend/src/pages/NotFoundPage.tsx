import { LinkButton } from "../components/common/Button";
import { TerminalPanel } from "../components/common/TerminalPanel";

export function NotFoundPage() {
  return (
    <TerminalPanel title="404">
      <h1>Route not found.</h1>
      <p style={{ color: "var(--color-muted)", lineHeight: 1.7 }}>The requested terminal command does not map to a known page.</p>
      <LinkButton to="/">Return home</LinkButton>
    </TerminalPanel>
  );
}
