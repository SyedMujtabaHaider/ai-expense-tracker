import { api } from "../../lib/axios";
import type { ApiResponse, Category, Expense } from "../../types";

export type ExpenseListQuery = {
  month?: number;
  year?: number;
  categoryId?: string;
  page?: number;
  pageSize?: number;
  sortBy?: "date" | "amount";
  sortOrder?: "asc" | "desc";
};

export type ExpenseListResponse = {
  items: Expense[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type CreateExpensePayload = {
  amount: number;
  note?: string | null;
  date: string;
  categoryId: string;
};


export const expenseService = {
  list: async (query: ExpenseListQuery) => {
    const resp = await api.get<ApiResponse<ExpenseListResponse>>("/expenses", { params: query });
    return resp.data.data;
  },
  create: async (payload: CreateExpensePayload) => {
    const resp = await api.post<ApiResponse<{ expense: Expense }>>("/expenses", {
      ...payload,
      date: new Date(payload.date),
    });
    return resp.data.data.expense;
  },
  update: async (id: string, payload: CreateExpensePayload) => {
    const resp = await api.put<ApiResponse<{ expense: Expense }>>(`/expenses/${id}`, {
      ...payload,
      date: new Date(payload.date),
    });
    return resp.data.data.expense;
  },
  remove: async (id: string) => {
    const resp = await api.delete<ApiResponse<{ ok: true }>>(`/expenses/${id}`);
    return resp.data.data.ok;
  },
  categories: async () => {
    const resp = await api.get<ApiResponse<{ categories: Category[] }>>("/categories");
    return resp.data.data.categories;
  },
};

