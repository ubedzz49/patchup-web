// thin fetch wrapper: same-origin /api (Caddy -> gateway), bearer token from local storage
export const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api";
const KEY = "patchup.token";

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

export const tokenStore = {
  get: () => (typeof window === "undefined" ? null : safe(() => localStorage.getItem(KEY))),
  set: (t: string | null) => safe(() => (t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY))),
};
function safe<T>(fn: () => T): T | null {
  try {
    return fn();
  } catch {
    return null;
  }
}

const FRIENDLY: Record<string, string> = {
  upstream_unreachable: "We couldn't reach our servers. Please try again.",
  internal_error: "Something went wrong on our side. Please try again.",
  invalid_request: "Some details are missing or not valid.",
};

export async function api<T = any>(path: string, init: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (init.body !== undefined) headers["content-type"] = "application/json";
  const t = tokenStore.get();
  if (t && init.auth !== false) headers.authorization = `Bearer ${t}`;
  const res = await fetch(`${API}${path}`, { method: init.method ?? (init.body !== undefined ? "POST" : "GET"), headers, body: init.body !== undefined ? JSON.stringify(init.body) : undefined });
  const text = await res.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }
  if (!res.ok) {
    if (res.status === 401 && t && init.auth !== false && !path.startsWith("/auth")) {
      tokenStore.set(null);
      if (typeof window !== "undefined") window.location.href = "/login";
    }
    const code = data.error ?? "error";
    throw new ApiError(res.status, code, FRIENDLY[code] ?? data.message ?? "Something went wrong");
  }
  return data as T;
}

export async function putFile(url: string, file: Blob, contentType: string) {
  const res = await fetch(url, { method: "PUT", body: file, headers: { "content-type": contentType } });
  if (!res.ok) throw new ApiError(res.status, "upload_failed", "The upload did not go through. Please try again.");
}
