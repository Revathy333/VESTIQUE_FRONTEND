import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { reviewApi } from "../../review_api.jsx";
import { toast } from "react-toastify";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getUser = () => {
  try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
};

const StarRating = ({ value }) => (
  <div style={{ display: "flex", gap: "3px" }}>
    {[1,2,3,4,5].map((s) => (
      <span key={s} style={{ fontSize: "16px", color: s <= value ? "#f59e0b" : "#e5e7eb" }}>★</span>
    ))}
  </div>
);

const Avatar = ({ name, avatar, size = 36 }) => {
  const initials = name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "?";
  return avatar ? (
    <img src={avatar} alt={name} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
  ) : (
    <div style={{
      width: size, height: size, borderRadius: "50%", flexShrink: 0,
      background: "linear-gradient(135deg, #c9a96e, #8b6914)",
      color: "white", display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.38, fontWeight: "700",
    }}>{initials}</div>
  );
};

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
    <div style={{ marginTop: "14px" }}>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder="Write your reply as a professional..."
        style={{
          width: "100%", padding: "12px 14px",
          border: "1px solid rgba(201,169,110,0.3)",
          borderRadius: "10px", fontSize: "14px",
          resize: "vertical", outline: "none",
          fontFamily: "inherit", background: "rgba(201,169,110,0.04)",
          color: "#1a1a1a", lineHeight: "1.6",
          transition: "border-color 0.2s",
        }}
        onFocus={(e) => e.target.style.borderColor = "#c9a96e"}
        onBlur={(e) => e.target.style.borderColor = "rgba(201,169,110,0.3)"}
      />
      <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
        <button onClick={handleSubmit} disabled={loading} style={{
          background: "linear-gradient(135deg, #c9a96e, #a07840)",
          color: "white", border: "none", borderRadius: "8px",
          padding: "10px 20px", fontSize: "13px", fontWeight: "600", cursor: "pointer",
        }}>
          {loading ? "Posting..." : initial ? "Update Reply" : "Post Reply"}
        </button>
        {onCancel && (
          <button onClick={onCancel} style={{
            background: "transparent", color: "#9ca3af",
            border: "1px solid #e5e7eb", borderRadius: "8px",
            padding: "10px 16px", fontSize: "13px", cursor: "pointer",
          }}>Cancel</button>
        )}
      </div>
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function MyMentionedReviews() {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingReply, setEditingReply] = useState(null);
  const [visible, setVisible] = useState(false);

  const user = getUser();

  useEffect(() => {
    // Redirect if not a professional
    const role = (user?.role || user?.user_type || "").toLowerCase();
    if (!localStorage.getItem("accessToken") || !["designer", "tailor"].includes(role)) {
      navigate("/reviews");
      return;
    }
    setTimeout(() => setVisible(true), 60);
    load();
  }, []);

  const load = async () => {
    try {
      const res = await reviewApi.getGeneralReviews();
      const all = res.data.reviews || [];
      // Filter only reviews that mention the current logged-in user
      const myId = user?.id || user?.user_id;
      const mentioned = all.filter((r) =>
        r.mentions?.some((m) => m.user_id === myId || m.id === myId)
      );
      setReviews(mentioned);
    } catch { toast.error("Failed to load reviews"); }
    finally { setLoading(false); }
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
    } catch { toast.error("Failed to delete"); }
  };

  const role = (user?.role || user?.user_type || "").toLowerCase();
  const roleLabel = role === "designer" ? "Designer" : "Tailor";
  const roleColor = role === "designer" ? "#92400e" : "#166534";
  const roleBg = role === "designer" ? "#fef3c7" : "#f0fdf4";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=DM+Sans:wght@300;400;500&display=swap');

        .mmr-root {
          min-height: 100vh;
          background: #faf9f7;
          font-family: 'DM Sans', sans-serif;
        }

        /* ── Hero Header ── */
        .mmr-hero {
          background: linear-gradient(135deg, #0e0c0a 0%, #1a1208 50%, #0e0c0a 100%);
          padding: 56px 32px 48px;
          position: relative;
          overflow: hidden;
        }
        .mmr-hero::before {
          content: '';
          position: absolute; inset: 0;
          background-image:
            repeating-linear-gradient(45deg, rgba(201,169,110,0.03) 0px, rgba(201,169,110,0.03) 1px, transparent 1px, transparent 10px),
            repeating-linear-gradient(-45deg, rgba(201,169,110,0.02) 0px, rgba(201,169,110,0.02) 1px, transparent 1px, transparent 10px);
          pointer-events: none;
        }
        .mmr-hero-glow {
          position: absolute; top: -60px; right: -60px;
          width: 300px; height: 300px; border-radius: 50%;
          background: radial-gradient(circle, rgba(201,169,110,0.15), transparent 70%);
          pointer-events: none;
        }
        .mmr-hero-inner {
          max-width: 760px; margin: 0 auto;
          position: relative; z-index: 1;
          opacity: 0; transform: translateY(16px);
          transition: opacity 0.7s ease, transform 0.7s ease;
        }
        .mmr-hero-inner.show { opacity: 1; transform: translateY(0); }

        .mmr-back {
          display: inline-flex; align-items: center; gap: 6px;
          background: none; border: none; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px; color: rgba(255,255,255,0.35);
          margin-bottom: 24px; padding: 0;
          transition: color 0.2s;
        }
        .mmr-back:hover { color: rgba(255,255,255,0.7); }

        .mmr-role-badge {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(201,169,110,0.12);
          border: 1px solid rgba(201,169,110,0.25);
          border-radius: 40px; padding: 5px 14px;
          margin-bottom: 16px;
        }
        .mmr-role-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #c9a96e;
          box-shadow: 0 0 8px rgba(201,169,110,0.6);
        }
        .mmr-role-text {
          font-size: 11px; font-weight: 500;
          letter-spacing: 1.5px; text-transform: uppercase; color: #c9a96e;
        }

        .mmr-hero-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(32px, 5vw, 48px);
          font-weight: 600; color: white;
          line-height: 1.1; margin: 0 0 12px;
        }
        .mmr-hero-title em { font-style: italic; color: #c9a96e; }

        .mmr-hero-sub {
          font-size: 15px; font-weight: 300;
          color: rgba(255,255,255,0.45); margin: 0;
        }

        /* ── Body ── */
        .mmr-body {
          max-width: 760px; margin: 0 auto;
          padding: 40px 20px;
        }

        /* ── Stats bar ── */
        .mmr-stats {
          display: flex; gap: 24px;
          margin-bottom: 32px;
          opacity: 0; transition: opacity 0.6s ease 0.3s;
        }
        .mmr-stats.show { opacity: 1; }
        .mmr-stat {
          background: white; border: 1px solid #e5e7eb;
          border-radius: 12px; padding: 16px 20px; flex: 1; text-align: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.04);
        }
        .mmr-stat-num { font-size: 28px; font-weight: 800; color: #1a1a1a; }
        .mmr-stat-label { font-size: 12px; color: #9ca3af; margin-top: 2px; }

        /* ── Section title ── */
        .mmr-section-title {
          font-size: 13px; font-weight: 600;
          text-transform: uppercase; letter-spacing: 1px;
          color: #9ca3af; margin-bottom: 16px;
          padding-bottom: 10px; border-bottom: 1px solid #e5e7eb;
        }

        /* ── Review Card ── */
        .mmr-card {
          background: white; border: 1px solid #e5e7eb;
          border-radius: 16px; padding: 24px;
          margin-bottom: 16px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.04);
          opacity: 0; transform: translateY(12px);
          transition: opacity 0.5s ease, transform 0.5s ease;
        }
        .mmr-card.show { opacity: 1; transform: translateY(0); }
        .mmr-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.08); }

        /* Mention highlight */
        .mmr-mention-you {
          display: inline-flex; align-items: center; gap: 6px;
          background: linear-gradient(135deg, rgba(201,169,110,0.15), rgba(201,169,110,0.08));
          border: 1px solid rgba(201,169,110,0.3);
          border-radius: 20px; padding: "3px 12px";
          font-size: 12px; font-weight: 600; color: #92400e;
        }

        /* ── Empty state ── */
        .mmr-empty {
          text-align: center; padding: 80px 20px;
          opacity: 0; transition: opacity 0.6s ease 0.4s;
        }
        .mmr-empty.show { opacity: 1; }

        @media (max-width: 600px) {
          .mmr-hero { padding: 40px 20px 36px; }
          .mmr-stats { flex-direction: column; gap: 10px; }
        }
      `}</style>

      <div className="mmr-root">
        {/* ── Hero ── */}
        <div className="mmr-hero">
          <div className="mmr-hero-glow" />
          <div className={`mmr-hero-inner ${visible ? "show" : ""}`}>
            <button className="mmr-back" onClick={() => navigate("/reviews")}>
              ← Back to Community Reviews
            </button>
            <div>
              <div className="mmr-role-badge">
                <div className="mmr-role-dot" />
                <span className="mmr-role-text">{roleLabel}</span>
              </div>
            </div>
            <h1 className="mmr-hero-title">
              Reviews where<br /><em>you were mentioned</em>
            </h1>
            <p className="mmr-hero-sub">
              {user?.name || user?.username
                ? `Hi ${user.name || user.username} — respond to reviews that mention you directly.`
                : "Respond to reviews that mention you directly."}
            </p>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="mmr-body">

          {/* Stats */}
          {!loading && (
            <div className={`mmr-stats ${visible ? "show" : ""}`}>
              <div className="mmr-stat">
                <div className="mmr-stat-num">{reviews.length}</div>
                <div className="mmr-stat-label">Mentions</div>
              </div>
              <div className="mmr-stat">
                <div className="mmr-stat-num">
                  {reviews.filter((r) => r.replies?.some((rep) => rep.is_owner)).length}
                </div>
                <div className="mmr-stat-label">Replied</div>
              </div>
              <div className="mmr-stat">
                <div className="mmr-stat-num">
                  {reviews.filter((r) => !r.replies?.some((rep) => rep.is_owner)).length}
                </div>
                <div className="mmr-stat-label">Awaiting Reply</div>
              </div>
            </div>
          )}

          {loading ? (
            <p style={{ textAlign: "center", color: "#9ca3af", padding: "60px 0" }}>Loading your mentions...</p>
          ) : reviews.length === 0 ? (
            <div className={`mmr-empty ${visible ? "show" : ""}`}>
              <div style={{ fontSize: "52px", marginBottom: "16px" }}>🪡</div>
              <h3 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "24px", color: "#1a1a1a", margin: "0 0 8px" }}>
                No mentions yet
              </h3>
              <p style={{ color: "#9ca3af", fontSize: "14px" }}>
                When customers mention you in their reviews, they'll appear here.
              </p>
            </div>
          ) : (
            <>
              <div className="mmr-section-title">
                {reviews.length} review{reviews.length !== 1 ? "s" : ""} mentioning you
              </div>

              {reviews.map((review, idx) => {
                const hasReplied = review.replies?.some((r) => r.is_owner);
                const myId = user?.id || user?.user_id;

                return (
                  <div key={review.id} className={`mmr-card ${visible ? "show" : ""}`}
                    style={{ transitionDelay: `${0.1 + idx * 0.06}s` }}>

                    {/* Status badge */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <Avatar name={review.author_name} avatar={review.author_avatar} />
                        <div>
                          <div style={{ fontWeight: "700", fontSize: "14px", color: "#1a1a1a" }}>{review.author_name}</div>
                          <div style={{ fontSize: "12px", color: "#9ca3af" }}>{new Date(review.created_at).toLocaleDateString()}</div>
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <StarRating value={review.rating} />
                        <span style={{
                          fontSize: "11px", fontWeight: "600", padding: "3px 10px", borderRadius: "20px",
                          background: hasReplied ? "#f0fdf4" : "#fef3c7",
                          color: hasReplied ? "#166534" : "#92400e",
                          border: `1px solid ${hasReplied ? "#bbf7d0" : "#fde68a"}`,
                        }}>
                          {hasReplied ? "✓ Replied" : "Awaiting reply"}
                        </span>
                      </div>
                    </div>

                    {/* Review text */}
                    <p style={{ color: "#374151", fontSize: "15px", lineHeight: "1.7", margin: "0 0 14px" }}>
                      {review.text}
                    </p>

                    {/* Mentions — highlight "you" */}
                    {review.mentions?.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "14px" }}>
                        {review.mentions.map((m) => {
                          const isYou = m.user_id === myId || m.id === myId;
                          return (
                            <span key={m.user_id} style={{
                              background: isYou ? "linear-gradient(135deg, rgba(201,169,110,0.18), rgba(201,169,110,0.08))" : "#eff6ff",
                              border: isYou ? "1px solid rgba(201,169,110,0.4)" : "1px solid #bfdbfe",
                              color: isYou ? "#8b6914" : "#1d4ed8",
                              borderRadius: "20px", padding: "3px 12px",
                              fontSize: "12px", fontWeight: isYou ? "700" : "500",
                              display: "inline-flex", alignItems: "center", gap: "5px",
                            }}>
                              <Avatar name={m.name} avatar={m.avatar} size={16} />
                              @{m.name}{isYou ? " (you)" : ""}
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {/* Existing replies */}
                    {review.replies?.length > 0 && (
                      <div style={{ background: "#f9fafb", borderRadius: "10px", padding: "12px 14px", marginBottom: "12px" }}>
                        {review.replies.map((reply) => (
                          <div key={reply.id} style={{ display: "flex", gap: "10px", marginBottom: "8px" }}>
                            <Avatar name={reply.author_name} avatar={reply.author_avatar} size={28} />
                            <div style={{ flex: 1 }}>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span style={{ fontWeight: "600", fontSize: "13px", color: "#1a1a1a" }}>
                                  {reply.author_name}
                                  {reply.is_owner && <span style={{ fontSize: "11px", color: "#c9a96e", marginLeft: "6px", fontWeight: "500" }}>· your reply</span>}
                                </span>
                                <span style={{ fontSize: "11px", color: "#9ca3af" }}>{new Date(reply.created_at).toLocaleDateString()}</span>
                              </div>
                              {editingReply?.replyId === reply.id ? (
                                <ReplyForm
                                  initial={reply.text}
                                  onSubmit={(text) => handleEditReply(review.id, reply.id, text)}
                                  onCancel={() => setEditingReply(null)}
                                />
                              ) : (
                                <p style={{ fontSize: "13px", color: "#4b5563", margin: "4px 0 0", lineHeight: "1.6" }}>{reply.text}</p>
                              )}
                              {reply.is_owner && editingReply?.replyId !== reply.id && (
                                <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
                                  <button onClick={() => setEditingReply({ reviewId: review.id, replyId: reply.id })}
                                    style={{ background: "none", border: "none", cursor: "pointer", fontSize: "12px", color: "#1d4ed8", fontWeight: "500" }}>Edit</button>
                                  <button onClick={() => handleDeleteReply(review.id, reply.id)}
                                    style={{ background: "none", border: "none", cursor: "pointer", fontSize: "12px", color: "#ef4444", fontWeight: "500" }}>Delete</button>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Reply action */}
                    {replyingTo === review.id ? (
                      <ReplyForm
                        onSubmit={(text) => handleReply(review.id, text)}
                        onCancel={() => setReplyingTo(null)}
                      />
                    ) : (
                      <button onClick={() => setReplyingTo(review.id)} style={{
                        background: "none",
                        border: `1px solid ${hasReplied ? "#e5e7eb" : "rgba(201,169,110,0.4)"}`,
                        borderRadius: "8px",
                        padding: "8px 16px",
                        fontSize: "13px", fontWeight: "500", cursor: "pointer",
                        color: hasReplied ? "#9ca3af" : "#8b6914",
                        marginTop: "4px",
                        transition: "all 0.2s",
                      }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = hasReplied ? "#f9fafb" : "rgba(201,169,110,0.08)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "none"; }}
                      >
                        {hasReplied ? "💬 Reply again" : "💬 Reply to this review"}
                      </button>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </>
  );
}