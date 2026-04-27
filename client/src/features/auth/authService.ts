import { api } from "../../lib/axios";
import type { ApiResponse, User } from "../../types";

export type LoginResponse = {
  user: User;
  accessToken: string;
};

export type RegisterResponse = {
  user: User;
  accessToken: string;
};


export const authService = {
  register: async (payload: { name: string; email: string; password: string }) => {
    const resp = await api.post<ApiResponse<RegisterResponse>>("/auth/register", payload);
    return resp.data.data;
  },
  login: async (payload: { email: string; password: string }) => {
    const resp = await api.post<ApiResponse<LoginResponse>>("/auth/login", payload);
    return resp.data.data;
  },
  me: async () => {
    const resp = await api.get<ApiResponse<{ user: User }>>("/auth/me");
    return resp.data.data.user;
  },
  logout: async () => {
    await api.post<ApiResponse<{ ok: true }>>("/auth/logout", null);
  },
};

