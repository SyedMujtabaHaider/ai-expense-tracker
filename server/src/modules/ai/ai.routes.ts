import { Router } from "express";

import { requireAuth } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { aiController } from "./ai.controller.js";
import { parseExpenseSchema } from "./ai.schema.js";

export const aiRoutes = Router();

aiRoutes.use(requireAuth);
aiRoutes.post("/parse-expense", validate(parseExpenseSchema), aiController.parseExpense);

