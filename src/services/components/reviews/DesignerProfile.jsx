// import { useState, useEffect } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import { reviewApi } from "../../review_api.jsx";
// import { postsService } from "../../posts_api.jsx";
// import { toast } from "react-toastify";

// // ─── Helpers ──────────────────────────────────────────────────────────────────
// const getUser = () => {
//   try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
// };
// const isLoggedIn = () => !!localStorage.getItem("accessToken");

// // ─── Sub-components ───────────────────────────────────────────────────────────
// const StarRating = ({ value, readOnly = true, onChange }) => (
//   <div style={{ display: "flex", gap: "3px" }}>
//     {[1, 2, 3, 4, 5].map((star) => (
//       <span key={star}
//         onClick={() => !readOnly && onChange?.(star)}
//         style={{
//           fontSize: "16px",
//           cursor: readOnly ? "default" : "pointer",
//           color: star <= value ? "#f59e0b" : "#d1d5db",
//         }}>★</span>
//     ))}
//   </div>
// );

// const Avatar = ({ name, avatar, size = 40 }) => {
//   const initials = name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "?";
//   return avatar ? (
//     <img src={avatar} alt={name} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
//   ) : (
//     <div style={{
//       width: size, height: size, borderRadius: "50%",
//       background: "#1a1a1a", color: "white", flexShrink: 0,
//       display: "flex", alignItems: "center", justifyContent: "center",
//       fontSize: size * 0.38, fontWeight: "700", letterSpacing: "-0.5px",
//     }}>{initials}</div>
//   );
// };

// const RoleBadge = ({ role }) => (
//   <span style={{
//     display: "inline-block",
//     background: role === "designer" ? "#fef3c7" : "#f0fdf4",
//     color: role === "designer" ? "#92400e" : "#166534",
//     border: `1px solid ${role === "designer" ? "#fde68a" : "#bbf7d0"}`,
//     borderRadius: "20px", padding: "3px 12px",
//     fontSize: "12px", fontWeight: "600", textTransform: "capitalize",
//   }}>{role}</span>
// );

// // ─── Post Card ────────────────────────────────────────────────────────────────
// const PostCard = ({ post }) => {
//   const [expanded, setExpanded] = useState(false);
//   const media = post.media || [];

//   return (
//     <div style={{
//       background: "white", border: "1px solid #e5e7eb",
//       borderRadius: "14px", overflow: "hidden",
//       boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
//       transition: "transform 0.2s, box-shadow 0.2s",
//     }}
//       onMouseEnter={(e) => {
//         e.currentTarget.style.transform = "translateY(-2px)";
//         e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)";
//       }}
//       onMouseLeave={(e) => {
//         e.currentTarget.style.transform = "translateY(0)";
//         e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.05)";
//       }}
//     >
//       {/* Media */}
//       {media.length > 0 && (
//         <div style={{ position: "relative", background: "#f3f4f6", aspectRatio: "1", overflow: "hidden" }}>
//           {media[0].media_type === "video" ? (
//             <video src={media[0].file_url} style={{ width: "100%", height: "100%", objectFit: "cover" }} muted playsInline />
//           ) : (
//             <img src={media[0].file_url} alt="post" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
//           )}
//           {media.length > 1 && (
//             <div style={{
//               position: "absolute", top: "8px", right: "8px",
//               background: "rgba(0,0,0,0.6)", color: "white",
//               borderRadius: "12px", padding: "2px 8px", fontSize: "11px", fontWeight: "600",
//             }}>+{media.length - 1}</div>
//           )}
//         </div>
//       )}

//       {/* Content */}
//       <div style={{ padding: "14px" }}>
//         {post.caption && (
//           <p style={{ fontSize: "13px", color: "#374151", margin: "0 0 10px", lineHeight: "1.5" }}>
//             {expanded || post.caption.length <= 80
//               ? post.caption
//               : <>{post.caption.slice(0, 80)}… <span onClick={() => setExpanded(true)} style={{ color: "#6b7280", cursor: "pointer", fontSize: "12px" }}>more</span></>
//             }
//           </p>
//         )}
//         <div style={{ display: "flex", gap: "16px", fontSize: "12px", color: "#9ca3af" }}>
//           <span>❤️ {post.likes_count}</span>
//           <span>💬 {post.comments_count}</span>
//           <span style={{ marginLeft: "auto" }}>{new Date(post.created_at).toLocaleDateString()}</span>
//         </div>
//       </div>
//     </div>
//   );
// };

// // ─── Top Review Card ──────────────────────────────────────────────────────────
// const TopReviewCard = ({ review }) => (
//   <div style={{
//     background: "white", border: "1px solid #e5e7eb",
//     borderRadius: "14px", padding: "18px",
//     boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
//     position: "relative", overflow: "hidden",
//   }}>
//     {/* Decorative quote */}
//     <div style={{
//       position: "absolute", top: "-4px", right: "16px",
//       fontSize: "72px", color: "#f3f4f6", fontFamily: "Georgia, serif",
//       lineHeight: 1, pointerEvents: "none", userSelect: "none",
//     }}>"</div>

//     <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
//       <Avatar name={review.reviewer_name} avatar={review.reviewer_avatar} size={36} />
//       <div style={{ flex: 1 }}>
//         <div style={{ fontWeight: "700", fontSize: "14px", color: "#111" }}>{review.reviewer_name}</div>
//         <div style={{ fontSize: "11px", color: "#9ca3af" }}>{new Date(review.created_at).toLocaleDateString()}</div>
//       </div>
//       <StarRating value={review.rating} />
//     </div>
//     <p style={{ fontSize: "14px", color: "#4b5563", lineHeight: "1.6", margin: 0, fontStyle: "italic" }}>
//       "{review.text.length > 140 ? review.text.slice(0, 140) + "…" : review.text}"
//     </p>
//   </div>
// );

// // ─── Stat Box ─────────────────────────────────────────────────────────────────
// const StatBox = ({ value, label, icon }) => (
//   <div style={{
//     background: "white", border: "1px solid #e5e7eb",
//     borderRadius: "12px", padding: "16px 20px", textAlign: "center",
//     flex: 1, minWidth: "80px",
//   }}>
//     <div style={{ fontSize: "22px", marginBottom: "2px" }}>{icon}</div>
//     <div style={{ fontSize: "22px", fontWeight: "800", color: "#1a1a1a", lineHeight: 1.1 }}>{value}</div>
//     <div style={{ fontSize: "11px", color: "#9ca3af", marginTop: "4px", fontWeight: "500" }}>{label}</div>
//   </div>
// );

