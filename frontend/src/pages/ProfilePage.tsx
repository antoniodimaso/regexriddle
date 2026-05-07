import type React from "react";
import { useEffect, useState } from "react";
import { toUserMessage } from "../api/client";
import { userApi } from "../api/userApi";
import { Alert } from "../components/common/Alert";
import { Button } from "../components/common/Button";
import { FormField } from "../components/common/FormField";
import { Spinner } from "../components/common/Spinner";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { AvatarUploader } from "../components/profile/AvatarUploader";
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
        if (isMounted) setStats("stats" in response ? response.stats : response);
      } catch {
        if (isMounted) setStats(null);
      } finally {
        if (isMounted) setIsStatsLoading(false);
      }
    }
    void loadStats();
    return () => { isMounted = false; };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSaving(true);
    try {
      await updateProfile({ username, email });
      setSuccess("Profile updated.");
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className={styles.page}>
      <TerminalPanel title="Your profile">
        <div className={styles.profileGrid}>
          <AvatarUploader />
          <form className={styles.form} onSubmit={handleSubmit}>
            {error ? <Alert tone="danger">{error}</Alert> : null}
            {success ? <Alert tone="success">{success}</Alert> : null}
            <FormField label="Username" name="username" value={username} onChange={(event) => setUsername(event.currentTarget.value)} required />
            <FormField label="Email" name="email" type="email" value={email} onChange={(event) => setEmail(event.currentTarget.value)} required />
            <Button type="submit" disabled={isSaving}>{isSaving ? "Saving" : "Save profile"}</Button>
          </form>
        </div>
      </TerminalPanel>

      <TerminalPanel title="Personal stats">
        {isStatsLoading ? <Spinner label="Loading stats" /> : (
          <dl className={styles.stats}>
            <div><dt>Created challenges</dt><dd>{compactNumber(stats?.createdChallenges)}</dd></div>
            <div><dt>Solved challenges</dt><dd>{compactNumber(stats?.solvedChallenges)}</dd></div>
            <div><dt>Total attempts</dt><dd>{compactNumber(stats?.totalAttempts)}</dd></div>
            <div><dt>Average attempts</dt><dd>{compactNumber(stats?.averageAttempts)}</dd></div>
            <div><dt>Rank</dt><dd>{stats?.rank ? `#${stats.rank}` : "—"}</dd></div>
          </dl>
        )}
      </TerminalPanel>
    </div>
  );
}
