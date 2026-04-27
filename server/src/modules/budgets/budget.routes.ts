import { Router } from "express";
import { z } from "zod";

import { requireAuth } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { budgetController } from "./budget.controller";
import { updateBudgetParamsSchema, upsertBudgetSchema } from "./budget.schema";


export const budgetRoutes = Router();

budgetRoutes.use(requireAuth);
budgetRoutes.get("/", budgetController.list);
budgetRoutes.post("/", validate(upsertBudgetSchema), budgetController.upsert);
budgetRoutes.put(
  "/:id",
  validate(updateBudgetParamsSchema, "params"),
  validate(z.object({ limit: z.number().nonnegative() })),
  budgetController.update,
);

