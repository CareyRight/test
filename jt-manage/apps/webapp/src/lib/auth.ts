import { api, setAuthToken } from "./api";
import { getInitData } from "./telegram";

export async function loginWithTelegram() {
  const initData = getInitData();
  const { data } = await api.post("/auth/telegram", { initData });
  if (data?.token) setAuthToken(data.token);
  return data;
}
