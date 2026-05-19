function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("devApiUrl");
    if (stored) return stored;
  }
  if (process.env.NODE_ENV === "development") {
    return process.env.NEXT_PUBLIC_TESTING_API_URL || "http://localhost:3400/api";
  }
  return process.env.NEXT_PUBLIC_API_URL || "http://localhost:3400/api";
}

export async function fetchApi(
  endpoint: string,
  options: RequestInit = {},
): Promise<Response> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("authToken") : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("authToken");
        localStorage.removeItem("currentUser");
        window.location.href = "/login";
      }
    }

    let bodyText = "";
    try {
      bodyText = await response.text();
    } catch {}

    throw new Error(
      `API Error: ${response.status} ${response.statusText} — ${options.method || "GET"} ${endpoint}${bodyText ? ` — ${bodyText.slice(0, 200)}` : ""}`,
    );
  }

  return response;
}