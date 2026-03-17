import { useState, useEffect } from "react";
import { reviewApi } from "../../review_api";
import { authService } from "../../api";
import { toast } from "react-toastify";

const StarRating = ({ value, onChange, readOnly = false }) => (
  <div style={{ display: "flex", gap: "4px" }}>
    {[1, 2, 3, 4, 5].map((star) => (
      <span
        key={star}
        onClick={() => !readOnly && onChange && onChange(star)}
        style={{
          fontSize: "20px",
          cursor: readOnly ? "default" : "pointer",
          color: star <= value ? "#f59e0b" : "#d1d5db",
          transition: "color 0.15s",
        }}
      >★</span>
    ))}
  </div>
);

const Avatar = ({ name, avatar, size = 36 }) => {
  const initials = name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "?";
  return avatar ? (
    <img src={avatar} alt={name} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover" }} />
  ) : (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: "#1a1a1a", color: "white", flexShrink: 0,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.38, fontWeight: "600",
    }}>{initials}</div>
  );
};

const labelStyle = { display: "block", fontSize: "13px", fontWeight: "600", color: "#374151", marginBottom: "6px" };
const btnStyle = (bg, padding = "10px 20px") => ({
  background: bg, color: "white", border: "none", borderRadius: "8px",
  padding, fontSize: "14px", fontWeight: "600", cursor: "pointer",
});
const smallBtn = {
  background: "none", border: "none", cursor: "pointer",
  fontSize: "13px", fontWeight: "500", padding: "2px 4px",
};

// ─── Review Form ──────────────────────────────────────────────────────────────
const ReviewForm = ({ onSubmit, onCancel, initial = {} }) => {
  const [text, setText] = useState(initial.text || "");
  const [rating, setRating] = useState(initial.rating || 0);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!text.trim()) return toast.error("Review text is required");
    if (!rating) return toast.error("Please select a rating");
    setLoading(true);
    await onSubmit(text, rating);
    setLoading(false);
  };

  return (
    <div style={{ background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: "12px", padding: "20px", marginBottom: "16px" }}>
      <div style={{ marginBottom: "12px" }}>
        <label style={labelStyle}>Rating</label>
        <StarRating value={rating} onChange={setRating} />
      </div>
      <div style={{ marginBottom: "16px" }}>
        <label style={labelStyle}>Your Review</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder="Share your experience with this professional..."
          style={{ width: "100%", padding: "10px 12px", border: "1px solid #e5e7eb", borderRadius: "8px", fontSize: "14px", resize: "vertical", outline: "none", fontFamily: "inherit" }}
        />
      </div>
      <div style={{ display: "flex", gap: "10px" }}>
        <button onClick={handleSubmit} disabled={loading} style={btnStyle("#1a1a1a")}>
          {loading ? "Submitting..." : initial.text ? "Update Review" : "Submit Review"}
        </button>
        {onCancel && <button onClick={onCancel} style={btnStyle("#6b7280")}>Cancel</button>}
      </div>
    </div>
  );
};

