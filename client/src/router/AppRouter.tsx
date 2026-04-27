import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { authService } from "../features/auth/authService";
import { ROUTES } from "../lib/constants";
import { useAuthStore } from "../store/authStore";
import { ProtectedRoute } from "./ProtectedRoute";
import { Spinner } from "../components/ui/Spinner";
import { AuthLayout } from "../components/layout/AuthLayout";
import { PageWrapper } from "../components/layout/PageWrapper";

const LoginPage = lazy(() => import("../features/auth/LoginPage"));
const RegisterPage = lazy(() => import("../features/auth/RegisterPage"));
const DashboardPage = lazy(() => import("../features/dashboard/DashboardPage"));
const ExpensesPage = lazy(() => import("../features/expenses/ExpensesPage"));
const BudgetPage = lazy(() => import("../features/budgets/BudgetPage"));
const AlertsPage = lazy(() => import("../features/alerts/AlertsPage"));
const AIAssistantPage = lazy(() => import("../features/ai-assistant/AIAssistantPage"));


export function AppRouter() {
  const hydrateFromStorage = useAuthStore((s) => s.hydrateFromStorage);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

 
  useEffect(() => {
    if (!isHydrated || !accessToken || user) {
      return;
    }
    const loadProfile = async () => {
      try {
        const nextUser = await authService.me();
        setUser(nextUser);
      } catch {
      }
    };
    void loadProfile();
  }, [isHydrated, accessToken, user, setUser]);

  if (!isHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner label="Loading..." />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center">
            <Spinner label="Loading page..." />
          </div>
        }
      >
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path={ROUTES.login} element={<LoginPage />} />
            <Route path={ROUTES.register} element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<PageWrapper />}>
              <Route path={ROUTES.dashboard} element={<DashboardPage />} />
              <Route path={ROUTES.expenses} element={<ExpensesPage />} />
              <Route path={ROUTES.budgets} element={<BudgetPage />} />
              <Route path={ROUTES.alerts} element={<AlertsPage />} />
              <Route path={ROUTES.ai} element={<AIAssistantPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to={ROUTES.dashboard} replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

