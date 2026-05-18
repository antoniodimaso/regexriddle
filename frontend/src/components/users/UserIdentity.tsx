import { Link } from "react-router-dom";
import { getApiAssetUrl } from "../../api/client";
import type { PublicUser } from "../../types/auth";
import styles from "./UserIdentity.module.css";

type UserIdentityProps = {
  user?: PublicUser | null;
  to?: string;
  link?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
};

export function getPublicUserProfilePath(user?: Pick<PublicUser, "username"> | null) {
  return user?.username ? `/users/${encodeURIComponent(user.username)}` : undefined;
}

function getInitial(username?: string) {
  return username?.trim().slice(0, 1).toUpperCase() || "?";
}

export function UserIdentity({ user, to, link = true, size = "sm", className = "" }: UserIdentityProps) {
  const username = user?.username ?? "unknown";
  const avatarSrc = getApiAssetUrl(user?.avatarUrl);
  const profilePath = to ?? getPublicUserProfilePath(user);
  const content = (
    <>
      <span className={styles.avatar} aria-hidden="true">
        {avatarSrc ? <img src={avatarSrc} alt="" loading="lazy" /> : <span>{getInitial(username)}</span>}
      </span>
      <span className={styles.name}>{username}</span>
    </>
  );

  const classNames = `${styles.identity} ${styles[size]} ${className}`;

  if (link && profilePath) {
    return (
      <Link className={classNames} to={profilePath}>
        {content}
      </Link>
    );
  }

  return <span className={classNames}>{content}</span>;
}
