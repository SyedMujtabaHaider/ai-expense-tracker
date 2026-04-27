import type { Response } from "express";

import type { AuthenticatedRequest } from "../../types";
import { ApiError } from "../../utils/ApiError";
import { ApiResponse } from "../../utils/ApiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { budgetService } from "./budget.service";
import { requireParam } from "../../utils/params";

export const budgetController = {
  list: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError({ statusCode: 401, message: "Unauthorized." });
    }

    const budgets = await budgetService.list(userId);
    res.status(200).json(new ApiResponse(200, { budgets }, "Budgets."));
  }),

  upsert: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError({ statusCode: 401, message: "Unauthorized." });
    }

    const budget = await budgetService.upsert(userId, req.body);
    res.status(201).json(new ApiResponse(201, { budget }, "Budget saved."));
  }),

  update: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError({ statusCode: 401, message: "Unauthorized." });
    }

    const params = req.validated?.params as { id?: string } | undefined;
    const id = requireParam(params?.id ?? req.params.id, "id");
    const budget = await budgetService.updateById(userId, id, req.body);
    res.status(200).json(new ApiResponse(200, { budget }, "Budget updated."));
  }),
};

