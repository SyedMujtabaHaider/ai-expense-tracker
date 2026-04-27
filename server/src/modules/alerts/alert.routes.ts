import { Router } from "express";

import { requireAuth } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { alertController } from "./alert.controller";
import { deleteAlertParamsSchema, markReadParamsSchema } from "./alert.schema";

export const alertRoutes = Router();

alertRoutes.use(requireAuth);
alertRoutes.get("/", alertController.list);
alertRoutes.patch("/:id/read", validate(markReadParamsSchema, "params"), alertController.markRead);
alertRoutes.delete("/:id", validate(deleteAlertParamsSchema, "params"), alertController.remove);

