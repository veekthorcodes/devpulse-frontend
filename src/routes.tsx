import { createBrowserRouter, Navigate } from "react-router-dom";
import { RootLayout } from "@/layouts/root-layout";
import { ConnectionsPage } from "@/features/connections/connections-page";
import { ActivityPage } from "@/features/activity/activity-page";
import { LoginPage } from "@/features/auth/login-page";
import { RegisterPage } from "@/features/auth/register-page";
import { ProtectedRoute } from "@/features/auth/protected-route";

export const router = createBrowserRouter([
  { path: "login", element: <LoginPage /> },
  { path: "register", element: <RegisterPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <RootLayout />,
        children: [
          { index: true, element: <Navigate to="/activity" replace /> },
          { path: "activity", element: <ActivityPage /> },
          { path: "connections", element: <ConnectionsPage /> },
        ],
      },
    ],
  },
]);
