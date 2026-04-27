import { z } from "zod";

export const upsertBudgetSchema = z.object({
  limit: z.number().nonnegative(),
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2000).max(3000),
  categoryId: z.string().uuid().optional().nullable(),
});

export const updateBudgetParamsSchema = z.object({
  id: z.string().uuid(),
});

