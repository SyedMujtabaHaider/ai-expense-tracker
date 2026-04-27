import { Navigate, Outlet } from "react-router-dom";

import { ROUTES } from "../lib/constants";
import { useAuthStore } from "../store/authStore";

export function ProtectedRoute() {
  const accessToken = useAuthStore((s) => s.accessToken);
  if (!accessToken) {
    return <Navigate to={ROUTES.login} replace />;
  }
  return <Outlet />;
}

