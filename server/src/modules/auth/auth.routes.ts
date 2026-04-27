import { Router } from "express";

import { validate } from "../../middlewares/validate.middleware";
import { requireAuth } from "../../middlewares/auth.middleware";
import { authController } from "./auth.controller";
import { loginSchema, registerSchema } from "./auth.schema";

export const authRoutes = Router();

authRoutes.post("/register", validate(registerSchema), authController.register);
authRoutes.post("/login", validate(loginSchema), authController.login);
authRoutes.post("/refresh-token", authController.refreshToken);
authRoutes.post("/logout", authController.logout);
authRoutes.get("/me", requireAuth, authController.me);

