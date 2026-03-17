import api from "./api";

export const reviewApi = {

  // ── General Reviews ────────────────────────────────────────────────────────
  getGeneralReviews: () =>
    api.get("/reviews/general/"),

  createGeneralReview: (text, rating, mention_ids = []) =>
    api.post("/reviews/general/", { text, rating, mention_ids }),

  editGeneralReview: (reviewId, text, rating, mention_ids = []) =>
    api.put(`/reviews/general/${reviewId}/`, { text, rating, mention_ids }),

  deleteGeneralReview: (reviewId) =>
    api.delete(`/reviews/general/${reviewId}/`),

  replyToGeneralReview: (reviewId, text) =>
    api.post(`/reviews/general/${reviewId}/reply/`, { text }),

  editGeneralReply: (reviewId, replyId, text) =>
    api.put(`/reviews/general/${reviewId}/reply/${replyId}/`, { text }),

  deleteGeneralReply: (reviewId, replyId) =>
    api.delete(`/reviews/general/${reviewId}/reply/${replyId}/`),

  // ── Profile Reviews ────────────────────────────────────────────────────────
  getProfileReviews: (userId) =>
    api.get(`/reviews/profile/${userId}/`),

  createProfileReview: (userId, text, rating) =>
    api.post(`/reviews/profile/${userId}/`, { text, rating }),

  editProfileReview: (reviewId, text, rating) =>
    api.put(`/reviews/profile/edit/${reviewId}/`, { text, rating }),

  deleteProfileReview: (reviewId) =>
    api.delete(`/reviews/profile/edit/${reviewId}/`),

  replyToProfileReview: (reviewId, text) =>
    api.post(`/reviews/profile/${reviewId}/reply/`, { text }),

  editProfileReply: (reviewId, text) =>
    api.put(`/reviews/profile/${reviewId}/reply/`, { text }),

  deleteProfileReply: (reviewId) =>
    api.delete(`/reviews/profile/${reviewId}/reply/`),

  // ── Search designers/tailors for mentions ──────────────────────────────────
  searchDesigners: (query) =>
    api.get(`/reviews/search-designers/?q=${encodeURIComponent(query)}`),
};