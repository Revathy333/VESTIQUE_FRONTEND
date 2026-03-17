import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { reviewApi } from "../../review_api.jsx";
import { toast } from "react-toastify";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getUser = () => {
  try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
};
const isLoggedIn = () => !!localStorage.getItem("accessToken");
const getUserRole = () => getUser()?.role || getUser()?.user_type || "";
const isProfessional = () => ["designer", "tailor"].includes(getUserRole().toLowerCase());

// ─── Star Rating ──────────────────────────────────────────────────────────────
const StarRating = ({ value, onChange, readOnly = false }) => (
  <div style={{ display: "flex", gap: "4px" }}>
    {[1, 2, 3, 4, 5].map((star) => (
      <span key={star} onClick={() => !readOnly && onChange?.(star)} style={{
        fontSize: "20px", cursor: readOnly ? "default" : "pointer",
        color: star <= value ? "#f59e0b" : "#d1d5db", transition: "color 0.15s",
      }}>★</span>
    ))}
  </div>
);

// ─── Avatar ───────────────────────────────────────────────────────────────────
const Avatar = ({ name, avatar, size = 36 }) => {
  const initials = name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "?";
  return avatar ? (
    <img src={avatar} alt={name} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
  ) : (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: "#1a1a1a", color: "white", flexShrink: 0,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.38, fontWeight: "600",
    }}>{initials}</div>
  );
};

