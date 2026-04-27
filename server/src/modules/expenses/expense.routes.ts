import { Router } from "express";

import { requireAuth } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { expenseController } from "./expense.controller";
import {
  createExpenseSchema,
  expenseIdParamsSchema,
  listExpensesQuerySchema,
  updateExpenseSchema,
} from "./expense.schema";

export const expenseRoutes = Router();

expenseRoutes.use(requireAuth);
expenseRoutes.get("/", validate(listExpensesQuerySchema, "query"), expenseController.list);
expenseRoutes.post("/", validate(createExpenseSchema), expenseController.create);
expenseRoutes.put(
  "/:id",
  validate(expenseIdParamsSchema, "params"),
  validate(updateExpenseSchema),
  expenseController.update,
);
expenseRoutes.delete(
  "/:id",
  validate(expenseIdParamsSchema, "params"),
  expenseController.remove,
);

