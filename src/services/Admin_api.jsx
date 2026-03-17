/**
 * Admin API Service
 * Mirrors the same axios pattern as api.jsx but for /api/admin/ endpoints.
 * Uses separate localStorage keys: admin_accessToken, admin_refreshToken, admin_user
 */

import axios from "axios";

const ADMIN_API_BASE = "http://localhost/api/admin";

const adminApi = axios.create({
  baseURL: ADMIN_API_BASE,
  headers: { "Content-Type": "application/json" },
});

// Attach admin token to every request
adminApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("admin_accessToken");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Auto-logout on 401
adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      adminService.logout();
      if (window.location.pathname !== "/admin-panel") {
        window.location.href = "/admin-panel";
      }
    }
    return Promise.reject(error);
  }
);

// ─── Admin Service ────────────────────────────────────────────────────────────

export const adminService = {
  // ── Auth ──────────────────────────────────────────────────────────────────

  login: async (email, password) => {
    try {
      const res = await adminApi.post("/login/", { email, password });
      const { tokens, admin } = res.data;
      localStorage.setItem("admin_accessToken", tokens.access);
      localStorage.setItem("admin_refreshToken", tokens.refresh);
      localStorage.setItem("admin_user", JSON.stringify(admin));
      return { success: true, data: res.data };
    } catch (error) {
      return { success: false, error: error.response?.data || { error: "Login failed" } };
    }
  },

  logout: () => {
    localStorage.removeItem("admin_accessToken");
    localStorage.removeItem("admin_refreshToken");
    localStorage.removeItem("admin_user");
  },

  isAuthenticated: () => !!localStorage.getItem("admin_accessToken"),

  getCurrentAdmin: () => {
    try {
      const s = localStorage.getItem("admin_user");
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  },

  // ── Dashboard ─────────────────────────────────────────────────────────────

  getStats: async () => {
    try {
      const res = await adminApi.get("/stats/");
      return { success: true, data: res.data };
    } catch (error) {
      return { success: false, error: error.response?.data || { error: "Failed to load stats" } };
    }
  },

  // ── Users ─────────────────────────────────────────────────────────────────

  getUsers: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.role)         params.set("role", filters.role);
      if (filters.status)       params.set("status", filters.status);
      if (filters.verification) params.set("verification", filters.verification);
      if (filters.search)       params.set("search", filters.search);
      const res = await adminApi.get(`/users/?${params}`);
      return { success: true, data: res.data };
    } catch (error) {
      return { success: false, error: error.response?.data || { error: "Failed to load users" } };
    }
  },

  getUserDetail: async (userId) => {
    try {
      const res = await adminApi.get(`/users/${userId}/`);
      return { success: true, data: res.data };
    } catch (error) {
      return { success: false, error: error.response?.data || { error: "Failed to load user" } };
    }
  },

  deleteUser: async (userId) => {
    try {
      const res = await adminApi.delete(`/users/${userId}/`);
      return { success: true, data: res.data };
    } catch (error) {
      return { success: false, error: error.response?.data || { error: "Failed to delete user" } };
    }
  },

  toggleUserStatus: async (userId, isActive) => {
    try {
      const res = await adminApi.post(`/users/${userId}/toggle-status/`, { is_active: isActive });
      return { success: true, data: res.data };
    } catch (error) {
      return { success: false, error: error.response?.data || { error: "Failed to update user" } };
    }
  },

  // ── Verifications ─────────────────────────────────────────────────────────

  verifyUser: async (userId, action, notes = "") => {
    try {
      const res = await adminApi.post(`/users/${userId}/verify/`, { action, notes });
      return { success: true, data: res.data };
    } catch (error) {
      return { success: false, error: error.response?.data || { error: "Failed to update verification" } };
    }
  },

  // ── Admin Accounts ────────────────────────────────────────────────────────

  getAdmins: async () => {
    try {
      const res = await adminApi.get("/admins/");
      return { success: true, data: res.data };
    } catch (error) {
      return { success: false, error: error.response?.data || { error: "Failed to load admins" } };
    }
  },

  createAdmin: async (adminData) => {
    try {
      const res = await adminApi.post("/admins/create/", adminData);
      return { success: true, data: res.data };
    } catch (error) {
      return { success: false, error: error.response?.data || { error: "Failed to create admin" } };
    }
  },

  deleteAdmin: async (adminId) => {
    try {
      const res = await adminApi.delete(`/admins/${adminId}/`);
      return { success: true, data: res.data };
    } catch (error) {
      return { success: false, error: error.response?.data || { error: "Failed to delete admin" } };
    }
  },
};

export default adminApi;
