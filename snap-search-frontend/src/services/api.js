import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000", // your FastAPI backend
});

// ============================================================
// 
// ============================================================
export const scanImage = (formData) =>
  API.post("/scan", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

// ============================================================
// 🆕 NEW: AI CHAT FUNCTION
// ============================================================

export async function chatWithStellaAPI(messages, systemPrompt) {
  const response = await fetch("http://127.0.0.1:8000/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages,
    }),
  });

  if (!response.ok) {
    throw new Error("AI API call failed");
  }

  return response.json();
}