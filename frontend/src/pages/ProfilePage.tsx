import type React from "react";
import { useEffect, useState } from "react";
import { toUserMessage } from "../api/client";
import { userApi } from "../api/userApi";
import { Alert } from "../components/common/Alert";
import { Button } from "../components/common/Button";
import { DescriptionList } from "../components/common/DescriptionList";
import { FormField } from "../components/common/FormField";
import { LoadState } from "../components/common/LoadState";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { PageStack } from "../components/layout/PageStack";
import { AvatarUploader } from "../components/profile/AvatarUploader";
import { UserIdentity } from "../components/users/UserIdentity";
import { useAuth } from "../hooks/useAuth";
import type { UserStats } from "../types/leaderboard";
import { compactNumber } from "../utils/format";
import styles from "./ProfilePage.module.css";

export function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [username, setUsername] = useState(user?.username ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [stats, setStats] = useState<UserStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isStatsLoading, setIsStatsLoading] = useState(true);

  useEffect(() => {
    setUsername(user?.username ?? "");
    setEmail(user?.email ?? "");
  }, [user]);

  useEffect(() => {
    let isMounted = true;

    async function loadStats() {
      setIsStatsLoading(true);

      try {
        const response = await userApi.getMyStats();
        if (isMounted) {
          setStats(response.stats);
        }
      } catch {
        if (isMounted) {
          setStats(null);
        }
      } finally {
        if (isMounted) {
          setIsStatsLoading(false);
        }
      }
    }

    void loadStats();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSaving(true);

    try {
      await updateProfile({ username });
      setSuccess("Profile updated.");
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <PageStack>
      <TerminalPanel title="Your profile">
        <div className={styles.profileGrid}>
          <AvatarUploader />

          <form className={styles.form} onSubmit={handleSubmit}>
            {error ? <Alert tone="danger">{error}</Alert> : null}
            {success ? <Alert tone="success">{success}</Alert> : null}

            <FormField
              label="Username"
              name="username"
              data-testid="profile-username"
              value={username}
              onChange={(event) => setUsername(event.currentTarget.value)}
              required
            />

            <FormField
              label="Email"
              name="email"
              type="email"
              value={email}
              readOnly
              disabled
              hint="Your email is private and only visible here."
            />

            <Button type="submit" data-testid="profile-save" disabled={isSaving}>
              {isSaving ? "Saving" : "Save profile"}
            </Button>
          </form>
        </div>
      </TerminalPanel>

      <TerminalPanel title="Personal stats">
        <LoadState isLoading={isStatsLoading} loadingLabel="Loading stats" />

        {!isStatsLoading ? (
          <DescriptionList
            variant="stats"
            items={[
              { label: "Created challenges", value: compactNumber(stats?.createdChallenges) },
              { label: "Solved challenges", value: compactNumber(stats?.solvedCount) },
              { label: "Total attempts", value: compactNumber(stats?.totalAttempts) },
              { label: "Average attempts per solved", value: compactNumber(stats?.averageAttemptsPerSolved) },
              { label: "Failed attempts", value: compactNumber(stats?.failedAttempts) }
            ]}
          />
        ) : null}
      </TerminalPanel>

      <TerminalPanel title="Public identity">
        <div className={styles.profileHeader}>
          <UserIdentity user={user} />
          <p>This is how other players see your avatar and username across REGEXRIDDLE.</p>
        </div>
      </TerminalPanel>
    </PageStack>
  );
}