// // ─── Inline Review Form ───────────────────────────────────────────────────────
// const labelStyle = { display: "block", fontSize: "13px", fontWeight: "600", color: "#374151", marginBottom: "6px" };
// const btnStyle = (bg, padding = "10px 20px") => ({
//   background: bg, color: "white", border: "none", borderRadius: "8px",
//   padding, fontSize: "14px", fontWeight: "600", cursor: "pointer",
// });

// const InlineReviewForm = ({ onSubmit, onCancel }) => {
//   const [text, setText] = useState("");
//   const [rating, setRating] = useState(0);
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async () => {
//     if (!text.trim()) return toast.error("Review text is required");
//     if (!rating) return toast.error("Please select a rating");
//     setLoading(true);
//     await onSubmit(text, rating);
//     setLoading(false);
//   };

//   return (
//     <div style={{
//       background: "#f9fafb", border: "1px solid #e5e7eb",
//       borderRadius: "14px", padding: "20px", marginBottom: "20px",
//     }}>
//       <h3 style={{ fontSize: "16px", fontWeight: "700", margin: "0 0 16px", color: "#1a1a1a" }}>✍️ Write a Review</h3>
//       <div style={{ marginBottom: "12px" }}>
//         <label style={labelStyle}>Rating</label>
//         <div style={{ display: "flex", gap: "4px" }}>
//           {[1, 2, 3, 4, 5].map((star) => (
//             <span key={star} onClick={() => setRating(star)} style={{
//               fontSize: "24px", cursor: "pointer",
//               color: star <= rating ? "#f59e0b" : "#d1d5db",
//               transition: "color 0.15s",
//             }}>★</span>
//           ))}
//         </div>
//       </div>
//       <div style={{ marginBottom: "16px" }}>
//         <label style={labelStyle}>Your Review</label>
//         <textarea
//           value={text}
//           onChange={(e) => setText(e.target.value)}
//           rows={3}
//           placeholder="Share your experience with this professional..."
//           style={{
//             width: "100%", padding: "10px 12px",
//             border: "1px solid #e5e7eb", borderRadius: "8px",
//             fontSize: "14px", resize: "vertical", outline: "none",
//             fontFamily: "inherit", boxSizing: "border-box",
//           }}
//         />
//       </div>
//       <div style={{ display: "flex", gap: "10px" }}>
//         <button onClick={handleSubmit} disabled={loading} style={btnStyle("#1a1a1a")}>
//           {loading ? "Submitting..." : "Submit Review"}
//         </button>
//         <button onClick={onCancel} style={btnStyle("#6b7280")}>Cancel</button>
//       </div>
//     </div>
//   );
// };

// // ─── Main Component ───────────────────────────────────────────────────────────
// // Route: /profile/:userId  (already set up in App.jsx)
// export default function DesignerProfile() {
//   const { userId } = useParams();
//   const navigate = useNavigate();

//   const [profile, setProfile] = useState(null);       // user info
//   const [reviewData, setReviewData] = useState(null);  // { reviews, average_rating }
//   const [posts, setPosts] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [activeTab, setActiveTab] = useState("posts"); // "posts" | "reviews"
//   const [showReviewForm, setShowReviewForm] = useState(false);

//   useEffect(() => {
//     if (!userId) return;
//     loadAll();
//   }, [userId]);

//   const handleWriteReviewClick = () => {
//     if (!isLoggedIn()) {
//       // Not logged in → gate page, come back here after login
//       navigate("/write-review-gate", { state: { from: `/profile/${userId}` } });
//     } else {
//       // Logged in customer → open inline form
//       setShowReviewForm(true);
//       setActiveTab("reviews");
//       setTimeout(() => document.getElementById("review-form-anchor")?.scrollIntoView({ behavior: "smooth" }), 100);
//     }
//   };

//   const handleCreateReview = async (text, rating) => {
//     try {
//       await reviewApi.createProfileReview(userId, text, rating);
//       toast.success("Review submitted!");
//       setShowReviewForm(false);
//       loadAll();
//     } catch (err) {
//       toast.error(err?.response?.data?.error || "Failed to submit review");
//     }
//   };

//   const loadAll = async () => {
//     setLoading(true);
//     try {
//       // 1. Profile reviews — { reviewed_user, reviews, average_rating }
//       const revRes = await reviewApi.getProfileReviews(userId);
//       const revData = revRes.data;
//       const user = revData?.reviewed_user || revData?.user || null;
//       setProfile(user);

//       // 2. General reviews — filter those that mention this user
//       const genRes = await reviewApi.getGeneralReviews();
//       const generalReviews = (genRes.data?.reviews || []).filter((r) =>
//         r.mentions?.some((m) => String(m.user_id) === String(userId))
//       );

//       // 3. Normalize general reviews to match profile review shape
//       const normalizedGeneral = generalReviews.map((r) => ({
//         id: `gen_${r.id}`,
//         reviewer_id: r.author_id,
//         reviewer_name: r.author_name,
//         reviewer_avatar: r.author_avatar,
//         text: r.text,
//         rating: r.rating,
//         created_at: r.created_at,
//         reply: r.replies?.length > 0 ? {
//           text: r.replies[0].text,
//           created_at: r.replies[0].created_at,
//         } : null,
//         source: "general",  // badge to show "Community Review"
//       }));

//       // 4. Normalize profile reviews
//       const profileReviews = (revData?.reviews || []).map((r) => ({
//         ...r,
//         source: "profile",
//       }));

//       // 5. Merge — profile reviews first, then general mentions
//       const merged = [...profileReviews, ...normalizedGeneral];

//       // 6. Compute avg rating across all merged reviews
//       const rated = merged.filter((r) => r.rating > 0);
//       const computedAvg = rated.length
//         ? rated.reduce((sum, r) => sum + r.rating, 0) / rated.length
//         : 0;

//       setReviewData({
//         ...revData,
//         reviews: merged,
//         average_rating: computedAvg,
//       });

//       // 7. Posts — filter feed by author
//       const postRes = await postsService.getFeed();
//       if (postRes.success) {
//         const allPosts = postRes.data?.posts || postRes.data || [];
//         setPosts(allPosts.filter((p) => String(p.author_id) === String(userId)));
//       }
//     } catch (err) {
//       console.error("Profile load error:", err);
//       toast.error("Failed to load profile");
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (loading) return (
//     <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
//       <div style={{ textAlign: "center", color: "#9ca3af" }}>
//         <div style={{ fontSize: "36px", marginBottom: "12px" }}>⏳</div>
//         <p style={{ fontSize: "14px" }}>Loading profile...</p>
//       </div>
//     </div>
//   );

//   if (!profile) return (
//     <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
//       <div style={{ textAlign: "center", color: "#9ca3af" }}>
//         <div style={{ fontSize: "48px", marginBottom: "12px" }}>🔍</div>
//         <p>Profile not found.</p>
//         <button onClick={() => navigate(-1)} style={{ marginTop: "12px", background: "#1a1a1a", color: "white", border: "none", borderRadius: "8px", padding: "10px 20px", cursor: "pointer", fontWeight: "600" }}>Go Back</button>
//       </div>
//     </div>
//   );

//   const reviews = reviewData?.reviews || [];
//   const avgRating = parseFloat(reviewData?.average_rating) || 0;
//   const avgRatingDisplay = avgRating > 0 ? avgRating.toFixed(1) : "—";

//   // Top reviews: sorted by rating desc, take top 2
//   const topReviews = [...reviews]
//     .sort((a, b) => b.rating - a.rating)
//     .slice(0, 2);

//   const currentUser = getUser();
//   // Handle string/number mismatch — compare both as strings
//   const currentUserId = String(currentUser?.id || currentUser?.user_id || "");
//   const isOwnProfile = currentUserId === String(userId);
//   const isCustomer = currentUser?.role === "customer" || currentUser?.user_type === "customer";
//   const alreadyReviewed = reviews.some((r) => String(r.reviewer_id) === currentUserId);

//   const tabStyle = (active) => ({
//     padding: "10px 24px",
//     borderRadius: "8px",
//     border: "none",
//     cursor: "pointer",
//     fontSize: "14px",
//     fontWeight: "600",
//     background: active ? "#1a1a1a" : "transparent",
//     color: active ? "white" : "#6b7280",
//     transition: "all 0.15s",
//   });

//   return (
//     <div style={{ background: "#f9fafb", minHeight: "100vh" }}>
//       {/* ── Back Button ── */}
//       <div style={{ maxWidth: "860px", margin: "0 auto", padding: "20px 20px 0" }}>
//         <button onClick={() => navigate(-1)} style={{
//           background: "none", border: "none", cursor: "pointer",
//           color: "#6b7280", fontSize: "14px", fontWeight: "500",
//           display: "flex", alignItems: "center", gap: "6px", padding: "4px 0",
//         }}>← Back</button>
//       </div>

//       {/* ── Profile Hero ── */}
//       <div style={{ maxWidth: "860px", margin: "0 auto", padding: "20px" }}>
//         <div style={{
//           background: "white", border: "1px solid #e5e7eb",
//           borderRadius: "20px", padding: "32px",
//           boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
//           marginBottom: "24px",
//         }}>
//           {/* Header row */}
//           <div style={{ display: "flex", gap: "20px", alignItems: "flex-start", flexWrap: "wrap" }}>
//             <Avatar name={profile.name} avatar={profile.avatar} size={80} />
//             <div style={{ flex: 1, minWidth: "200px" }}>
//               <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "6px" }}>
//                 <h1 style={{ fontSize: "26px", fontWeight: "800", color: "#1a1a1a", margin: 0 }}>{profile.name}</h1>
//                 <RoleBadge role={profile.role} />
//               </div>
//               {profile.business_name && (
//                 <p style={{ fontSize: "14px", color: "#6b7280", margin: "0 0 8px", fontWeight: "500" }}>🏪 {profile.business_name}</p>
//               )}
//               {profile.bio && (
//                 <p style={{ fontSize: "14px", color: "#4b5563", margin: "0 0 12px", lineHeight: "1.6", maxWidth: "500px" }}>{profile.bio}</p>
//               )}
//               {/* Rating inline */}
//               <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
//                 <StarRating value={Math.round(avgRating)} />
//                 {avgRating > 0 && (
//                   <span style={{ fontSize: "14px", fontWeight: "700", color: "#1a1a1a" }}>{avgRating.toFixed(1)}</span>
//                 )}
//                 <span style={{ fontSize: "13px", color: "#9ca3af" }}>· {reviews.length} review{reviews.length !== 1 ? "s" : ""}</span>
//               </div>
//             </div>

//             {/* Write Review CTA:
//                 - Hide if own profile
//                 - Hide if already reviewed
//                 - Not logged in → shows button → redirects to gate
//                 - Logged in customer → opens inline form
//             */}
//             {!isOwnProfile && !alreadyReviewed && !showReviewForm && (isCustomer || !isLoggedIn()) && (
//               <button
//                 onClick={handleWriteReviewClick}
//                 style={{
//                   background: "#1a1a1a", color: "white", border: "none",
//                   borderRadius: "10px", padding: "12px 22px",
//                   fontSize: "14px", fontWeight: "600", cursor: "pointer",
//                   whiteSpace: "nowrap",
//                 }}>✍️ Write Review</button>
//             )}
//           </div>

//           {/* Stats row */}
//           <div style={{ display: "flex", gap: "12px", marginTop: "24px", flexWrap: "wrap" }}>
//             <StatBox value={posts.length} label="Posts" icon="🖼️" />
//             <StatBox value={reviews.length} label="Reviews" icon="⭐" />
//             <StatBox value={avgRatingDisplay} label="Avg Rating" icon="🏅" />
//           </div>
//         </div>

//         {/* ── Top Reviews Strip ── */}
//         {topReviews.length > 0 && (
//           <div style={{ marginBottom: "24px" }}>
//             <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
//               <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#1a1a1a", margin: 0 }}>
//                 🏆 Top Reviews
//               </h3>
//               <button
//                 onClick={() => setActiveTab("reviews")}
//                 style={{ background: "none", border: "none", cursor: "pointer", fontSize: "13px", color: "#6b7280", fontWeight: "500" }}>
//                 See all →
//               </button>
//             </div>
//             <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "14px" }}>
//               {topReviews.map((r) => <TopReviewCard key={r.id} review={r} />)}
//             </div>
//           </div>
//         )}

//         {/* ── Tabs ── */}
//         <div style={{
//           display: "flex", gap: "4px", background: "#f3f4f6",
//           borderRadius: "10px", padding: "4px", marginBottom: "20px",
//           width: "fit-content",
//         }}>
//           <button style={tabStyle(activeTab === "posts")} onClick={() => setActiveTab("posts")}>
//             🖼️ Posts {posts.length > 0 && `(${posts.length})`}
//           </button>
//           <button style={tabStyle(activeTab === "reviews")} onClick={() => setActiveTab("reviews")}>
//             ⭐ All Reviews {reviews.length > 0 && `(${reviews.length})`}
//           </button>
//         </div>

//         {/* ── Posts Tab ── */}
//         {activeTab === "posts" && (
//           posts.length === 0 ? (
//             <div style={{ textAlign: "center", padding: "60px 0", color: "#9ca3af" }}>
//               <div style={{ fontSize: "48px", marginBottom: "12px" }}>🖼️</div>
//               <p style={{ fontSize: "15px" }}>No posts yet.</p>
//             </div>
//           ) : (
//             <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "16px" }}>
//               {posts.map((post) => <PostCard key={post.id} post={post} />)}
//             </div>
//           )
//         )}

//         {/* ── Reviews Tab ── */}
//         {activeTab === "reviews" && (
//           <div>
//             {/* Inline review form anchor */}
//             <div id="review-form-anchor" />
//             {showReviewForm && (
//               <InlineReviewForm
//                 onSubmit={handleCreateReview}
//                 onCancel={() => setShowReviewForm(false)}
//               />
//             )}
//             {alreadyReviewed && !showReviewForm && (
//               <div style={{
//                 background: "#eff6ff", border: "1px solid #bfdbfe",
//                 borderRadius: "10px", padding: "12px 16px",
//                 fontSize: "14px", color: "#1e40af", marginBottom: "16px",
//               }}>
//                 ✓ You've already reviewed this professional.
//               </div>
//             )}
//             {reviews.length === 0 ? (
//             <div style={{ textAlign: "center", padding: "60px 0", color: "#9ca3af" }}>
//               <div style={{ fontSize: "48px", marginBottom: "12px" }}>✍️</div>
//               <p>No reviews yet for this professional.</p>
//             </div>
//           ) : (
//             <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
//               {reviews.map((review) => (
//                 <div key={review.id} style={{
//                   background: "white", border: "1px solid #e5e7eb",
//                   borderRadius: "14px", padding: "20px",
//                   boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
//                 }}>
//                   {/* Review header */}
//                   <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
//                     <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
//                       <Avatar name={review.reviewer_name} avatar={review.reviewer_avatar} size={36} />
//                       <div>
//                         <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
//                           <span style={{ fontWeight: "700", fontSize: "14px" }}>{review.reviewer_name}</span>
//                           {review.source === "general" && (
//                             <span style={{
//                               fontSize: "10px", fontWeight: "600", padding: "2px 7px",
//                               background: "#f0fdf4", color: "#166534",
//                               border: "1px solid #bbf7d0", borderRadius: "20px",
//                             }}>Community</span>
//                           )}
//                         </div>
//                         <div style={{ fontSize: "12px", color: "#9ca3af" }}>{new Date(review.created_at).toLocaleDateString()}</div>
//                       </div>
//                     </div>
//                     <StarRating value={review.rating} />
//                   </div>
//                   <p style={{ color: "#374151", fontSize: "14px", lineHeight: "1.6", margin: 0 }}>{review.text}</p>

//                   {/* Reply */}
//                   {review.reply && (
//                     <div style={{
//                       background: "#f9fafb", border: "1px solid #e5e7eb",
//                       borderRadius: "10px", padding: "12px 14px", marginTop: "12px",
//                     }}>
//                       <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
//                         <span style={{ fontSize: "13px", fontWeight: "700", color: "#1a1a1a" }}>
//                           🧵 {profile.name} replied
//                         </span>
//                         <span style={{ fontSize: "11px", color: "#9ca3af" }}>{new Date(review.reply.created_at).toLocaleDateString()}</span>
//                       </div>
//                       <p style={{ fontSize: "13px", color: "#4b5563", margin: 0 }}>{review.reply.text}</p>
//                     </div>
//                   )}
//                 </div>
//               ))}
//             </div>
//           )
//           }
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { reviewApi } from "../../review_api.jsx";
import { postsService } from "../../posts_api.jsx";
import { authService } from "../../api.jsx";
import { toast } from "react-toastify";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getUser = () => {
  try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
};
const isLoggedIn = () => !!localStorage.getItem("accessToken");

// ─── Sub-components ───────────────────────────────────────────────────────────
const StarRating = ({ value, readOnly = true, onChange }) => (
  <div style={{ display: "flex", gap: "3px" }}>
    {[1, 2, 3, 4, 5].map((star) => (
      <span key={star}
        onClick={() => !readOnly && onChange?.(star)}
        style={{
          fontSize: "16px",
          cursor: readOnly ? "default" : "pointer",
          color: star <= value ? "#f59e0b" : "#d1d5db",
        }}>★</span>
    ))}
  </div>
);

const Avatar = ({ name, avatar, size = 40 }) => {
  const initials = name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "?";
  return avatar ? (
    <img src={avatar} alt={name} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
  ) : (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: "#1a1a1a", color: "white", flexShrink: 0,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.38, fontWeight: "700", letterSpacing: "-0.5px",
    }}>{initials}</div>
  );
};

