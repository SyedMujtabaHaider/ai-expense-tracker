import type React from "react";
import { NavLink } from "react-router-dom";

import { ROUTES } from "../../lib/constants";
import { cn } from "../../lib/utils";

type NavItem = {
  to: string;
  label: string;
  icon: (props: { className?: string }) => React.ReactNode;
};

function IconLayoutDashboard({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("h-4 w-4", className)} aria-hidden="true">
      <path
        fill="currentColor"
        d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"
      />
    </svg>
  );
}

function IconReceipt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("h-4 w-4", className)} aria-hidden="true">
      <path
        fill="currentColor"
        d="M6 2h12a2 2 0 0 1 2 2v18l-2-1-2 1-2-1-2 1-2-1-2 1-2-1-2 1V4a2 2 0 0 1 2-2zm3 6h6v2H9V8zm0 4h6v2H9v-2zm0 4h4v2H9v-2z"
      />
    </svg>
  );
}

function IconPiggyBank({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("h-4 w-4", className)} aria-hidden="true">
      <path
        fill="currentColor"
        d="M19 7c-1.1 0-2 .9-2 2v1h-1.4c-.7-1.8-2.6-3-4.6-3H7c-2.2 0-4 1.8-4 4v2c0 1.9 1.3 3.4 3 3.9V21h2v-2h6v2h2v-2.1c1.2-.3 2.2-1 2.7-2H21v-2h-1.2c.1-.3.2-.6.2-.9V9c0-1.1-.9-2-2-2zm-9 5H7v-2h3v2z"
      />
    </svg>
  );
}

function IconBell({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("h-4 w-4", className)} aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 1 0-14 0v5L3 18v1h18v-1l-2-2z"
      />
    </svg>
  );
}

function IconSparkles({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("h-4 w-4", className)} aria-hidden="true">
      <path
        fill="currentColor"
        d="M5 2l1.2 3.6L10 7l-3.8 1.4L5 12 3.8 8.4 0 7l3.8-1.4L5 2zm13 0l1.6 4.8L24 9l-4.4 2.2L18 16l-1.6-4.8L12 9l4.4-2.2L18 2zM10 14l1.2 3.6L15 19l-3.8 1.4L10 24l-1.2-3.6L5 19l3.8-1.4L10 14z"
      />
    </svg>
  );
}

const navItems: NavItem[] = [
  { to: ROUTES.dashboard, label: "Dashboard", icon: IconLayoutDashboard },
  { to: ROUTES.expenses, label: "Expenses", icon: IconReceipt },
  { to: ROUTES.budgets, label: "Budgets", icon: IconPiggyBank },
  { to: ROUTES.alerts, label: "Alerts", icon: IconBell },
  { to: ROUTES.ai, label: "AI Assistant", icon: IconSparkles },
];


export function Sidebar() {
  return (
    <aside className="fixed left-0 top-14 z-40 hidden h-[calc(100vh-3.5rem)] w-64 border-r border-slate-200 bg-white p-3 md:block">
      <nav className="flex flex-col gap-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === ROUTES.dashboard}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition",
                isActive ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100",
              )
            }
          >
            <item.icon className="shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

