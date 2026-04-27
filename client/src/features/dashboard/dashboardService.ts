import { api } from "../../lib/axios";
import type { ApiResponse } from "../../types";

export type DashboardSummary = {
  month: number;
  year: number;
  totalThisMonth: number;
  unreadAlertsCount: number;
  budgetOverallLimit: number | null;
  budgetOverallRemaining: number | null;
  topCategory: { categoryId: string; name: string; total: number } | null;
  spendingByCategory: Array<{ categoryId: string; name: string; total: number }>;
  recentExpenses: Array<{
    id: string;
    amount: number;
    note: string | null;
    date: string;
    category: { id: string; name: string; icon: string | null };
  }>;
};


export const dashboardService = {
  getSummary: async (args?: { month?: number; year?: number }) => {
    const resp = await api.get<ApiResponse<{ summary: DashboardSummary }>>("/dashboard", {
      params: args,
    });
    return resp.data.data.summary;
  },
};