const RoleBadge = ({ role }) => (
  <span style={{
    display: "inline-block",
    background: role === "designer" ? "#fef3c7" : "#f0fdf4",
    color: role === "designer" ? "#92400e" : "#166534",
    border: `1px solid ${role === "designer" ? "#fde68a" : "#bbf7d0"}`,
    borderRadius: "20px", padding: "3px 12px",
    fontSize: "12px", fontWeight: "600", textTransform: "capitalize",
  }}>{role}</span>
);

// ─── Post Card ────────────────────────────────────────────────────────────────
const PostCard = ({ post }) => {
  const [expanded, setExpanded] = useState(false);
  const media = post.media || [];

  return (
    <div style={{
      background: "white", border: "1px solid #e5e7eb",
      borderRadius: "14px", overflow: "hidden",
      boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
      transition: "transform 0.2s, box-shadow 0.2s",
    }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.05)";
      }}
    >
      {media.length > 0 && (
        <div style={{ position: "relative", background: "#f3f4f6", aspectRatio: "1", overflow: "hidden" }}>
          {media[0].media_type === "video" ? (
            <video src={media[0].file_url} style={{ width: "100%", height: "100%", objectFit: "cover" }} muted playsInline />
          ) : (
            <img src={media[0].file_url} alt="post" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          )}
          {media.length > 1 && (
            <div style={{
              position: "absolute", top: "8px", right: "8px",
              background: "rgba(0,0,0,0.6)", color: "white",
              borderRadius: "12px", padding: "2px 8px", fontSize: "11px", fontWeight: "600",
            }}>+{media.length - 1}</div>
          )}
        </div>
      )}
      <div style={{ padding: "14px" }}>
        {post.caption && (
          <p style={{ fontSize: "13px", color: "#374151", margin: "0 0 10px", lineHeight: "1.5" }}>
            {expanded || post.caption.length <= 80
              ? post.caption
              : <>{post.caption.slice(0, 80)}… <span onClick={() => setExpanded(true)} style={{ color: "#6b7280", cursor: "pointer", fontSize: "12px" }}>more</span></>
            }
          </p>
        )}
        <div style={{ display: "flex", gap: "16px", fontSize: "12px", color: "#9ca3af" }}>
          <span>❤️ {post.likes_count}</span>
          <span>💬 {post.comments_count}</span>
          <span style={{ marginLeft: "auto" }}>{new Date(post.created_at).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
};