// ─── Instagram-style Mention Input ───────────────────────────────────────────
const MentionInput = ({ onChange }) => {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [mentions, setMentions] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const debounce = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (!dropdownRef.current?.contains(e.target) && !inputRef.current?.contains(e.target))
        setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const fetchSuggestions = async (search) => {
    setLoading(true);
    try {
      const res = await reviewApi.searchDesigners(search);
      const filtered = (res.data.users || []).filter((u) => !mentions.find((m) => m.id === u.id));
      setSuggestions(filtered);
      setOpen(true);
    } catch { setSuggestions([]); }
    finally { setLoading(false); }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (!val) { setOpen(false); return; }
    if (val.startsWith("@")) {
      clearTimeout(debounce.current);
      debounce.current = setTimeout(() => fetchSuggestions(val.slice(1)), 200);
    } else { setOpen(false); }
  };

  const addMention = (user) => {
    const updated = [...mentions, user];
    setMentions(updated);
    onChange(updated.map((m) => m.id));
    setQuery(""); setOpen(false);
    inputRef.current?.focus();
  };

  const removeMention = (id) => {
    const updated = mentions.filter((m) => m.id !== id);
    setMentions(updated);
    onChange(updated.map((m) => m.id));
  };

  return (
    <div>
      {mentions.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "8px" }}>
          {mentions.map((m) => (
            <span key={m.id} style={{
              background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: "20px",
              padding: "3px 12px", fontSize: "13px",
              display: "flex", alignItems: "center", gap: "6px", color: "#1d4ed8",
            }}>
              <Avatar name={m.name} avatar={m.avatar} size={18} />
              @{m.name}
              <button onClick={() => removeMention(m.id)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#93c5fd", fontSize: "16px", lineHeight: 1, padding: 0 }}>×</button>
            </span>
          ))}
        </div>
      )}
      <div style={{ position: "relative" }} ref={dropdownRef}>
        <input ref={inputRef} value={query} onChange={handleInputChange}
          placeholder="@ Type @ to mention a designer or tailor"
          style={{
            width: "100%", padding: "10px 12px",
            border: `1px solid ${open ? "#93c5fd" : "#e5e7eb"}`,
            borderRadius: "10px", fontSize: "14px", outline: "none",
            background: open ? "#fafafa" : "white", transition: "border-color 0.2s",
          }}
        />
        {open && (
          <div style={{
            position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0,
            background: "white", border: "1px solid #e5e7eb", borderRadius: "12px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.12)", zIndex: 50, maxHeight: "240px", overflowY: "auto",
          }}>
            <div style={{ padding: "8px 14px 6px", borderBottom: "1px solid #f3f4f6", display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: "11px", fontWeight: "600", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.8px" }}>Designers & Tailors</span>
              {loading && <span style={{ fontSize: "11px", color: "#9ca3af" }}>searching...</span>}
            </div>
            {suggestions.length === 0 && !loading ? (
              <div style={{ padding: "20px", textAlign: "center", color: "#9ca3af", fontSize: "13px" }}>No results found</div>
            ) : suggestions.map((u) => (
              <div key={u.id} onMouseDown={() => addMention(u)}
                style={{ padding: "10px 14px", cursor: "pointer", display: "flex", alignItems: "center", gap: "12px", borderBottom: "1px solid #f9fafb" }}
                onMouseEnter={(e) => e.currentTarget.style.background = "#f0f9ff"}
                onMouseLeave={(e) => e.currentTarget.style.background = "white"}
              >
                <Avatar name={u.name} avatar={u.avatar} size={34} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "14px", fontWeight: "600", color: "#111" }}>{u.name}</div>
                  <div style={{ fontSize: "12px", color: "#6b7280", display: "flex", gap: "6px", alignItems: "center" }}>
                    <span style={{
                      background: u.role === "designer" ? "#fef3c7" : "#f0fdf4",
                      color: u.role === "designer" ? "#92400e" : "#166534",
                      borderRadius: "4px", padding: "1px 6px", fontSize: "11px", fontWeight: "500",
                    }}>{u.role}</span>
                    {u.business_name && <span>· {u.business_name}</span>}
                  </div>
                </div>
                <span style={{ fontSize: "12px", color: "#93c5fd", fontWeight: "500" }}>+ mention</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Review Form ──────────────────────────────────────────────────────────────
const ReviewForm = ({ onSubmit, onCancel, initial = {} }) => {
  const [text, setText] = useState(initial.text || "");
  const [rating, setRating] = useState(initial.rating || 0);
  const [mentionIds, setMentionIds] = useState(initial.mention_ids || []);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!text.trim()) return toast.error("Review text is required");
    if (!rating) return toast.error("Please select a rating");
    setLoading(true);
    await onSubmit(text, rating, mentionIds);
    setLoading(false);
  };

  return (
    <div style={{ background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: "12px", padding: "20px", marginBottom: "16px" }}>
      <div style={{ marginBottom: "12px" }}>
        <label style={labelStyle}>Rating</label>
        <StarRating value={rating} onChange={setRating} />
      </div>
      <div style={{ marginBottom: "12px" }}>
        <label style={labelStyle}>Your Review</label>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3}
          placeholder="Share your experience..."
          style={{ width: "100%", padding: "10px 12px", border: "1px solid #e5e7eb", borderRadius: "8px", fontSize: "14px", resize: "vertical", outline: "none", fontFamily: "inherit" }}
        />
      </div>
      <div style={{ marginBottom: "16px" }}>
        <label style={labelStyle}>Mention a Designer / Tailor (optional)</label>
        <MentionInput onChange={setMentionIds} />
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
      <input value={text} onChange={(e) => setText(e.target.value)}
        placeholder="Write a reply..." onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        style={{ flex: 1, padding: "8px 12px", border: "1px solid #e5e7eb", borderRadius: "8px", fontSize: "13px", outline: "none" }}
      />
      <button onClick={handleSubmit} disabled={loading} style={btnStyle("#1a1a1a", "8px 14px")}>
        {loading ? "..." : initial ? "Update" : "Reply"}
      </button>
      {onCancel && <button onClick={onCancel} style={btnStyle("#6b7280", "8px 14px")}>Cancel</button>}
    </div>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const labelStyle = { display: "block", fontSize: "13px", fontWeight: "600", color: "#374151", marginBottom: "6px" };
const btnStyle = (bg, padding = "10px 20px") => ({
  background: bg, color: "white", border: "none", borderRadius: "8px",
  padding, fontSize: "14px", fontWeight: "600", cursor: "pointer",
});
const smallBtn = { background: "none", border: "none", cursor: "pointer", fontSize: "13px", fontWeight: "500", padding: "2px 4px" };

// ─── Main Component ───────────────────────────────────────────────────────────
export default function GeneralReviews() {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingReply, setEditingReply] = useState(null);

  const loggedIn = isLoggedIn();
  const professional = isProfessional();

  const load = async () => {
    try {
      const res = await reviewApi.getGeneralReviews();
      setReviews(res.data.reviews || []);
    } catch { toast.error("Failed to load reviews"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleWriteClick = () => {
    const loggedIn = isLoggedIn();
    if (!loggedIn) {
      // Not logged in → gate page
      navigate("/write-review-gate", { state: { from: "/reviews" } });
    } else if (isProfessional()) {
      // Designer/tailor → their mention replies page
      navigate("/my-mentioned-reviews");
    } else {
      // Customer → open form
      setShowForm(true);
    }
  };

  const handleMentionClick = (mention) => {
    if (isLoggedIn()) {
      navigate(`/profile/${mention.user_id}`);
    } else {
      navigate("/profile-gate", {
        state: { designer: { id: mention.user_id, name: mention.name, role: mention.role, avatar: mention.avatar } },
      });
    }
  };

  const handleCreate = async (text, rating, mention_ids) => {
    try {
      await reviewApi.createGeneralReview(text, rating, mention_ids);
      toast.success("Review submitted!");
      setShowForm(false);
      load();
    } catch { toast.error("Failed to submit review"); }
  };

  const handleEdit = async (reviewId, text, rating, mention_ids) => {
    try {
      await reviewApi.editGeneralReview(reviewId, text, rating, mention_ids);
      toast.success("Review updated!");
      setEditingId(null);
      load();
    } catch { toast.error("Failed to update review"); }
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm("Delete this review?")) return;
    try {
      await reviewApi.deleteGeneralReview(reviewId);
      toast.success("Review deleted");
      load();
    } catch { toast.error("Failed to delete review"); }
  };

  const handleReply = async (reviewId, text) => {
    try {
      await reviewApi.replyToGeneralReview(reviewId, text);
      toast.success("Reply posted!");
      setReplyingTo(null);
      load();
    } catch { toast.error("Failed to post reply"); }
  };

  const handleEditReply = async (reviewId, replyId, text) => {
    try {
      await reviewApi.editGeneralReply(reviewId, replyId, text);
      toast.success("Reply updated!");
      setEditingReply(null);
      load();
    } catch { toast.error("Failed to update reply"); }
  };

  const handleDeleteReply = async (reviewId, replyId) => {
    if (!window.confirm("Delete this reply?")) return;
    try {
      await reviewApi.deleteGeneralReply(reviewId, replyId);
      toast.success("Reply deleted");
      load();
    } catch { toast.error("Failed to delete reply"); }
  };

  // ── Button label & style based on role ──────────────────────────────────────
  const btnLabel = !loggedIn
    ? "✍️ Write a Review"
    : professional
      ? "💬 Reply to Your Reviews"
      : "✍️ Write a Review";

  const btnColor = professional ? "#0f766e" : "#1a1a1a";

  return (
    <div style={{ maxWidth: "760px", margin: "0 auto", padding: "32px 20px" }}>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h2 style={{ fontSize: "24px", fontWeight: "800", color: "#1a1a1a", margin: 0 }}>Community Reviews</h2>
          <p style={{ color: "#6b7280", fontSize: "14px", margin: "4px 0 0" }}>
            {reviews.length} review{reviews.length !== 1 ? "s" : ""}
          </p>
        </div>
        {!showForm && (
          <button onClick={handleWriteClick} style={btnStyle(btnColor)}>{btnLabel}</button>
        )}
      </div>

      {/* Write Form — customers only */}
      {showForm && loggedIn && !professional && (
        <ReviewForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
      )}

      {/* Reviews List — visible to everyone */}
      {loading ? (
        <p style={{ color: "#9ca3af", textAlign: "center", padding: "40px 0" }}>Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0", color: "#9ca3af" }}>
          <div style={{ fontSize: "48px", marginBottom: "12px" }}>✍️</div>
          <p>No reviews yet. Be the first to share your experience!</p>
        </div>
      ) : reviews.map((review) => (
        <div key={review.id} style={{
          background: "white", border: "1px solid #e5e7eb",
          borderRadius: "14px", padding: "20px", marginBottom: "16px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
        }}>
          {/* Review Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Avatar name={review.author_name} avatar={review.author_avatar} />
              <div>
                <div style={{ fontWeight: "700", fontSize: "14px" }}>{review.author_name}</div>
                <div style={{ fontSize: "12px", color: "#9ca3af" }}>{new Date(review.created_at).toLocaleDateString()}</div>
              </div>
            </div>
            <StarRating value={review.rating} readOnly />
          </div>

          {/* Text or Edit Form */}
          {editingId === review.id ? (
            <ReviewForm
              initial={{ text: review.text, rating: review.rating }}
              onSubmit={(text, rating, mention_ids) => handleEdit(review.id, text, rating, mention_ids)}
              onCancel={() => setEditingId(null)}
            />
          ) : (
            <p style={{ color: "#374151", fontSize: "15px", lineHeight: "1.6", margin: "0 0 10px" }}>{review.text}</p>
          )}

          {/* Mentions — clickable */}
          {review.mentions?.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "10px" }}>
              {review.mentions.map((m) => (
                <span key={m.user_id} onClick={() => handleMentionClick(m)}
                  style={{
                    background: "#eff6ff", color: "#1d4ed8", borderRadius: "20px",
                    padding: "3px 12px", fontSize: "12px", fontWeight: "500",
                    cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "5px",
                    transition: "background 0.15s",
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "#dbeafe"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "#eff6ff"}
                >
                  <Avatar name={m.name} avatar={m.avatar} size={16} />
                  @{m.name}
                </span>
              ))}
            </div>
          )}

          {/* Owner Actions (customers edit/delete their own) */}
          {review.is_owner && !professional && editingId !== review.id && (
            <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
              <button onClick={() => setEditingId(review.id)} style={{ ...smallBtn, color: "#1d4ed8" }}>Edit</button>
              <button onClick={() => handleDelete(review.id)} style={{ ...smallBtn, color: "#ef4444" }}>Delete</button>
            </div>
          )}

          {/* Replies */}
          {review.replies?.length > 0 && (
            <div style={{ borderTop: "1px solid #f3f4f6", paddingTop: "12px", marginTop: "8px" }}>
              {review.replies.map((reply) => (
                <div key={reply.id} style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
                  <Avatar name={reply.author_name} avatar={reply.author_avatar} size={28} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ fontWeight: "600", fontSize: "13px" }}>{reply.author_name}</span>
                      <span style={{ fontSize: "12px", color: "#9ca3af" }}>{new Date(reply.created_at).toLocaleDateString()}</span>
                    </div>
                    {editingReply?.replyId === reply.id ? (
                      <ReplyForm
                        initial={reply.text}
                        onSubmit={(text) => handleEditReply(review.id, reply.id, text)}
                        onCancel={() => setEditingReply(null)}
                      />
                    ) : (
                      <p style={{ fontSize: "13px", color: "#4b5563", margin: "4px 0 0" }}>{reply.text}</p>
                    )}
                    {reply.is_owner && editingReply?.replyId !== reply.id && (
                      <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
                        <button onClick={() => setEditingReply({ reviewId: review.id, replyId: reply.id })} style={{ ...smallBtn, color: "#1d4ed8" }}>Edit</button>
                        <button onClick={() => handleDeleteReply(review.id, reply.id)} style={{ ...smallBtn, color: "#ef4444" }}>Delete</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Reply button — logged in non-professional customers only */}
          {loggedIn && !professional && (
            replyingTo === review.id ? (
              <ReplyForm
                onSubmit={(text) => handleReply(review.id, text)}
                onCancel={() => setReplyingTo(null)}
              />
            ) : (
              <button onClick={() => setReplyingTo(review.id)} style={{ ...smallBtn, color: "#6b7280", marginTop: "8px" }}>
                💬 Reply
              </button>
            )
          )}
        </div>
      ))}
    </div>
  );
}