import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";

import { env } from "./config/env";
import { apiRateLimiter } from "./middlewares/rateLimiter";
import { errorMiddleware } from "./middlewares/error.middleware";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { expenseRoutes } from "./modules/expenses/expense.routes.js";
import { categoryRoutes } from "./modules/categories/category.routes.js";
import { budgetRoutes } from "./modules/budgets/budget.routes.js";
import { alertRoutes } from "./modules/alerts/alert.routes.js";
import { aiRoutes } from "./modules/ai/ai.routes";
import { dashboardRoutes } from "./modules/dashboard/dashboard.routes.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  
  const corsMiddleware = cors({
    origin: true,
    credentials: true,
    optionsSuccessStatus: 204,
  });

  app.use(corsMiddleware);
  app.use(cookieParser());
  app.use(express.json({ limit: "1mb" }));
  app.use(apiRateLimiter);

  app.get("/api/health", (_req, res) => res.json({ ok: true }));

  app.use("/api/auth", authRoutes);
  app.use("/api/expenses", expenseRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/budgets", budgetRoutes);
  app.use("/api/alerts", alertRoutes);
  app.use("/api/ai", aiRoutes);
  app.use("/api/dashboard", dashboardRoutes);

  app.use(errorMiddleware);
  return app;
}

