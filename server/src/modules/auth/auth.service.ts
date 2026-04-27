import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";

import { prisma } from "../../config/db";
import { env } from "../../config/env";
import { ApiError } from "../../utils/ApiError";

type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

type PublicUser = {
  id: string;
  name: string;
  email: string;
  aiModel: string | null;
  aiSystemPrompt: string | null;
};

function toPublicUser(user: {
  id: string;
  name: string;
  email: string;
  aiModel: string | null;
  aiSystemPrompt: string | null;
}): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    aiModel: user.aiModel,
    aiSystemPrompt: user.aiSystemPrompt,
  };
}

function signAccessToken(userId: string): string {
  const expiresIn = env.JWT_EXPIRES_IN as SignOptions["expiresIn"];
  return jwt.sign({ userId }, env.JWT_SECRET, { expiresIn });
}

function signRefreshToken(userId: string): string {
  const expiresIn = env.JWT_REFRESH_EXPIRES_IN as SignOptions["expiresIn"];
  return jwt.sign({ userId }, env.JWT_REFRESH_SECRET, { expiresIn });
}

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function parseRefreshExpiry(expiresIn: string): Date {
  const now = new Date();
  const match = /^(\d+)([dhm])$/.exec(expiresIn);
  if (!match) {
    return addDays(now, 7);
  }
  const amount = Number(match[1]);
  const unit = match[2];
  if (unit === "d") {
    return addDays(now, amount);
  }
  if (unit === "h") {
    return new Date(now.getTime() + amount * 60 * 60 * 1000);
  }
  return new Date(now.getTime() + amount * 60 * 1000);
}

async function issueTokens(userId: string): Promise<AuthTokens> {
  const accessToken = signAccessToken(userId);
  const refreshToken = signRefreshToken(userId);
  const refreshTokenHash = hashToken(refreshToken);
  const expiresAt = parseRefreshExpiry(env.JWT_REFRESH_EXPIRES_IN);

  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: refreshTokenHash,
      expiresAt,
    },
  });

  return { accessToken, refreshToken };
}


export const authService = {
  register: async (payload: { name: string; email: string; password: string }) => {
    const existing = await prisma.user.findUnique({ where: { email: payload.email } });
    if (existing) {
      throw new ApiError({ statusCode: 409, message: "Email is already registered." });
    }

    const passwordHash = await bcrypt.hash(payload.password, 12);
    const user = await prisma.user.create({
      data: { name: payload.name, email: payload.email, password: passwordHash },
      select: { id: true, name: true, email: true, aiModel: true, aiSystemPrompt: true },
    });

    const tokens = await issueTokens(user.id);
    return { user: toPublicUser(user), ...tokens };
  },

  login: async (payload: { email: string; password: string }) => {
    const user = await prisma.user.findUnique({
      where: { email: payload.email },
      select: { id: true, name: true, email: true, password: true, aiModel: true, aiSystemPrompt: true },
    });

    if (!user) {
      throw new ApiError({ statusCode: 401, message: "Invalid email or password." });
    }

    const ok = await bcrypt.compare(payload.password, user.password);
    if (!ok) {
      throw new ApiError({ statusCode: 401, message: "Invalid email or password." });
    }

    const tokens = await issueTokens(user.id);
    const publicUser = toPublicUser({
      id: user.id,
      name: user.name,
      email: user.email,
      aiModel: user.aiModel,
      aiSystemPrompt: user.aiSystemPrompt,
    });
    return { user: publicUser, ...tokens };
  },

  refresh: async (refreshToken: string) => {
    let payload: { userId?: string } = {};
    try {
      payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as { userId?: string };
    } catch {
      throw new ApiError({ statusCode: 401, message: "Invalid refresh token." });
    }

    const userId = payload.userId;
    if (!userId) {
      throw new ApiError({ statusCode: 401, message: "Invalid refresh token payload." });
    }

    const tokenHash = hashToken(refreshToken);
    const record = await prisma.refreshToken.findFirst({
      where: { userId, tokenHash, revokedAt: null, expiresAt: { gt: new Date() } },
      select: { id: true },
    });

    if (!record) {
      throw new ApiError({ statusCode: 401, message: "Refresh token not recognized." });
    }

    await prisma.refreshToken.update({ where: { id: record.id }, data: { revokedAt: new Date() } });
    const tokens = await issueTokens(userId);
    return { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken };
  },

  me: async (userId: string) => {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, aiModel: true, aiSystemPrompt: true },
    });
    if (!user) {
      throw new ApiError({ statusCode: 404, message: "User not found." });
    }
    return toPublicUser(user);
  },

  logout: async (refreshToken: string | null) => {
    if (!refreshToken) {
      return;
    }
    const tokenHash = hashToken(refreshToken);
    await prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  },
};