// ─── Top Review Card ──────────────────────────────────────────────────────────
const TopReviewCard = ({ review }) => (
  <div style={{
    background: "white", border: "1px solid #e5e7eb",
    borderRadius: "14px", padding: "18px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
    position: "relative", overflow: "hidden",
  }}>
    <div style={{
      position: "absolute", top: "-4px", right: "16px",
      fontSize: "72px", color: "#f3f4f6", fontFamily: "Georgia, serif",
      lineHeight: 1, pointerEvents: "none", userSelect: "none",
    }}>"</div>
    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
      <Avatar name={review.reviewer_name} avatar={review.reviewer_avatar} size={36} />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: "700", fontSize: "14px", color: "#111" }}>{review.reviewer_name}</div>
        <div style={{ fontSize: "11px", color: "#9ca3af" }}>{new Date(review.created_at).toLocaleDateString()}</div>
      </div>
      <StarRating value={review.rating} />
    </div>
    <p style={{ fontSize: "14px", color: "#4b5563", lineHeight: "1.6", margin: 0, fontStyle: "italic" }}>
      "{review.text.length > 140 ? review.text.slice(0, 140) + "…" : review.text}"
    </p>
  </div>
);

// ─── Stat Box ─────────────────────────────────────────────────────────────────
const StatBox = ({ value, label, icon }) => (
  <div style={{
    background: "white", border: "1px solid #e5e7eb",
    borderRadius: "12px", padding: "16px 20px", textAlign: "center",
    flex: 1, minWidth: "80px",
  }}>
    <div style={{ fontSize: "22px", marginBottom: "2px" }}>{icon}</div>
    <div style={{ fontSize: "22px", fontWeight: "800", color: "#1a1a1a", lineHeight: 1.1 }}>{value}</div>
    <div style={{ fontSize: "11px", color: "#9ca3af", marginTop: "4px", fontWeight: "500" }}>{label}</div>
  </div>
);

