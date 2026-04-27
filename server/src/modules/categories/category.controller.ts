import type { Response } from "express";

import { asyncHandler } from "../../utils/asyncHandler";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";
import type { AuthenticatedRequest } from "../../types";
import { categoryService } from "./category.service";
import { requireParam } from "../../utils/params";


export const categoryController = {
  list: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError({ statusCode: 401, message: "Unauthorized." });
    }

    const categories = await categoryService.list(userId);
    res.status(200).json(new ApiResponse(200, { categories }, "Categories."));
  }),

  create: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError({ statusCode: 401, message: "Unauthorized." });
    }

    const category = await categoryService.create(userId, req.body);
    res.status(201).json(new ApiResponse(201, { category }, "Category created."));
  }),

  remove: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError({ statusCode: 401, message: "Unauthorized." });
    }

    const params = req.validated?.params as { id?: string } | undefined;
    const id = requireParam(params?.id ?? req.params.id, "id");
    await categoryService.remove(userId, id);
    res.status(200).json(new ApiResponse(200, { ok: true }, "Category deleted."));
  }),
};

