import { Router } from "express";

import { requireAuth } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { categoryController } from "./category.controller";
import { createCategorySchema, deleteCategoryParamsSchema } from "./category.schema";


export const categoryRoutes = Router();

categoryRoutes.use(requireAuth);
categoryRoutes.get("/", categoryController.list);
categoryRoutes.post("/", validate(createCategorySchema), categoryController.create);
categoryRoutes.delete(
  "/:id",
  validate(deleteCategoryParamsSchema, "params"),
  categoryController.remove,
);

