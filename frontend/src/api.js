const API_URL = "http://127.0.0.1:8000";

export async function analyzeFarm(farmData) {
  const response = await fetch(`${API_URL}/analyze`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(farmData),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.detail || "Analysis failed");
  }

  return result;
}