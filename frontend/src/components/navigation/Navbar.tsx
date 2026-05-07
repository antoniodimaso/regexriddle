import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { AsciiLogo } from "../common/AsciiLogo";
import { Button } from "../common/Button";
import styles from "./Navbar.module.css";

const navItems = [
  { to: "/", label: "Home", end: true },
  { to: "/challenges", label: "Challenges" },
  { to: "/leaderboard", label: "Leaderboard" },
  { to: "/how-it-works", label: "How it works" }
];

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <header className={styles.navbar}>
      <NavLink to="/" className={styles.brand} aria-label="REGEXRIDDLE home">
        <AsciiLogo compact />
      </NavLink>

      <nav className={styles.links} aria-label="Main navigation">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ""}`}
          >
            [ {item.label} ]
          </NavLink>
        ))}
      </nav>

      <div className={styles.authArea}>
        {isAuthenticated ? (
          <>
            <NavLink className={styles.userLink} to="/profile">
              {user?.username ?? "profile"}
            </NavLink>
            <Button variant="ghost" onClick={handleLogout}>
              Logout
            </Button>
          </>
        ) : (
          <>
            <NavLink className={styles.link} to="/login">
              [ Login ]
            </NavLink>
            <NavLink className={styles.link} to="/register">
              [ Register ]
            </NavLink>
          </>
        )}
      </div>
    </header>
  );
}
