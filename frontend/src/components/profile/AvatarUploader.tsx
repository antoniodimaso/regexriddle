import { useRef, useState } from "react";
import { getApiAssetUrl, toUserMessage } from "../../api/client";
import { userApi } from "../../api/userApi";
import { useAuth } from "../../hooks/useAuth";
import { initials } from "../../utils/format";
import { Alert } from "../common/Alert";
import { Button } from "../common/Button";
import styles from "./AvatarUploader.module.css";

export function AvatarUploader() {
  const { user, setUser } = useAuth();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const avatarUrl = getApiAssetUrl(user?.avatarUrl);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    setError(null);
    setIsUploading(true);
    try {
      const response = await userApi.uploadAvatar(file);
      setUser(response.user);
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className={styles.uploader}>
      {error ? <Alert tone="danger">{error}</Alert> : null}
      <div className={styles.avatar} aria-label="User avatar">
        {avatarUrl ? <img src={avatarUrl} alt={`${user?.username ?? "User"} avatar`} /> : <span>{initials(user?.username)}</span>}
      </div>
      <input ref={inputRef} className={styles.file} type="file" accept="image/*" data-testid="avatar-upload" onChange={handleFileChange} />
      <Button type="button" onClick={() => inputRef.current?.click()} disabled={isUploading}>
        {isUploading ? "Uploading" : "Upload avatar"}
      </Button>
    </div>
  );
}
