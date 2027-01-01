const BASE_URL = "https://campuscycle-ids-back.vercel.app";

async function request(path, body) {
  const res = await fetch(`${BASE_URL}${path}`, body && {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Request error: ${res.status}`);
  return res.json();
}

export async function fetchSummary(filters = {}) {
  const params = new URLSearchParams();
  ["season", "weather", "workingday", "start_date", "end_date"].forEach((k) => filters[k] && params.set(k, filters[k]));
  const data = await request(`/summary?${params}`);
  const series = data.hourly.map((h) => ({ label: `${h.hour}:00`, rentals: h.average }));
  return {
    kpis: {
      total_rentals: data.total_rentals,
      avg_per_hour: data.average_per_hour,
      peak_period: data.peak_hour === null ? null : `${data.peak_hour}:00`,
      date_range: data.date_range,
    },
    series,
    records: data.records,
    monthly: data.monthly,
    day_type: data.day_type,
    weather_impact: data.weather_impact,
    heatmap: data.heatmap,
  };
}

export function predictDemand(p) {
  return request("/predict", {
    when: `${p.date}T${String(p.hr).padStart(2, "0")}:00:00`,
    weather: p.weather,
    temp: p.temp,
    humidity: p.hum,
    windspeed: 10,
    holiday: p.holiday,
  });
}

export async function askAssistant(question) {
  const data = await request("/chat", { question });
  return { ...data, sources: data.sources.map((s) => ({ title: s })) };
}

export function fetchMetrics() {
  return request("/metrics");
}
