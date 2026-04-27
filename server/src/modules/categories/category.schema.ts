import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().min(1).max(60),
  icon: z.string().min(1).max(40).optional(),
});

export const deleteCategoryParamsSchema = z.object({
  id: z.string().uuid(),
});

