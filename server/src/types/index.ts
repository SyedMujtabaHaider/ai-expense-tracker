import type { Request } from "express";

export type JwtUser = {
  userId: string;
};

export type Validated = {
  body?: unknown;
  query?: unknown;
  params?: unknown;
};

export type AuthenticatedRequest = Request & {
  user?: JwtUser;
  validated?: Validated;
};

