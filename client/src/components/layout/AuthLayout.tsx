import { Outlet } from "react-router-dom";
export function AuthLayout() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
        <Outlet />
      </div>
    </div>
  );
}

