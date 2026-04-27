import type { Response } from "express";

import type { AuthenticatedRequest } from "../../types";
import { ApiError } from "../../utils/ApiError";
import { ApiResponse } from "../../utils/ApiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { expenseService } from "./expense.service";
import { requireParam } from "../../utils/params";
import type { z } from "zod";
import { listExpensesQuerySchema } from "./expense.schema";


export const expenseController = {
  list: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError({ statusCode: 401, message: "Unauthorized." });
    }

    type Query = z.infer<typeof listExpensesQuerySchema>;
    const query = (req.validated?.query ?? req.query) as unknown as Query;
    const result = await expenseService.list(userId, query);
    res.status(200).json(new ApiResponse(200, { ...result }, "Expenses."));
  }),

  create: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError({ statusCode: 401, message: "Unauthorized." });
    }

    const expense = await expenseService.create(userId, req.body);
    res.status(201).json(new ApiResponse(201, { expense }, "Expense created."));
  }),

  update: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError({ statusCode: 401, message: "Unauthorized." });
    }

    const params = req.validated?.params as { id?: string } | undefined;
    const id = requireParam(params?.id ?? req.params.id, "id");
    const expense = await expenseService.update(userId, id, req.body);
    res.status(200).json(new ApiResponse(200, { expense }, "Expense updated."));
  }),

  remove: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError({ statusCode: 401, message: "Unauthorized." });
    }

    const params = req.validated?.params as { id?: string } | undefined;
    const id = requireParam(params?.id ?? req.params.id, "id");
    await expenseService.remove(userId, id);
    res.status(200).json(new ApiResponse(200, { ok: true }, "Expense deleted."));
  }),
};