// ─── Inline Review Form ───────────────────────────────────────────────────────
const labelStyle = { display: "block", fontSize: "13px", fontWeight: "600", color: "#374151", marginBottom: "6px" };
const btnStyle = (bg, padding = "10px 20px") => ({
  background: bg, color: "white", border: "none", borderRadius: "8px",
  padding, fontSize: "14px", fontWeight: "600", cursor: "pointer",
});

const InlineReviewForm = ({ onSubmit, onCancel }) => {
  const [text, setText] = useState("");
  const [rating, setRating] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!text.trim()) return toast.error("Review text is required");
    if (!rating) return toast.error("Please select a rating");
    setLoading(true);
    await onSubmit(text, rating);
    setLoading(false);
  };

  return (
    <div style={{
      background: "#f9fafb", border: "1px solid #e5e7eb",
      borderRadius: "14px", padding: "20px", marginBottom: "20px",
    }}>
      <h3 style={{ fontSize: "16px", fontWeight: "700", margin: "0 0 16px", color: "#1a1a1a" }}>✍️ Write a Review</h3>
      <div style={{ marginBottom: "12px" }}>
        <label style={labelStyle}>Rating</label>
        <div style={{ display: "flex", gap: "4px" }}>
          {[1, 2, 3, 4, 5].map((star) => (
            <span key={star} onClick={() => setRating(star)} style={{
              fontSize: "24px", cursor: "pointer",
              color: star <= rating ? "#f59e0b" : "#d1d5db",
              transition: "color 0.15s",
            }}>★</span>
          ))}
        </div>
      </div>
      <div style={{ marginBottom: "16px" }}>
        <label style={labelStyle}>Your Review</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder="Share your experience with this professional..."
          style={{
            width: "100%", padding: "10px 12px",
            border: "1px solid #e5e7eb", borderRadius: "8px",
            fontSize: "14px", resize: "vertical", outline: "none",
            fontFamily: "inherit", boxSizing: "border-box",
          }}
        />
      </div>
      <div style={{ display: "flex", gap: "10px" }}>
        <button onClick={handleSubmit} disabled={loading} style={btnStyle("#1a1a1a")}>
          {loading ? "Submitting..." : "Submit Review"}
        </button>
        <button onClick={onCancel} style={btnStyle("#6b7280")}>Cancel</button>
      </div>
    </div>
  );
};

