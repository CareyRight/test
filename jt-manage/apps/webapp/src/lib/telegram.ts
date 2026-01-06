import WebApp from "@twa-dev/sdk";

export function getInitData() {
  return WebApp.initData || "";
}

export function expand() {
  WebApp.expand();
}
