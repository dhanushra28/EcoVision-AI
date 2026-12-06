const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
).replace(/\/$/, "");

export function getApiBaseUrl() {
  return API_BASE_URL;
}

export async function fetchHealthStatus() {
  const startedAt = performance.now();
  const response = await fetch(`${API_BASE_URL}/api/health`, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Health check failed with HTTP ${response.status}`);
  }

  const data = await response.json();
  const latencyMs = Math.round(performance.now() - startedAt);
  return { data, latencyMs };
}

export async function predictWasteImage(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/api/predict`, {
    method: "POST",
    body: formData,
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      payload?.detail || `Classification failed with HTTP ${response.status}`
    );
  }
  return payload;
}

export async function fetchResearchArtifact(filename) {
  const response = await fetch(`/ml-artifacts/${filename}`, {
    method: "GET",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Artifact ${filename} unavailable (HTTP ${response.status})`);
  }
  return response.json();
}
