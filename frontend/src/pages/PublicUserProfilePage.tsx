import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toUserMessage } from "../api/client";
import { userApi } from "../api/userApi";
import { Alert } from "../components/common/Alert";
import { BackLink } from "../components/common/BackLink";
import { DescriptionList } from "../components/common/DescriptionList";
import { LoadState } from "../components/common/LoadState";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { PageStack } from "../components/layout/PageStack";
import { UserIdentity } from "../components/users/UserIdentity";
import type { PublicUserProfile } from "../types/leaderboard";
import { compactNumber, formatDate } from "../utils/format";
import styles from "./PublicUserProfilePage.module.css";

export function PublicUserProfilePage() {
  const { username } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<PublicUserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      if (!username) {
        setError("User not found.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const result = await userApi.getPublicProfile(username);
        if (isMounted) {
          setProfile(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(toUserMessage(err));
          setProfile(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      isMounted = false;
    };
  }, [username]);

  return (
    <PageStack>
      <BackLink to="/leaderboard">Back to leaderboard</BackLink>
      <LoadState isLoading={isLoading} error={error} loadingLabel="Loading user profile" />

      {!isLoading && !error && profile ? (
        <>
          <TerminalPanel title="Player profile">
            <div className={styles.profileHeader}>
              <UserIdentity user={profile.user} size="lg" link={false} />
              <p>Public player card. It only shows game identity and REGEXRIDDLE statistics.</p>
            </div>
          </TerminalPanel>

          <TerminalPanel title="Player stats">
            <DescriptionList
              variant="stats"
              items={[
                { label: "Created challenges", value: compactNumber(profile.stats.createdChallenges) },
                { label: "Solved challenges", value: compactNumber(profile.stats.solvedCount) },
                { label: "Average attempts", value: compactNumber(profile.stats.averageAttemptsPerSolved) },
                { label: "Total attempts", value: compactNumber(profile.stats.totalAttempts) },
                { label: "Failed attempts", value: compactNumber(profile.stats.failedAttempts) }
              ]}
            />
          </TerminalPanel>

          <TerminalPanel title="Account">
            <DescriptionList
              items={[
                { label: "Username", value: profile.user.username },
                { label: "Joined", value: formatDate(profile.user.createdAt) }
              ]}
            />
          </TerminalPanel>
        </>
      ) : null}

      {!isLoading && !error && !profile ? <Alert tone="danger">User not found.</Alert> : null}
    </PageStack>
  );
}
