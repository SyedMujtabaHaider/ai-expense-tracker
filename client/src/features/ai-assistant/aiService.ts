import { api } from "../../lib/axios";
import type { ApiResponse } from "../../types";

export type ParseExpenseResult =
  | {
      ok: true;
      message: string;
      createdExpense: {
        id: string;
        amount: number;
        note: string | null;
        date: string;
        categoryId: string;
        categoryName: string | null;
      };
    }
  | { ok: false; message: string };


export const aiService = {
  parseExpense: async (message: string) => {
    const resp = await api.post<ApiResponse<ParseExpenseResult>>("/ai/parse-expense", { message });
    return resp.data.data;
  },
};

