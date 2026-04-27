import { z } from "zod";


export const listExpensesQuerySchema = z.object({
  month: z.coerce.number().int().min(1).max(12).optional(),
  year: z.coerce.number().int().min(2000).max(3000).optional(),
  categoryId: z.string().uuid().optional(),
  page: z.coerce.number().int().min(1).max(10_000).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).optional().default(10),
  sortBy: z.enum(["date", "amount"]).optional().default("date"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
});

export const createExpenseSchema = z.object({
  amount: z.number().positive(),
  note: z.string().max(280).optional().nullable(),
  date: z.coerce.date(),
  categoryId: z.string().uuid(),
});

export const updateExpenseSchema = z.object({
  amount: z.number().positive(),
  note: z.string().max(280).optional().nullable(),
  date: z.coerce.date(),
  categoryId: z.string().uuid(),
});

export const expenseIdParamsSchema = z.object({
  id: z.string().uuid(),
});

