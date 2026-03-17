/**
 * Chat API Service
 * Mirrors the same axios + service pattern as api.jsx
 * Points to chat_service on port 8001
 */

import axios from "axios";

const CHAT_API_BASE = "http://localhost";

const AUTH_API_BASE = "http://localhost"; // your Django server

// Check if token is expired
function isTokenExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

// Get fresh token, auto-refresh if expired
async function getValidToken() {
  let access = localStorage.getItem("accessToken");
  const refresh = localStorage.getItem("refreshToken");

  if (!refresh) {
    window.location.href = "/login";
    return null;
  }

  if (!access || isTokenExpired(access)) {
    const res = await fetch(`${AUTH_API_BASE}/api/auth/token/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });

    if (!res.ok) {
      localStorage.clear();
      window.location.href = "/login";
      return null;
    }

    const data = await res.json();
    localStorage.setItem("accessToken", data.access);
    access = data.access;
  }

  return access;
}

// ─── Axios Instance ───────────────────────────────────────────────────────────

const chatApi = axios.create({
  baseURL: CHAT_API_BASE,
  headers: { "Content-Type": "application/json" },
});

chatApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error),
);

chatApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) window.location.href = "/login";
    return Promise.reject(error);
  },
);

// ─── WebSocket Manager ────────────────────────────────────────────────────────
// Single global socket shared across all components.
// Components register/unregister listeners freely.
// The socket stays alive as long as the page is open.

let socket = null;
let heartbeatInterval = null;
let reconnectTimeout = null;
const listeners = new Set();

const wsManager = {
  // Connect — creates socket if not already open
  connect: async () => {
    if (
      socket &&
      (socket.readyState === WebSocket.OPEN ||
        socket.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    const token = await getValidToken(); // ← now refreshes if expired
    if (!token) return;

    socket = new WebSocket(`ws://localhost/ws?token=${token}`);

    socket.onopen = () => {
      console.log("[WS] Connected");
      // Heartbeat every 30s
      clearInterval(heartbeatInterval);
      heartbeatInterval = setInterval(() => {
        wsManager.send({ type: "heartbeat" });
      }, 30000);
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        // Broadcast to ALL registered listeners
        listeners.forEach((fn) => {
          try {
            fn(data);
          } catch (e) {
            console.error("[WS] Listener error", e);
          }
        });
      } catch (e) {
        console.error("[WS] Parse error", e);
      }
    };

    socket.onclose = (e) => {
      console.log("[WS] Closed:", e.code);

      clearInterval(heartbeatInterval);
      socket = null;

      // ❌ If token expired (backend sends 1008), DO NOT reconnect
      if (e.code === 1008) {
        console.log("Token expired. Please login again.");
        return;
      }

      // ❌ If normal close (logout), do nothing
      if (e.code === 1000) {
        return;
      }

      // ✅ Otherwise reconnect after 3 seconds
      clearTimeout(reconnectTimeout);
      reconnectTimeout = setTimeout(() => wsManager.connect(), 3000);
    };

    socket.onerror = () => {
      socket?.close();
    };
  },

  // Disconnect intentionally (e.g. logout)
  disconnect: () => {
    clearInterval(heartbeatInterval);
    clearTimeout(reconnectTimeout);
    listeners.clear();
    if (socket) {
      socket.close(1000, "logout");
      socket = null;
    }
  },

  // Add a listener — called by components
  addListener: (fn) => {
    listeners.add(fn);
  },

  // Remove a listener — called on component unmount
  removeListener: (fn) => {
    listeners.delete(fn);
  },

  // Send raw data
  send: (data) => {
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(data));
    }
  },

  // Send a chat message
  sendMessage: (toUserId, content) => {
    wsManager.send({ type: "message", to: Number(toUserId), content });
  },

  // Send typing indicator
  sendTyping: (toUserId) => {
    wsManager.send({ type: "typing", to: Number(toUserId) });
  },

  // Mark messages from a user as read
  markRead: (fromUserId) => {
    wsManager.send({ type: "read", from_user: Number(fromUserId) });
  },

  // Delete a message
  deleteMessage: (messageId, forEveryone = false) => {
    wsManager.send({
      type: "delete_message",
      message_id: messageId,
      for_everyone: forEveryone,
    });
  },

  isConnected: () => socket?.readyState === WebSocket.OPEN,
};

export { wsManager };

// ─── Chat REST Service ────────────────────────────────────────────────────────

export const chatService = {
  getHistory: async (otherUserId, currentUserId, limit = 50) => {
    try {
      const res = await chatApi.get(
        `/chat/history/${otherUserId}?current_user_id=${currentUserId}&limit=${limit}`,
      );
      return { success: true, data: res.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { message: "Failed to load messages" },
      };
    }
  },

  getConversations: async (userId) => {
    try {
      const res = await chatApi.get(`/chat/conversations/${userId}`);
      return { success: true, data: res.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || {
          message: "Failed to load conversations",
        },
      };
    }
  },

 

  getAvailableUsers: async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const role = user?.role || "";
      const res = await chatApi.get(
        `/users/available?current_user_role=${encodeURIComponent(role)}`,
      );
      return { success: true, data: res.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { message: "Failed to load users" },
      };
    }
  },

  deleteMessage: async (
    messageId,
    currentUserId,
    deleteForEveryone = false,
  ) => {
    try {
      const res = await chatApi.delete(
        `/chat/message/${messageId}?current_user_id=${currentUserId}&delete_for_everyone=${deleteForEveryone}`,
      );
      return { success: true, data: res.data };
    } catch (error) {
      return { success: false, error: error.response?.data };
    }
  },
};

export const askAI = async (question) => {
  const res = await chatApi.post("/chat/ask", { question });
  return res.data;
};

export default chatApi;
