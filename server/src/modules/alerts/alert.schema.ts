import { z } from "zod";

export const markReadParamsSchema = z.object({
  id: z.string().uuid(),
});

export const deleteAlertParamsSchema = z.object({
  id: z.string().uuid(),
});

