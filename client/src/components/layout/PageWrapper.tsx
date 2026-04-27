import { Outlet } from "react-router-dom";

import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";

export function PageWrapper() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="flex w-full pt-14">
        <Sidebar />
        <main className="w-full p-4 md:ml-64">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

