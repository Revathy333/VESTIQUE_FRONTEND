import axios from "axios";

const API_BASE_URL = "http://localhost/api";

const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const postsService = {
  getFeed: async () => {
    try {
      const res = await api.get("/posts/");
      return { success: true, data: res.data };
    } catch (e) {
      return { success: false, error: e.response?.data };
    }
  },

  
  getPresignedUrls: async (files) => {
    try {
      const res = await api.post("/posts/presigned-url/", { files });
      return { success: true, data: res.data };
    } catch (e) {
      return { success: false, error: e.response?.data };
    }
  },

  createPost: async (body) => {
    try {
      const res = await api.post("/posts/", body);
      return { success: true, data: res.data };
    } catch (e) {
      return { success: false, error: e.response?.data };
    }
  },

  deletePost: async (postId) => {
    try {
      const res = await api.delete(`/posts/${postId}/`);
      return { success: true, data: res.data };
    } catch (e) {
      return { success: false, error: e.response?.data };
    }
  },

  editPost: async (postId, caption, description) => {
    try {
      const res = await api.patch(`/posts/${postId}/`, { caption, description });
      return { success: true, data: res.data };
    } catch (e) {
      return { success: false, error: e.response?.data };
    }
  },

  toggleLike: async (postId) => {
    try {
      const res = await api.post(`/posts/${postId}/like/`);
      return { success: true, data: res.data };
    } catch (e) {
      return { success: false, error: e.response?.data };
    }
  },

  addComment: async (postId, text) => {
    try {
      const res = await api.post(`/posts/${postId}/comments/`, { text });
      return { success: true, data: res.data };
    } catch (e) {
      return { success: false, error: e.response?.data };
    }
  },

  deleteComment: async (postId, commentId) => {
    try {
      const res = await api.delete(`/posts/${postId}/comments/`, {
        data: { comment_id: commentId },
      });
      return { success: true, data: res.data };
    } catch (e) {
      return { success: false, error: e.response?.data };
    }
  },
};
