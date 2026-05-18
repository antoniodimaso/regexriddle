import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AppLayout } from "./layouts/AppLayout";
import { ChallengeDetailPage } from "./pages/ChallengeDetailPage";
import { ChallengesPage } from "./pages/ChallengesPage";
import { CreateChallengePage } from "./pages/CreateChallengePage";
import { HomePage } from "./pages/HomePage";
import { HowItWorksPage } from "./pages/HowItWorksPage";
import { LeaderboardPage } from "./pages/LeaderboardPage";
import { LoginPage } from "./pages/LoginPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProfilePage } from "./pages/ProfilePage";
import { PublicUserProfilePage } from "./pages/PublicUserProfilePage";
import { RegisterPage } from "./pages/RegisterPage";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { PublicOnlyRoute } from "./routes/PublicOnlyRoute";

const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "how-it-works", element: <HowItWorksPage /> },
      {
        element: <PublicOnlyRoute />,
        children: [
          { path: "login", element: <LoginPage /> },
          { path: "register", element: <RegisterPage /> }
        ]
      },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "challenges", element: <ChallengesPage /> },
          { path: "challenges/:id", element: <ChallengeDetailPage /> },
          { path: "leaderboard", element: <LeaderboardPage /> },
          { path: "create", element: <CreateChallengePage /> },
          { path: "profile", element: <ProfilePage /> },
          { path: "users/:username", element: <PublicUserProfilePage /> }
        ]
      },
      { path: "*", element: <NotFoundPage /> }
    ]
  }
]);

export function App() {
  return <RouterProvider router={router} />;
}
