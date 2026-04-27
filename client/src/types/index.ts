import { z } from "zod";


export type AlertType = "NEAR_LIMIT" | "EXCEEDED" | "UNUSUAL";

export const userSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  email: z.string().email(),
  aiModel: z.string().nullable().optional(),
  aiSystemPrompt: z.string().nullable().optional(),
});

export type User = z.infer<typeof userSchema>;

export const categorySchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  icon: z.string().nullable().optional(),
  isDefault: z.boolean(),
});

export type Category = z.infer<typeof categorySchema>;

export const expenseSchema = z.object({
  id: z.string().uuid(),
  amount: z.number().nonnegative(),
  note: z.string().nullable().optional(),
  date: z.string(),
  categoryId: z.string().uuid(),
  category: categorySchema.optional(),
});

export type Expense = z.infer<typeof expenseSchema>;

export const budgetSchema = z.object({
  id: z.string().uuid(),
  limit: z.number().nonnegative(),
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2000).max(3000),
  categoryId: z.string().uuid().nullable().optional(),
});

export type Budget = z.infer<typeof budgetSchema>;

export const alertSchema = z.object({
  id: z.string().uuid(),
  message: z.string().min(1),
  type: z.enum(["NEAR_LIMIT", "EXCEEDED", "UNUSUAL"]),
  isRead: z.boolean(),
  createdAt: z.string(),
});

export type Alert = z.infer<typeof alertSchema>;

export type ApiResponse<TData> = {
  statusCode: number;
  message: string;
  data: TData;
};

