export function saveToken(token) {
  localStorage.setItem("token", token);
}

export function clearToken() {
  localStorage.removeItem("token");
}

export function getToken() {
  return localStorage.getItem("token");
}

function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  return atob(padded);
}

export function parseToken(token) {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(decodeBase64Url(payload));
  } catch {
    return null;
  }
}

export function getCurrentUser() {
  const token = getToken();
  if (!token) return null;
  const payload = parseToken(token);
  if (!payload || Date.now() / 1000 > payload.exp) {
    clearToken();
    return null;
  }
  return { username: payload.sub, role: payload.role };
}
