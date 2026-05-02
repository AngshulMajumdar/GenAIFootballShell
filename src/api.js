const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const API_KEY = import.meta.env.VITE_API_KEY || "";

async function apiGet(path) {
  const headers = {};
  if (API_KEY) headers["X-API-Key"] = API_KEY;
  const res = await fetch(`${API_BASE}${path}`, { headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  return res.json();
}

export function getHealth() {
  return apiGet("/health");
}

export function getFilters() {
  return apiGet("/filters");
}

export function getRecommendations(params = {}) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") q.set(k, v);
  });
  return apiGet(`/recommendations?${q.toString()}`);
}

export function getRandomRecommendation() {
  return apiGet("/recommendations/random?detail=true");
}

export function getRecommendation(teamMatchId) {
  return apiGet(`/recommendations/${encodeURIComponent(teamMatchId)}?detail=true`);
}
