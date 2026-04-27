import { api } from "../../lib/axios";
import type { Alert, ApiResponse } from "../../types";


export const alertService = {
  list: async () => {
    const resp = await api.get<ApiResponse<{ alerts: Alert[] }>>("/alerts");
    return resp.data.data.alerts;
  },
  markRead: async (id: string) => {
    const resp = await api.patch<ApiResponse<{ alert: Alert }>>(`/alerts/${id}/read`, null);
    return resp.data.data.alert;
  },
  remove: async (id: string) => {
    const resp = await api.delete<ApiResponse<{ ok: true }>>(`/alerts/${id}`);
    return resp.data.data.ok;
  },
};

