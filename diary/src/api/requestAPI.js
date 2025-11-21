const BASE_URL = "http://localhost:4000";

export async function requestAPI(path, { method = "GET", data, params } = {}) {
  let url = `${BASE_URL}${path}`;

  if (method.toUpperCase() === "GET" && params) {
    const query = new URLSearchParams(params).toString();
    if (query) url += `?${query}`;
  }

  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body:
      method.toUpperCase() !== "GET" && data
        ? JSON.stringify(data)
        : undefined,
  });

  // 응답 본문을 먼저 확보(텍스트 → JSON 시도)
  const ct = res.headers.get("content-type") || "";
  const raw = await (ct.includes("application/json") ? res.json() : res.text());

  if (!res.ok) {
    const msg =
      typeof raw === "string"
        ? raw
        : raw?.message || raw?.error || `HTTP ${res.status}`;
    throw new Error(msg); // <- 여기서 서버가 보낸 원인(Invalid credentials 등)이 보임
  }

  return raw;  
}
