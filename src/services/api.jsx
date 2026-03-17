

import axios from "axios";

const API_BASE_URL = "http://localhost/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

const apiMultipart = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "multipart/form-data" },
});

// ── Attach access token to every request ─────────────────────────────────────
[api, apiMultipart].forEach((instance) => {
  instance.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem("accessToken");
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    },
    (error) => Promise.reject(error),
  );
});

// ── Auto-refresh on 401 ───────────────────────────────────────────────────────
const PUBLIC_PATHS = ["/login", "/register", "/verify-email", "/forgot-password"];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      originalRequest.url === "/auth/token/refresh/" ||
      originalRequest._retry
    ) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      if (!PUBLIC_PATHS.includes(window.location.pathname)) {
        window.location.href = "/login";
      }
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem("refreshToken");
        if (!refreshToken) throw new Error("No refresh token");

        const response = await api.post("/auth/token/refresh/", {
          refresh: refreshToken,
        });
        const { access, refresh } = response.data;
        localStorage.setItem("accessToken", access);
        if (refresh) localStorage.setItem("refreshToken", refresh);

        originalRequest.headers.Authorization = `Bearer ${access}`;
        return api(originalRequest);
      } catch {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");
        if (!PUBLIC_PATHS.includes(window.location.pathname)) {
          window.location.href = "/login";
        }
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  },
);

// ─────────────────────────────────────────────────────────────────────────────
export const authService = {
  // ── Registration ────────────────────────────────────────────────────────────
  register: async (userData) => {
    try {
      const isFormData = userData instanceof FormData;
      const axiosInstance = isFormData ? apiMultipart : api;
      const response = await axiosInstance.post("/auth/register/", userData);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { message: "Registration failed" },
      };
    }
  },

  // ── Email OTP Verification (registration & password reset) ──────────────────
  verifyEmail: async (email, otp, purpose = "email_verification") => {
    try {
      const response = await api.post("/auth/verify-email/", {
        email,
        otp,
        purpose,
      });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { message: "Verification failed" },
      };
    }
  },

  // ── Resend Email OTP ─────────────────────────────────────────────────────────
  resendOTP: async (email, purpose = "email_verification") => {
    try {
      const response = await api.post("/auth/resend-otp/", { email, purpose });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { message: "Failed to resend OTP" },
      };
    }
  },

  // ── Login (step 1) ───────────────────────────────────────────────────────────
  // Returns { success, requires_2fa, two_fa_method, data }
  // If requires_2fa → frontend navigates to /verify-2fa with state
  login: async (email, password) => {
    try {
      const response = await api.post("/auth/login/", { email, password });

      if (response.data.requires_2fa) {
        return {
          success: true,
          requires_2fa: true,
          two_fa_method: response.data.two_fa_method, // 'totp' or 'sms'
          data: response.data,
        };
      }

      const { tokens, user } = response.data;
      localStorage.setItem("accessToken", tokens.access);
      localStorage.setItem("refreshToken", tokens.refresh);
      localStorage.setItem("user", JSON.stringify(user));

      return { success: true, requires_2fa: false, data: { user, tokens } };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { message: "Login failed" },
      };
    }
  },

  // ── Login 2FA (step 2) ───────────────────────────────────────────────────────
  // Works for both TOTP and SMS — backend handles both the same way
  verify2FA: async (email, code) => {
    try {
      const response = await api.post("/auth/verify-2fa/", { email, code });
      const { tokens, user } = response.data;

      localStorage.setItem("accessToken", tokens.access);
      localStorage.setItem("refreshToken", tokens.refresh);
      localStorage.setItem("user", JSON.stringify(user));

      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { message: "2FA verification failed" },
      };
    }
  },

  // ── 2FA Setup ────────────────────────────────────────────────────────────────
  // method: 'totp' or 'sms'
  // phone: required only for sms, optional if already on account
  setup2FA: async (method, phone = null) => {
    try {
      const payload = { method };
      if (phone) payload.phone = phone;
      const response = await api.post("/auth/2fa/setup/", payload);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { message: "2FA setup failed" },
      };
    }
  },

  // ── 2FA Confirm Setup ────────────────────────────────────────────────────────
  // Verifies first code → activates 2FA on account
  confirm2FA: async (code) => {
    try {
      const response = await api.post("/auth/2fa/confirm/", { code });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { message: "2FA confirmation failed" },
      };
    }
  },

  // ── 2FA Disable ──────────────────────────────────────────────────────────────
  disable2FA: async (password) => {
    try {
      const response = await api.post("/auth/2fa/disable/", { password });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { message: "Failed to disable 2FA" },
      };
    }
  },

  // ── Logout ───────────────────────────────────────────────────────────────────
  logout: async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) {
        await api.post("/auth/logout/", { refresh: refreshToken });
      }
    } catch (_) {
      // ignore — clear anyway
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
    }
    return { success: true };
  },

  // ── Profile ──────────────────────────────────────────────────────────────────
  getProfile: async () => {
    try {
      const response = await api.get("/auth/profile/");
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { message: "Failed to get profile" },
      };
    }
  },

  // ── Change Password ──────────────────────────────────────────────────────────
  changePassword: async (oldPassword, newPassword, newPasswordConfirm) => {
    try {
      const response = await api.post("/auth/change-password/", {
        old_password: oldPassword,
        new_password: newPassword,
        new_password_confirm: newPasswordConfirm,
      });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data || { message: "Failed to change password" },
      };
    }
  },

  // ── Forgot / Reset Password ──────────────────────────────────────────────────
  forgotPassword: async (email) => {
    try {
      const response = await api.post("/auth/forgot-password/", { email });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data || { message: "Failed to send reset code" },
      };
    }
  },

  resetPassword: async (email, otp, newPassword, newPasswordConfirm) => {
    try {
      const response = await api.post("/auth/reset-password/", {
        email,
        otp,
        new_password: newPassword,
        new_password_confirm: newPasswordConfirm,
      });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { message: "Password reset failed" },
      };
    }
  },

  // ── Google OAuth ─────────────────────────────────────────────────────────────
  googleLogin: async (token, role = "customer") => {
    try {
      const response = await api.post("/auth/google/", { token, role });
      const { tokens, user, is_new_user } = response.data;
      localStorage.setItem("accessToken", tokens.access);
      localStorage.setItem("refreshToken", tokens.refresh);
      localStorage.setItem("user", JSON.stringify(user));
      return { success: true, data: { user, tokens, is_new_user } };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { message: "Google login failed" },
      };
    }
  },

  // ── Token Refresh ────────────────────────────────────────────────────────────
  refreshToken: async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      if (!refreshToken) throw new Error("No refresh token");
      const response = await api.post("/auth/token/refresh/", {
        refresh: refreshToken,
      });
      const { access, refresh } = response.data;
      localStorage.setItem("accessToken", access);
      if (refresh) localStorage.setItem("refreshToken", refresh);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || { message: "Failed to refresh token" },
      };
    }
  },

  // ── Helpers ──────────────────────────────────────────────────────────────────
  isAuthenticated: () => !!localStorage.getItem("accessToken"),

  getCurrentUser: () => {
    try {
      const userStr = localStorage.getItem("user");
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },
};

export default api;

