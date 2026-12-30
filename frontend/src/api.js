const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
function buildQuery(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      params.set(key, String(value));
    }
  });
  return params.toString();
}

export async function fetchSummary(filters = {}) {
  const qs = buildQuery(filters);
  const res = await fetch(`${BASE_URL}/analytics/summary${qs ? `?${qs}` : ""}`);
  if (!res.ok) throw new Error(`Summary error: ${res.status}`);
  return res.json();
}

export async function predictDemand(payload) {
  const res = await fetch(`${BASE_URL}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Predict error: ${res.status}`);
  return res.json();
}

export async function askAssistant(question) {
  const res = await fetch(`${BASE_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  if (!res.ok) throw new Error(`Chat error: ${res.status}`);
  return res.json();
}
