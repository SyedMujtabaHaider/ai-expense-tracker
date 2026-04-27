import { Link, useLocation } from "react-router-dom";

import { ROUTES } from "../../lib/constants";
import { useAuthStore } from "../../store/authStore";
import { Button } from "../ui/Button";

export function Navbar() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const location = useLocation();

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4">
      <div className="flex items-center gap-3">
        <Link to={ROUTES.dashboard} className="text-sm font-semibold text-slate-900">
          AI Expense Tracker
        </Link>
        <span className="hidden text-xs text-slate-500 md:inline">
          {location.pathname}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {user ? <span className="hidden text-sm text-slate-600 md:inline">{user.name}</span> : null}
        <Button variant="secondary" size="sm" onClick={logout}>
          Logout
        </Button>
      </div>
    </header>
  );
}

