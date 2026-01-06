import axios from "axios";
import { BOT_CONFIG } from "../config";

export const backend = axios.create({ baseURL: `${BOT_CONFIG.backendUrl}/api` });

export async function createJoinRequest(telegramUserId: string, displayName: string) {
  const { data } = await backend.post("/join-requests", { telegramUserId, displayName });
  return data;
}

export async function listPendingRequests(token: string) {
  const { data } = await backend.get("/admin/join-requests?status=PENDING", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}
