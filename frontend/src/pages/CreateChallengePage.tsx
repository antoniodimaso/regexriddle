import { ChallengeForm } from "../components/challenges/ChallengeForm";
import { PageIntro } from "../components/common/PageIntro";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { PageStack } from "../components/layout/PageStack";

export function CreateChallengePage() {
  return (
    <PageStack>
      <TerminalPanel title="Create challenge">
        <PageIntro
          title="Build a new hidden pattern."
          description="Choose a hidden pattern and two clues that will be shown to players. Secret examples are additional tests that check whether their answers really solve your riddle."
        />
      </TerminalPanel>

      <TerminalPanel title="Challenge details">
        <ChallengeForm />
      </TerminalPanel>
    </PageStack>
  );
}
