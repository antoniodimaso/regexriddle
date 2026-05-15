import { ChallengeForm } from "../components/challenges/ChallengeForm";
import { PageIntro } from "../components/common/PageIntro";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { PageStack } from "../components/layout/PageStack";

export function CreateChallengePage() {
  return (
    <PageStack>
      <TerminalPanel title="Create riddle">
        <PageIntro
          title="Create a new riddle"
          description="Choose the regex that players have to guess. Add visible accepted examples and rejected examples, then add the hidden test strings used to check their attempts."
        />
      </TerminalPanel>

      <TerminalPanel title="Riddle details">
        <ChallengeForm />
      </TerminalPanel>
    </PageStack>
  );
}
