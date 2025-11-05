import { snackbar } from "./snackbar";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;


let isRefreshingToken = false;
let failedQueue: {
  resolve: (value?: any) => void;
  reject: (reason?: any) => void;
}[] = [];
let tokenRefreshedOnce = false;

function processQueue(error: any = null, token: string | null = null) {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
}

async function refreshAccessToken(): Promise<string | null> {
  if (tokenRefreshedOnce) {
    handleLogout("Oturum süresi doldu.");
    return null;
  }
  if (isRefreshingToken) {
    return new Promise((resolve, reject) => {
      failedQueue.push({ resolve, reject });
    });
  }

  isRefreshingToken = true;
  const oldToken = localStorage.getItem("token");

  try {
    const res = await fetch(`${API_BASE_URL}/refreshjwt`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ jwt: oldToken }),
    });

    if (!res.ok) throw new Error("Token yenileme başarısız");

    const data = await res.json();
    const newToken = data.jwt;

    localStorage.setItem("token", newToken);
    tokenRefreshedOnce = true;
    processQueue(null, newToken);
    return newToken;
  } catch (err) {
    processQueue(err, null);
    localStorage.removeItem("token");
    window.location.hash = "#/login";
    return null;
  } finally {
    isRefreshingToken = false;
  }
}

function handleLogout(message: string): null {
  localStorage.removeItem("token");
  snackbar.error(message);
  window.location.hash = "#/login";
  return null;
}

function isAbsoluteUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

export async function authFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  let token = localStorage.getItem("token");

  const isPublicRoute =
    url.includes("/auth/login") || url.includes("/auth/signup");

  if (!token && !isPublicRoute) {
    handleLogout("Giriş yapmanız gerekiyor.")
    return Promise.reject(new Error("Giriş yapmanız gerekiyor."));
  }

  const headers = new Headers(options.headers || {});
  if (token) headers.set("Authorization", `Bearer ${token}`);

  if (options.method === "GET" || !options.method) {
    headers.set("Cache-Control", "no-cache, no-store, must-revalidate");
    headers.set("Pragma", "no-cache");
    headers.set("Expires", "0");
  }

  options.headers = headers;

  const fullUrl = isAbsoluteUrl(url) ? url : `${API_BASE_URL}${url}`;

  try {
    let response = await fetch(fullUrl, options);
    if ((response.status === 401 && !url.includes("/refreshjwt")) || (response.status === 204)) {
      const errorBody = await response.text();
      let errorJson: { message?: string } = {};

      try {
        errorJson = JSON.parse(errorBody);
      } catch {}

      if (
        [
          "Token expired",
          "invalid JWT token",
          "Unauthorized",
          "Access denied.",
        ].includes(errorJson?.message || "")
      ) {
        console.warn("Token süresi dolmuş. Yenileniyor...");
        const newToken = await refreshAccessToken();

        if (newToken) {
          headers.set("Authorization", `Bearer ${newToken}`);
          options.headers = headers;
          return await fetch(fullUrl, options);
        } else {
          handleLogout("Oturum yenilenemedi.")
          return Promise.reject(
            new Error("Oturum yenilenemedi.")
          );
        }
      }
    }

    return response;
  } catch (err) {
    snackbar.error(
      `Ağ hatası: ${err instanceof Error ? err.message : "Bilinmeyen hata"}`
    );
    return Promise.reject(err);
  }
}
