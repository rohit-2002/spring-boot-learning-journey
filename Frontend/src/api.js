const BASE = import.meta.env.VITE_API_BASE_URL || "";

function getToken() {
  return localStorage.getItem("token");
}

async function request(method, path, { body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const api = {
  login: (body) => request("POST", "/auth/login", { body, auth: false }),
  register: (body) => request("POST", "/auth/register", { body, auth: false }),
  promote: (username) => request("PATCH", `/auth/promote/${username}`),
  getUsers: (page, size, sortBy, direction) =>
    request(
      "GET",
      `/admin/users?page=${page}&size=${size}&sortBy=${sortBy}&direction=${direction}`,
    ),
  deleteUser: (username) => request("DELETE", `/admin/users/${username}`),
  updateUser: (username, body) => request("PUT", `/admin/users/${username}`, { body }),
};