// ─── Edit Profile Modal ───────────────────────────────────────────────────────
const EditProfileModal = ({ profile, onSave, onClose }) => {
  const [form, setForm] = useState({
    first_name: profile.name?.split(" ")[0] || "",
    last_name: profile.name?.split(" ").slice(1).join(" ") || "",
    business_name: profile.business_name || "",
    specialization: profile.specialization || "",
    experience: profile.experience || "",
    bio: profile.bio || "",
  });
  const [loading, setLoading] = useState(false);

  const inputStyle = {
    width: "100%", padding: "10px 12px",
    border: "1.5px solid #e5e7eb", borderRadius: "8px",
    fontSize: "14px", outline: "none", fontFamily: "inherit",
    boxSizing: "border-box", color: "#1a1a1a",
    transition: "border-color 0.2s",
  };

  const handleSave = async () => {
    setLoading(true);
    await onSave(form);
    setLoading(false);
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)",
      zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center",
      padding: "20px",
    }}>
      <div style={{
        background: "white", borderRadius: "20px", padding: "28px",
        width: "100%", maxWidth: "480px", maxHeight: "90vh",
        overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
      }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <h2 style={{ margin: 0, fontSize: "20px", fontWeight: "800", color: "#1a1a1a" }}>Edit Profile</h2>
          <button onClick={onClose} style={{
            background: "none", border: "none", cursor: "pointer",
            fontSize: "20px", color: "#6b7280", padding: "4px",
          }}>✕</button>
        </div>

        {/* Fields */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ display: "flex", gap: "12px" }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>First Name</label>
              <input
                style={inputStyle}
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                onFocus={(e) => e.target.style.borderColor = "#1a1a1a"}
                onBlur={(e) => e.target.style.borderColor = "#e5e7eb"}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Last Name</label>
              <input
                style={inputStyle}
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                onFocus={(e) => e.target.style.borderColor = "#1a1a1a"}
                onBlur={(e) => e.target.style.borderColor = "#e5e7eb"}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Business / Professional Name</label>
            <input
              style={inputStyle}
              value={form.business_name}
              onChange={(e) => setForm({ ...form, business_name: e.target.value })}
              placeholder="Your business name"
              onFocus={(e) => e.target.style.borderColor = "#1a1a1a"}
              onBlur={(e) => e.target.style.borderColor = "#e5e7eb"}
            />
          </div>

          <div>
            <label style={labelStyle}>Specialization</label>
            <input
              style={inputStyle}
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              placeholder="e.g., Bridal wear, Casual, Lehenga"
              onFocus={(e) => e.target.style.borderColor = "#1a1a1a"}
              onBlur={(e) => e.target.style.borderColor = "#e5e7eb"}
            />
          </div>

          <div>
            <label style={labelStyle}>Experience</label>
            <select
              style={{ ...inputStyle, background: "white" }}
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
            >
              <option value="">Select experience</option>
              <option value="0-1">0-1 years</option>
              <option value="1-3">1-3 years</option>
              <option value="3-5">3-5 years</option>
              <option value="5-10">5-10 years</option>
              <option value="10+">10+ years</option>
            </select>
          </div>

          <div>
            <label style={labelStyle}>Bio</label>
            <textarea
              style={{ ...inputStyle, resize: "vertical", minHeight: "80px" }}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Tell clients about yourself, your style, your passion..."
              onFocus={(e) => e.target.style.borderColor = "#1a1a1a"}
              onBlur={(e) => e.target.style.borderColor = "#e5e7eb"}
            />
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: "10px", marginTop: "24px" }}>
          <button
            onClick={handleSave}
            disabled={loading}
            style={{
              flex: 1, padding: "12px",
              background: "#1a1a1a", color: "white",
              border: "none", borderRadius: "10px",
              fontSize: "15px", fontWeight: "700", cursor: "pointer",
            }}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
          <button
            onClick={onClose}
            style={{
              padding: "12px 20px",
              background: "white", color: "#6b7280",
              border: "1.5px solid #e5e7eb", borderRadius: "10px",
              fontSize: "15px", fontWeight: "600", cursor: "pointer",
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function DesignerProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [reviewData, setReviewData] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("posts");
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const currentUser = getUser();
  const currentUserId = String(currentUser?.id || currentUser?.user_id || "");
  const isOwnProfile = currentUserId === String(userId);
  const isCustomer = currentUser?.role === "customer";

  useEffect(() => {
    if (!userId) return;
    loadAll();
  }, [userId]);

  const handleWriteReviewClick = () => {
    if (!isLoggedIn()) {
      navigate("/write-review-gate", { state: { from: `/profile/${userId}` } });
    } else {
      setShowReviewForm(true);
      setActiveTab("reviews");
      setTimeout(() => document.getElementById("review-form-anchor")?.scrollIntoView({ behavior: "smooth" }), 100);
    }
  };

  const handleCreateReview = async (text, rating) => {
    try {
      await reviewApi.createProfileReview(userId, text, rating);
      toast.success("Review submitted!");
      setShowReviewForm(false);
      loadAll();
    } catch (err) {
      toast.error(err?.response?.data?.error || "Failed to submit review");
    }
  };

  const handleSaveProfile = async (form) => {
    try {
      const result = await authService.updateProfile(form);
      if (result.success) {
        toast.success("Profile updated!");
        setShowEditModal(false);
        // Update localStorage user
        const updatedUser = { ...currentUser, ...form };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        loadAll();
      } else {
        toast.error(result.error?.message || "Failed to update profile");
      }
    } catch {
      toast.error("Failed to update profile");
    }
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const revRes = await reviewApi.getProfileReviews(userId);
      const revData = revRes.data;
      const user = revData?.reviewed_user || revData?.user || null;
      setProfile(user);

      const genRes = await reviewApi.getGeneralReviews();
      const generalReviews = (genRes.data?.reviews || []).filter((r) =>
        r.mentions?.some((m) => String(m.user_id) === String(userId))
      );

      const normalizedGeneral = generalReviews.map((r) => ({
        id: `gen_${r.id}`,
        reviewer_id: r.author_id,
        reviewer_name: r.author_name,
        reviewer_avatar: r.author_avatar,
        text: r.text,
        rating: r.rating,
        created_at: r.created_at,
        reply: r.replies?.length > 0 ? { text: r.replies[0].text, created_at: r.replies[0].created_at } : null,
        source: "general",
      }));

      const profileReviews = (revData?.reviews || []).map((r) => ({ ...r, source: "profile" }));
      const merged = [...profileReviews, ...normalizedGeneral];
      const rated = merged.filter((r) => r.rating > 0);
      const computedAvg = rated.length ? rated.reduce((sum, r) => sum + r.rating, 0) / rated.length : 0;

      setReviewData({ ...revData, reviews: merged, average_rating: computedAvg });

      const postRes = await postsService.getFeed();
      if (postRes.success) {
        const allPosts = postRes.data?.posts || postRes.data || [];
        setPosts(allPosts.filter((p) => String(p.author_id) === String(userId)));
      }
    } catch (err) {
      console.error("Profile load error:", err);
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
      <div style={{ textAlign: "center", color: "#9ca3af" }}>
        <div style={{ fontSize: "36px", marginBottom: "12px" }}>⏳</div>
        <p style={{ fontSize: "14px" }}>Loading profile...</p>
      </div>
    </div>
  );

  if (!profile) return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
      <div style={{ textAlign: "center", color: "#9ca3af" }}>
        <div style={{ fontSize: "48px", marginBottom: "12px" }}>🔍</div>
        <p>Profile not found.</p>
        <button onClick={() => navigate(-1)} style={{ marginTop: "12px", background: "#1a1a1a", color: "white", border: "none", borderRadius: "8px", padding: "10px 20px", cursor: "pointer", fontWeight: "600" }}>Go Back</button>
      </div>
    </div>
  );

  const reviews = reviewData?.reviews || [];
  const avgRating = parseFloat(reviewData?.average_rating) || 0;
  const avgRatingDisplay = avgRating > 0 ? avgRating.toFixed(1) : "—";
  const topReviews = [...reviews].sort((a, b) => b.rating - a.rating).slice(0, 2);
  const alreadyReviewed = reviews.some((r) => String(r.reviewer_id) === currentUserId);

  const tabStyle = (active) => ({
    padding: "10px 24px",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
    background: active ? "#1a1a1a" : "transparent",
    color: active ? "white" : "#6b7280",
    transition: "all 0.15s",
  });

  return (
    <div style={{ background: "#f9fafb", minHeight: "100vh" }}>

      {/* Edit Modal */}
      {showEditModal && (
        <EditProfileModal
          profile={profile}
          onSave={handleSaveProfile}
          onClose={() => setShowEditModal(false)}
        />
      )}

      {/* ── Back Button ── */}
      <div style={{ maxWidth: "860px", margin: "0 auto", padding: "20px 20px 0" }}>
        <button onClick={() => navigate(-1)} style={{
          background: "none", border: "none", cursor: "pointer",
          color: "#6b7280", fontSize: "14px", fontWeight: "500",
          display: "flex", alignItems: "center", gap: "6px", padding: "4px 0",
        }}>← Back</button>
      </div>

      {/* ── Profile Hero ── */}
      <div style={{ maxWidth: "860px", margin: "0 auto", padding: "20px" }}>
        <div style={{
          background: "white", border: "1px solid #e5e7eb",
          borderRadius: "20px", padding: "32px",
          boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
          marginBottom: "24px",
        }}>
          {/* Instagram-style header row */}
          <div style={{ display: "flex", gap: "32px", alignItems: "flex-start", flexWrap: "wrap" }}>

            {/* Avatar */}
            <div style={{ position: "relative" }}>
              <Avatar name={profile.name} avatar={profile.avatar} size={90} />
              {/* Online dot */}
              <div style={{
                position: "absolute", bottom: 4, right: 4,
                width: 16, height: 16, borderRadius: "50%",
                background: "#22c55e", border: "2.5px solid white",
              }} />
            </div>

            {/* Info */}
            <div style={{ flex: 1, minWidth: "200px" }}>
              {/* Name row */}
              <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "8px" }}>
                <h1 style={{ fontSize: "22px", fontWeight: "800", color: "#1a1a1a", margin: 0 }}>
                  {profile.name}
                </h1>
                <RoleBadge role={profile.role} />

                {/* Owner actions */}
                {isOwnProfile && (
                  <button
                    onClick={() => setShowEditModal(true)}
                    style={{
                      padding: "6px 16px",
                      background: "white", color: "#1a1a1a",
                      border: "1.5px solid #d1d5db", borderRadius: "8px",
                      fontSize: "13px", fontWeight: "600", cursor: "pointer",
                      transition: "all 0.15s",
                    }}
                    onMouseOver={(e) => e.currentTarget.style.borderColor = "#1a1a1a"}
                    onMouseOut={(e) => e.currentTarget.style.borderColor = "#d1d5db"}
                  >
                    ✏️ Edit Profile
                  </button>
                )}
              </div>

              {/* Instagram-style stats row */}
              <div style={{ display: "flex", gap: "28px", marginBottom: "14px" }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "18px", fontWeight: "800", color: "#1a1a1a" }}>{posts.length}</div>
                  <div style={{ fontSize: "12px", color: "#6b7280", fontWeight: "500" }}>posts</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "18px", fontWeight: "800", color: "#1a1a1a" }}>{reviews.length}</div>
                  <div style={{ fontSize: "12px", color: "#6b7280", fontWeight: "500" }}>reviews</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "18px", fontWeight: "800", color: "#1a1a1a" }}>
                    {avgRating > 0 ? (
                      <span style={{ display: "flex", alignItems: "center", gap: "4px", justifyContent: "center" }}>
                        ⭐ {avgRating.toFixed(1)}
                      </span>
                    ) : "—"}
                  </div>
                  <div style={{ fontSize: "12px", color: "#6b7280", fontWeight: "500" }}>rating</div>
                </div>
              </div>

              {/* Bio section */}
              <div>
                {profile.business_name && (
                  <div style={{ fontSize: "14px", fontWeight: "700", color: "#1a1a1a", marginBottom: "2px" }}>
                    🏪 {profile.business_name}
                  </div>
                )}
                {profile.specialization && (
                  <div style={{ fontSize: "13px", color: "#6b7280", marginBottom: "2px" }}>
                    ✦ {profile.specialization}
                  </div>
                )}
                {profile.experience && (
                  <div style={{ fontSize: "13px", color: "#6b7280", marginBottom: "4px" }}>
                    🗓 {profile.experience} years experience
                  </div>
                )}
                {profile.bio && (
                  <p style={{ fontSize: "14px", color: "#4b5563", margin: "6px 0 0", lineHeight: "1.6", maxWidth: "460px" }}>
                    {profile.bio}
                  </p>
                )}

                {/* Owner: show placeholder if no bio */}
                {isOwnProfile && !profile.bio && (
                  <p
                    style={{ fontSize: "13px", color: "#9ca3af", margin: "6px 0 0", cursor: "pointer", fontStyle: "italic" }}
                    onClick={() => setShowEditModal(true)}
                  >
                    + Add a bio to tell clients about yourself
                  </p>
                )}
              </div>
            </div>

            {/* Write Review CTA (visitors only) */}
            {!isOwnProfile && !alreadyReviewed && !showReviewForm && (isCustomer || !isLoggedIn()) && (
              <button
                onClick={handleWriteReviewClick}
                style={{
                  background: "#1a1a1a", color: "white", border: "none",
                  borderRadius: "10px", padding: "12px 22px",
                  fontSize: "14px", fontWeight: "600", cursor: "pointer",
                  whiteSpace: "nowrap", alignSelf: "flex-start",
                }}>✍️ Write Review</button>
            )}
          </div>
        </div>

        {/* ── Top Reviews Strip ── */}
        {topReviews.length > 0 && (
          <div style={{ marginBottom: "24px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
              <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#1a1a1a", margin: 0 }}>🏆 Top Reviews</h3>
              <button onClick={() => setActiveTab("reviews")} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "13px", color: "#6b7280", fontWeight: "500" }}>
                See all →
              </button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "14px" }}>
              {topReviews.map((r) => <TopReviewCard key={r.id} review={r} />)}
            </div>
          </div>
        )}

        {/* ── Tabs ── */}
        <div style={{
          display: "flex", gap: "4px", background: "#f3f4f6",
          borderRadius: "10px", padding: "4px", marginBottom: "20px",
          width: "fit-content",
        }}>
          <button style={tabStyle(activeTab === "posts")} onClick={() => setActiveTab("posts")}>
            🖼️ Posts {posts.length > 0 && `(${posts.length})`}
          </button>
          <button style={tabStyle(activeTab === "reviews")} onClick={() => setActiveTab("reviews")}>
            ⭐ Reviews {reviews.length > 0 && `(${reviews.length})`}
          </button>
        </div>

        {/* ── Posts Tab ── */}
        {activeTab === "posts" && (
          posts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 0", color: "#9ca3af" }}>
              <div style={{ fontSize: "48px", marginBottom: "12px" }}>🖼️</div>
              <p style={{ fontSize: "15px" }}>No posts yet.</p>
              {isOwnProfile && (
                <button
                  onClick={() => navigate("/feed")}
                  style={{ marginTop: "12px", background: "#1a1a1a", color: "white", border: "none", borderRadius: "8px", padding: "10px 20px", cursor: "pointer", fontWeight: "600" }}
                >
                  + Create your first post
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "16px" }}>
              {posts.map((post) => <PostCard key={post.id} post={post} />)}
            </div>
          )
        )}

        {/* ── Reviews Tab ── */}
        {activeTab === "reviews" && (
          <div>
            <div id="review-form-anchor" />
            {showReviewForm && (
              <InlineReviewForm
                onSubmit={handleCreateReview}
                onCancel={() => setShowReviewForm(false)}
              />
            )}
            {alreadyReviewed && !showReviewForm && (
              <div style={{
                background: "#eff6ff", border: "1px solid #bfdbfe",
                borderRadius: "10px", padding: "12px 16px",
                fontSize: "14px", color: "#1e40af", marginBottom: "16px",
              }}>
                ✓ You've already reviewed this professional.
              </div>
            )}
            {reviews.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 0", color: "#9ca3af" }}>
                <div style={{ fontSize: "48px", marginBottom: "12px" }}>✍️</div>
                <p>No reviews yet for this professional.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {reviews.map((review) => (
                  <div key={review.id} style={{
                    background: "white", border: "1px solid #e5e7eb",
                    borderRadius: "14px", padding: "20px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <Avatar name={review.reviewer_name} avatar={review.reviewer_avatar} size={36} />
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span style={{ fontWeight: "700", fontSize: "14px" }}>{review.reviewer_name}</span>
                            {review.source === "general" && (
                              <span style={{
                                fontSize: "10px", fontWeight: "600", padding: "2px 7px",
                                background: "#f0fdf4", color: "#166534",
                                border: "1px solid #bbf7d0", borderRadius: "20px",
                              }}>Community</span>
                            )}
                          </div>
                          <div style={{ fontSize: "12px", color: "#9ca3af" }}>{new Date(review.created_at).toLocaleDateString()}</div>
                        </div>
                      </div>
                      <StarRating value={review.rating} />
                    </div>
                    <p style={{ color: "#374151", fontSize: "14px", lineHeight: "1.6", margin: 0 }}>{review.text}</p>

                    {/* Reply — owner can reply */}
                    {review.reply ? (
                      <div style={{
                        background: "#f9fafb", border: "1px solid #e5e7eb",
                        borderRadius: "10px", padding: "12px 14px", marginTop: "12px",
                      }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                          <span style={{ fontSize: "13px", fontWeight: "700", color: "#1a1a1a" }}>
                            🧵 {profile.name} replied
                          </span>
                          <span style={{ fontSize: "11px", color: "#9ca3af" }}>{new Date(review.reply.created_at).toLocaleDateString()}</span>
                        </div>
                        <p style={{ fontSize: "13px", color: "#4b5563", margin: 0 }}>{review.reply.text}</p>
                      </div>
                    ) : isOwnProfile && review.source === "profile" && (
                      <ReplyBox reviewId={review.id} onReplied={loadAll} />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Inline Reply Box (owner only) ───────────────────────────────────────────
const ReplyBox = ({ reviewId, onReplied }) => {
  const [show, setShow] = useState(false);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      await reviewApi.replyToProfileReview(reviewId, text);
      toast.success("Reply posted!");
      setShow(false);
      onReplied();
    } catch {
      toast.error("Failed to post reply");
    } finally {
      setLoading(false);
    }
  };

  if (!show) return (
    <button
      onClick={() => setShow(true)}
      style={{
        marginTop: "10px", background: "none", border: "1px solid #e5e7eb",
        borderRadius: "8px", padding: "6px 14px", fontSize: "12px",
        fontWeight: "600", color: "#6b7280", cursor: "pointer",
      }}
    >
      💬 Reply
    </button>
  );

  return (
    <div style={{ marginTop: "12px" }}>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={2}
        placeholder="Write your reply..."
        style={{
          width: "100%", padding: "10px 12px",
          border: "1px solid #e5e7eb", borderRadius: "8px",
          fontSize: "13px", resize: "none", outline: "none",
          fontFamily: "inherit", boxSizing: "border-box",
        }}
      />
      <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{ padding: "8px 16px", background: "#1a1a1a", color: "white", border: "none", borderRadius: "8px", fontSize: "13px", fontWeight: "600", cursor: "pointer" }}
        >
          {loading ? "Posting..." : "Post Reply"}
        </button>
        <button
          onClick={() => setShow(false)}
          style={{ padding: "8px 16px", background: "white", color: "#6b7280", border: "1px solid #e5e7eb", borderRadius: "8px", fontSize: "13px", fontWeight: "600", cursor: "pointer" }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};