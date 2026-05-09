import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { AsciiLogo } from "../common/AsciiLogo";
import { Button } from "../common/Button";
import styles from "./Navbar.module.css";

const publicNavItems = [
  { to: "/", label: "HOME", end: true },
  { to: "/how-it-works", label: "HOW IT WORKS" }
];

const authenticatedNavItems = [
  { to: "/", label: "HOME", end: true },
  { to: "/challenges", label: "CHALLENGES" },
  { to: "/leaderboard", label: "LEADERBOARD" },
  { to: "/how-it-works", label: "HOW IT WORKS" }
];

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = isAuthenticated ? authenticatedNavItems : publicNavItems;

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <header className={styles.navbar}>
      <div className={styles.navbarInner}>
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
                {user?.username ?? "PROFILE"}
              </NavLink>
              <Button variant="ghost" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <NavLink className={styles.link} to="/login">
                [ LOG IN ]
              </NavLink>
              <NavLink className={styles.link} to="/register">
                [ REGISTER ]
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}