// ─── Reply Form ───────────────────────────────────────────────────────────────
const ReplyForm = ({ onSubmit, onCancel, initial = "" }) => {
  const [text, setText] = useState(initial);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setLoading(true);
    await onSubmit(text);
    setLoading(false);
  };

  return (
    <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a reply..."
        onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        style={{ flex: 1, padding: "8px 12px", border: "1px solid #e5e7eb", borderRadius: "8px", fontSize: "13px", outline: "none" }}
      />
      <button onClick={handleSubmit} disabled={loading} style={btnStyle("#1a1a1a", "8px 14px")}>
        {loading ? "..." : initial ? "Update" : "Reply"}
      </button>
      {onCancel && <button onClick={onCancel} style={btnStyle("#6b7280", "8px 14px")}>Cancel</button>}
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
// Usage: <ProfileReviews userId={123} />
export default function ProfileReviews({ userId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingReply, setEditingReply] = useState(null);

  const currentUser = authService.getCurrentUser();
  const isLoggedIn = authService.isAuthenticated();
  const isCustomer = currentUser?.role === "customer";
  const isReviewedUser = currentUser?.id === userId;

  const load = async () => {
    try {
      const res = await reviewApi.getProfileReviews(userId);
      setData(res.data);
    } catch {
      toast.error("Failed to load reviews");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (userId) load(); }, [userId]);

  // Check if current user already submitted a review
  const alreadyReviewed = data?.reviews?.some((r) => r.reviewer_id === currentUser?.id);

  const handleCreate = async (text, rating) => {
    try {
      await reviewApi.createProfileReview(userId, text, rating);
      toast.success("Review submitted!");
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.error || "Failed to submit review");
    }
  };

  const handleEdit = async (reviewId, text, rating) => {
    try {
      await reviewApi.editProfileReview(reviewId, text, rating);
      toast.success("Review updated!");
      setEditingId(null);
      load();
    } catch { toast.error("Failed to update review"); }
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm("Delete this review?")) return;
    try {
      await reviewApi.deleteProfileReview(reviewId);
      toast.success("Review deleted");
      load();
    } catch { toast.error("Failed to delete review"); }
  };

  const handleReply = async (reviewId, text) => {
    try {
      await reviewApi.replyToProfileReview(reviewId, text);
      toast.success("Reply posted!");
      setReplyingTo(null);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.error || "Failed to post reply");
    }
  };

  const handleEditReply = async (reviewId, text) => {
    try {
      await reviewApi.editProfileReply(reviewId, text);
      toast.success("Reply updated!");
      setEditingReply(null);
      load();
    } catch { toast.error("Failed to update reply"); }
  };

  const handleDeleteReply = async (reviewId) => {
    if (!window.confirm("Delete this reply?")) return;
    try {
      await reviewApi.deleteProfileReply(reviewId);
      toast.success("Reply deleted");
      load();
    } catch { toast.error("Failed to delete reply"); }
  };

  if (loading) return <p style={{ color: "#9ca3af", textAlign: "center", padding: "40px" }}>Loading reviews...</p>;

  const reviews = data?.reviews || [];
  const avgRating = data?.average_rating || 0;

  return (
    <div style={{ maxWidth: "760px", margin: "0 auto", padding: "32px 20px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h2 style={{ fontSize: "24px", fontWeight: "800", color: "#1a1a1a", margin: 0 }}>
            Reviews for {data?.reviewed_user?.name}
          </h2>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "6px" }}>
            <StarRating value={Math.round(avgRating)} readOnly />
            <span style={{ fontSize: "14px", color: "#6b7280" }}>
              {avgRating > 0 ? `${avgRating} · ` : ""}{reviews.length} review{reviews.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
        {isLoggedIn && isCustomer && !isReviewedUser && !alreadyReviewed && !showForm && (
          <button onClick={() => setShowForm(true)} style={btnStyle("#1a1a1a")}>+ Write a Review</button>
        )}
      </div>

      {/* Already reviewed notice */}
      {alreadyReviewed && !showForm && (
        <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: "10px", padding: "12px 16px", fontSize: "14px", color: "#1e40af", marginBottom: "16px" }}>
          ✓ You have already reviewed this professional. You can edit your review below.
        </div>
      )}

      {/* Create Form */}
      {showForm && (
        <ReviewForm
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0", color: "#9ca3af" }}>
          <div style={{ fontSize: "48px", marginBottom: "12px" }}>✍️</div>
          <p>No reviews yet for this professional.</p>
        </div>
      ) : (
        reviews.map((review) => (
          <div key={review.id} style={{
            background: "white", border: "1px solid #e5e7eb",
            borderRadius: "14px", padding: "20px", marginBottom: "16px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
          }}>
            {/* Review Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <Avatar name={review.reviewer_name} avatar={review.reviewer_avatar} />
                <div>
                  <div style={{ fontWeight: "700", fontSize: "14px" }}>{review.reviewer_name}</div>
                  <div style={{ fontSize: "12px", color: "#9ca3af" }}>{new Date(review.created_at).toLocaleDateString()}</div>
                </div>
              </div>
              <StarRating value={review.rating} readOnly />
            </div>

            {/* Edit Form or Text */}
            {editingId === review.id ? (
              <ReviewForm
                initial={{ text: review.text, rating: review.rating }}
                onSubmit={(text, rating) => handleEdit(review.id, text, rating)}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <p style={{ color: "#374151", fontSize: "15px", lineHeight: "1.6", margin: "0 0 10px" }}>{review.text}</p>
            )}

            {/* Owner Actions (reviewer can edit/delete) */}
            {review.is_owner && editingId !== review.id && (
              <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
                <button onClick={() => setEditingId(review.id)} style={{ ...smallBtn, color: "#1d4ed8" }}>Edit</button>
                <button onClick={() => handleDelete(review.id)} style={{ ...smallBtn, color: "#ef4444" }}>Delete</button>
              </div>
            )}

            {/* Designer/Tailor Reply */}
            {review.reply ? (
              <div style={{ background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: "10px", padding: "14px", marginTop: "12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                  <span style={{ fontSize: "13px", fontWeight: "700", color: "#1a1a1a" }}>
                    🧵 {data?.reviewed_user?.name} replied
                  </span>
                  <span style={{ fontSize: "12px", color: "#9ca3af" }}>{new Date(review.reply.created_at).toLocaleDateString()}</span>
                </div>
                {editingReply === review.id ? (
                  <ReplyForm
                    initial={review.reply.text}
                    onSubmit={(text) => handleEditReply(review.id, text)}
                    onCancel={() => setEditingReply(null)}
                  />
                ) : (
                  <p style={{ fontSize: "13px", color: "#4b5563", margin: 0 }}>{review.reply.text}</p>
                )}
                {review.reply.is_owner && editingReply !== review.id && (
                  <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
                    <button onClick={() => setEditingReply(review.id)} style={{ ...smallBtn, color: "#1d4ed8" }}>Edit</button>
                    <button onClick={() => handleDeleteReply(review.id)} style={{ ...smallBtn, color: "#ef4444" }}>Delete</button>
                  </div>
                )}
              </div>
            ) : (
              // Only the reviewed professional can reply
              isReviewedUser && isLoggedIn && (
                replyingTo === review.id ? (
                  <ReplyForm
                    onSubmit={(text) => handleReply(review.id, text)}
                    onCancel={() => setReplyingTo(null)}
                  />
                ) : (
                  <button onClick={() => setReplyingTo(review.id)} style={{ ...smallBtn, color: "#6b7280", marginTop: "8px" }}>
                    💬 Reply to this review
                  </button>
                )
              )
            )}
          </div>
        ))
      )}
    </div>
  );
}