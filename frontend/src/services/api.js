// All calls go to the Express backend (proxied by Vite from /api to :5000).

// In production set VITE_API_URL to the deployed backend, e.g. https://travelmate-api.onrender.com/api
const BASE = import.meta.env.VITE_API_URL || "/api";
export const TOKEN_KEY = "travelmate_token";

async function request(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "Request failed");
  }
  return res.status === 204 ? null : res.json();
}

export const getDestinations = () => request("/destinations");
export const getTrips = () => request("/trips");
export const saveTrip = (trip) => request("/trips", { method: "POST", body: JSON.stringify(trip) });
export const deleteTrip = (id) => request(`/trips/${id}`, { method: "DELETE" });
export const generateItinerary = (input) =>
  request("/itinerary", { method: "POST", body: JSON.stringify(input) });

export const getWeather = (destination, days) =>
  request(`/weather?destination=${encodeURIComponent(destination)}&days=${days}`);

export const register = (data) => request("/auth/register", { method: "POST", body: JSON.stringify(data) });
export const login = (data) => request("/auth/login", { method: "POST", body: JSON.stringify(data) });
export const getMe = () => request("/auth/me");
// AI Travel Chatbot
export const sendChatMessage = (message, history = [], sessionId = null) =>
  request("/chat", {
    method: "POST",
    body: JSON.stringify({ message, history, sessionId }),
  });

  // Chat history APIs
export const getChatSessions = () =>
  request("/chat-history");

export const getChatMessages = (sessionId) =>
  request(`/chat-history/${sessionId}`);

export const deleteChatSession = (sessionId) =>
  request(`/chat-history/${sessionId}`, {
    method: "DELETE",
  });
  export const estimateTripCost = (input) =>
  request("/cost-estimate", {
    method: "POST",
    body: JSON.stringify(input),
  });
  