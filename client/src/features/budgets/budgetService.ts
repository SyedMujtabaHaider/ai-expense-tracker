import { api } from "../../lib/axios";
import type { ApiResponse, Budget } from "../../types";

export type UpsertBudgetPayload = {
  limit: number;
  month: number;
  year: number;
  categoryId?: string | null;
};


export const budgetService = {
  list: async () => {
    const resp = await api.get<ApiResponse<{ budgets: Budget[] }>>("/budgets");
    return resp.data.data.budgets;
  },
  upsert: async (payload: UpsertBudgetPayload) => {
    const resp = await api.post<ApiResponse<{ budget: Budget }>>("/budgets", payload);
    return resp.data.data.budget;
  },
  update: async (id: string, payload: { limit: number }) => {
    const resp = await api.put<ApiResponse<{ budget: Budget }>>(`/budgets/${id}`, payload);
    return resp.data.data.budget;
  },
};

