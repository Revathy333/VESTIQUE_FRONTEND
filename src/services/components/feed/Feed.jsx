import { useState, useEffect, useRef } from "react";
import { postsService } from "../../posts_api";
import { authService } from "../../api";
import { toast } from "react-toastify";

const C = {
  bg: "#07080b",
  card: "#111318",
  border: "#1e2128",
  gold: "#c8a96e",
  text: "#e8e0d0",
  textMuted: "#5a5855",
  textSub: "#9c9488",
  danger: "#c0392b",
  success: "#27ae60",
};

const CREATOR_ROLES = ["designer", "tailor"];

// ── Create Post Modal ─────────────────────────────────────────────
const CreatePostModal = ({ onClose, onCreated }) => {
  const [caption, setCaption] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const handleFiles = (e) => {
    const selected = Array.from(e.target.files);
    setFiles(selected);
    setPreviews(
      selected.map((f) => ({
        url: URL.createObjectURL(f),
        type: f.type.startsWith("video") ? "video" : "image",
        name: f.name,
      })),
    );
  };

  const handleSubmit = async () => {
    if (!caption.trim() && files.length === 0) {
      toast.error("Add a caption or at least one image/video");
      return;
    }
    setLoading(true);
    try {
      // Step 1 — get presigned URLs from backend
      let mediaItems = [];
      if (files.length > 0) {
        const presignResult = await postsService.getPresignedUrls(
          files.map((f) => ({ filename: f.name, content_type: f.type })),
        );
        if (!presignResult.success) {
          toast.error(
            presignResult.error?.error || "Failed to get upload URLs",
          );
          setLoading(false);
          return;
        }
        const presignedUrls = presignResult.data.presigned_urls;

        // Step 2 — PUT files directly to S3 (no Django, no auth header)
        await Promise.all(
          presignedUrls.map(({ upload_url }, i) =>
            fetch(upload_url, {
              method: "PUT",
              headers: { "Content-Type": files[i].type },
              body: files[i],
            }).then((res) => {
              if (!res.ok)
                throw new Error(`S3 upload failed for ${files[i].name}`);
            }),
          ),
        );
        mediaItems = presignedUrls.map(({ s3_key, media_type }) => ({
          s3_key,
          media_type,
        }));
      }

      // Step 3 — create post with s3_keys
      const result = await postsService.createPost({
        caption,
        description,
        media: mediaItems,
      });
      if (result.success) {
        toast.success("Post published!");
        onCreated(result.data);
        onClose();
      } else {
        toast.error(result.error?.error || "Failed to create post");
      }
    } catch (err) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.85)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        style={{
          background: C.card,
          border: `1px solid ${C.border}`,
          borderRadius: 16,
          width: "100%",
          maxWidth: 520,
          maxHeight: "90vh",
          overflowY: "auto",
          padding: 32,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          <h3
            style={{ margin: 0, color: C.text, fontWeight: 500, fontSize: 18 }}
          >
            Create Post
          </h3>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: C.textMuted,
              fontSize: 24,
              cursor: "pointer",
            }}
          >
            ×
          </button>
        </div>

        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Share your work, ideas, or inspiration…"
          style={{
            width: "100%",
            background: "#0a0b0e",
            border: `1px solid ${C.border}`,
            borderRadius: 10,
            color: C.text,
            padding: "12px 14px",
            fontSize: 14,
            minHeight: 100,
            resize: "vertical",
            outline: "none",
            fontFamily: "inherit",
            boxSizing: "border-box",
            marginBottom: 16,
          }}
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description…"
          style={{
            width: "100%",
            background: "#0a0b0e",
            border: `1px solid ${C.border}`,
            borderRadius: 10,
            color: C.text,
            padding: "12px 14px",
            fontSize: 14,
            minHeight: 80,
            resize: "vertical",
            outline: "none",
            fontFamily: "inherit",
            boxSizing: "border-box",
            marginBottom: 16,
          }}
        />

        {/* Media previews */}
        {previews.length > 0 && (
          <div
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              marginBottom: 16,
            }}
          >
            {previews.map((p, i) => (
              <div
                key={i}
                style={{ position: "relative", width: 100, height: 100 }}
              >
                {p.type === "image" ? (
                  <img
                    src={p.url}
                    style={{
                      width: 100,
                      height: 100,
                      objectFit: "cover",
                      borderRadius: 8,
                    }}
                  />
                ) : (
                  <video
                    src={p.url}
                    style={{
                      width: 100,
                      height: 100,
                      objectFit: "cover",
                      borderRadius: 8,
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        )}

        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={() => fileRef.current.click()}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: 8,
              border: `1px solid ${C.border}`,
              background: "transparent",
              color: C.textSub,
              cursor: "pointer",
              fontSize: 13,
              fontFamily: "inherit",
            }}
          >
            📎 Add Photos / Videos
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: 8,
              border: "none",
              background: C.gold,
              color: "#080a0d",
              fontWeight: 700,
              cursor: "pointer",
              fontSize: 13,
              fontFamily: "inherit",
            }}
          >
            {loading ? "Publishing…" : "Publish Post"}
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/*,video/*"
          onChange={handleFiles}
          style={{ display: "none" }}
        />
      </div>
    </div>
  );
};

// ── Post Card ─────────────────────────────────────────────────────
const PostCard = ({ post, currentUser, onLike, onComment, onDelete }) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [mediaIndex, setMediaIndex] = useState(0);
  const [lightbox, setLightbox] = useState(null);
  const canInteract = true; // all logged-in users can like and comment

  const [showMenu, setShowMenu] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editCaption, setEditCaption] = useState(post.caption);
  const [expanded, setExpanded] = useState(false);
  // ADD with other edit states
  const [editDescription, setEditDescription] = useState(
    post.description || "",
  );

  const CAPTION_LIMIT = 120;
  const isLong = post.caption && post.caption.length > CAPTION_LIMIT;

  const handleComment = async () => {
    if (!commentText.trim()) return;
    await onComment(post.id, commentText);
    setCommentText("");
  };

  const timeAgo = (iso) => {
    const diff = (Date.now() - new Date(iso)) / 1000;
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const roleColor = {
    designer: "#bf7cff",
    tailor: "#ffd77c",
    customer: "#7cb3ff",
    boutique: "#7cff9a",
  };

  return (
    <>
      <div
        style={{
          background: C.card,
          border: `1px solid ${C.border}`,
          borderRadius: 16,
          marginBottom: 20,
          overflow: "hidden",
        }}
      >
        {/* Author header */}
        <div
          style={{
            padding: "16px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #c8a96e, #8a7048)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#080a0d",
                fontWeight: 700,
                fontSize: 16,
                overflow: "hidden",
              }}
            >
              {post.author_avatar ? (
                <img
                  src={post.author_avatar}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                post.author_name[0].toUpperCase()
              )}
            </div>
            <div>
              <div style={{ color: C.text, fontWeight: 600, fontSize: 14 }}>
                {post.author_name}
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span
                  style={{
                    color: roleColor[post.author_role] || C.textSub,
                    fontSize: 11,
                    fontFamily: "monospace",
                    fontWeight: 600,
                  }}
                >
                  {post.author_role}
                </span>
                <span style={{ color: C.textMuted, fontSize: 11 }}>
                  {timeAgo(post.created_at)}
                </span>
              </div>
            </div>
          </div>
          {/* {post.is_owner && (
            <button
              onClick={() => onDelete(post.id)}
              style={{
                background: "none",
                border: "none",
                color: C.textMuted,
                cursor: "pointer",
                fontSize: 18,
                lineHeight: 1,
              }}
            >
              ⋯
            </button>
          )} */}
          {post.is_owner && (
            <div style={{ position: "relative" }}>
              <button
                onClick={() => setShowMenu((v) => !v)}
                style={{
                  background: "none",
                  border: "none",
                  color: C.textMuted,
                  cursor: "pointer",
                  fontSize: 18,
                  lineHeight: 1,
                }}
              >
                ⋯
              </button>

              {showMenu && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: 28,
                    zIndex: 10,
                    background: "#1a1d24",
                    border: `1px solid ${C.border}`,
                    borderRadius: 8,
                    overflow: "hidden",
                    minWidth: 120,
                  }}
                >
                  <button
                    onClick={() => {
                      setShowEdit(true);
                      setShowMenu(false);
                    }}
                    style={{
                      display: "block",
                      width: "100%",
                      padding: "10px 16px",
                      background: "none",
                      border: "none",
                      color: C.text,
                      cursor: "pointer",
                      textAlign: "left",
                      fontSize: 13,
                    }}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => {
                      onDelete(post.id);
                      setShowMenu(false);
                    }}
                    style={{
                      display: "block",
                      width: "100%",
                      padding: "10px 16px",
                      background: "none",
                      border: "none",
                      color: C.danger,
                      cursor: "pointer",
                      textAlign: "left",
                      fontSize: 13,
                    }}
                  >
                    🗑️ Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        {/* Caption */}
        {post.caption && (
          <div
            style={{
              padding: "0 20px 14px",
              color: C.text,
              fontSize: 14,
              lineHeight: 1.6,
            }}
          >
            {isLong && !expanded ? (
              <>
                {post.caption.slice(0, CAPTION_LIMIT)}…{" "}
                <span
                  onClick={() => setExpanded(true)}
                  style={{ color: C.gold, cursor: "pointer", fontSize: 13 }}
                >
                  View more
                </span>
              </>
            ) : (
              <>
                {post.caption}{" "}
                {isLong && (
                  <span
                    onClick={() => setExpanded(false)}
                    style={{ color: C.gold, cursor: "pointer", fontSize: 13 }}
                  >
                    Show less
                  </span>
                )}
              </>
            )}
          </div>
        )}
        {/* Media */}
        {post.media.length > 0 && (
          <div style={{ position: "relative" }}>
            {post.media[mediaIndex].media_type === "image" ? (
              <img
                src={post.media[mediaIndex].file_url}
                onClick={() => setLightbox(post.media[mediaIndex].file_url)}
                style={{
                  width: "100%",
                  maxHeight: 500,
                  objectFit: "cover",
                  cursor: "zoom-in",
                  display: "block",
                }}
              />
            ) : (
              <video
                src={post.media[mediaIndex].file_url}
                controls
                style={{
                  width: "100%",
                  maxHeight: 500,
                  display: "block",
                  background: "#000",
                }}
              />
            )}
            {/* Multi-media navigation dots */}
            {post.media.length > 1 && (
              <div
                style={{
                  position: "absolute",
                  bottom: 10,
                  left: 0,
                  right: 0,
                  display: "flex",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                {post.media.map((_, i) => (
                  <div
                    key={i}
                    onClick={() => setMediaIndex(i)}
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background:
                        i === mediaIndex ? C.gold : "rgba(255,255,255,0.4)",
                      cursor: "pointer",
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}
        {post.description && (
          <div
            style={{ padding: "0 20px 12px", fontSize: 14, lineHeight: 1.6 }}
          >
            <div
              style={{
                display: "-webkit-box",
                WebkitLineClamp: expanded ? "unset" : 3,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                color: C.textSub,
                whiteSpace: "pre-wrap",
              }}
            >
              {post.description}
            </div>
            {!expanded &&
              (post.description.split("\n").length > 3 ||
                post.description.length > 180) && (
                <span
                  onClick={() => setExpanded(true)}
                  style={{
                    color: C.textMuted,
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  more
                </span>
              )}
            {expanded && (
              <span
                onClick={() => setExpanded(false)}
                style={{
                  color: C.textMuted,
                  fontSize: 13,
                  cursor: "pointer",
                  display: "block",
                  marginTop: 4,
                }}
              >
                Show less
              </span>
            )}
          </div>
        )}
        {/* Actions */}
        <div
          style={{
            padding: "12px 20px",
            display: "flex",
            gap: 20,
            alignItems: "center",
            borderTop: `1px solid ${C.border}`,
          }}
        >
          <button
            onClick={() => onLike(post.id)}
            style={{
              background: "none",
              border: "none",
              color: post.user_liked ? "#e74c3c" : C.textMuted,
              cursor: "pointer",
              fontSize: 14,
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontFamily: "inherit",
            }}
          >
            {post.user_liked ? "❤️" : "🤍"} {post.likes_count}
          </button>
          <button
            onClick={() => setShowComments(!showComments)}
            style={{
              background: "none",
              border: "none",
              color: C.textMuted,
              cursor: "pointer",
              fontSize: 14,
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontFamily: "inherit",
            }}
          >
            💬 {post.comments_count}
          </button>
        </div>
        {/* Comments section */}
        {showComments && (
          <div
            style={{
              padding: "0 20px 16px",
              borderTop: `1px solid ${C.border}`,
            }}
          >
            {post.comments.map((c) => (
              <div
                key={c.id}
                style={{
                  padding: "10px 0",
                  borderBottom: `1px solid ${C.border}`,
                  display: "flex",
                  gap: 10,
                }}
              >
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #c8a96e, #8a7048)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#080a0d",
                    fontWeight: 700,
                    fontSize: 11,
                    flexShrink: 0,
                  }}
                >
                  {c.author_name[0].toUpperCase()}
                </div>
                <div>
                  <span
                    style={{ color: C.gold, fontSize: 12, fontWeight: 600 }}
                  >
                    {c.author_name}{" "}
                  </span>
                  <span style={{ color: C.text, fontSize: 13 }}>{c.text}</span>
                </div>
              </div>
            ))}

            {/* Comment input — only for designers/tailors */}
            {canInteract && (
              <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleComment()}
                  placeholder="Write a comment…"
                  style={{
                    flex: 1,
                    background: "#0a0b0e",
                    border: `1px solid ${C.border}`,
                    borderRadius: 8,
                    color: C.text,
                    padding: "8px 12px",
                    fontSize: 13,
                    outline: "none",
                    fontFamily: "inherit",
                  }}
                />
                <button
                  onClick={handleComment}
                  style={{
                    padding: "8px 16px",
                    borderRadius: 8,
                    border: "none",
                    background: C.gold,
                    color: "#080a0d",
                    fontWeight: 700,
                    cursor: "pointer",
                    fontSize: 13,
                    fontFamily: "inherit",
                  }}
                >
                  Post
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {showEdit && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.85)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <div
            style={{
              background: C.card,
              border: `1px solid ${C.border}`,
              borderRadius: 16,
              width: "100%",
              maxWidth: 480,
              padding: 32,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <h3
                style={{
                  margin: 0,
                  color: C.text,
                  fontWeight: 500,
                  fontSize: 18,
                }}
              >
                Edit Post
              </h3>
              <button
                onClick={() => setShowEdit(false)}
                style={{
                  background: "none",
                  border: "none",
                  color: C.textMuted,
                  fontSize: 24,
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>

            <textarea
              value={editCaption}
              onChange={(e) => setEditCaption(e.target.value)}
              style={{
                width: "100%",
                background: "#0a0b0e",
                border: `1px solid ${C.border}`,
                borderRadius: 10,
                color: C.text,
                padding: "12px 14px",
                fontSize: 14,
                minHeight: 100,
                resize: "vertical",
                outline: "none",
                fontFamily: "inherit",
                boxSizing: "border-box",
                marginBottom: 16,
              }}
            />

            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Description…"
              style={{
                width: "100%",
                background: "#0a0b0e",
                border: `1px solid ${C.border}`,
                borderRadius: 10,
                color: C.text,
                padding: "12px 14px",
                fontSize: 14,
                minHeight: 80,
                resize: "vertical",
                outline: "none",
                fontFamily: "inherit",
                boxSizing: "border-box",
                marginBottom: 16,
              }}
            />

            <div
              style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}
            >
              <button
                onClick={() => setShowEdit(false)}
                style={{
                  padding: "9px 20px",
                  borderRadius: 8,
                  border: `1px solid ${C.border}`,
                  background: "transparent",
                  color: C.textSub,
                  cursor: "pointer",
                  fontSize: 13,
                  fontFamily: "inherit",
                }}
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  const result = await postsService.editPost(
                    post.id,
                    editCaption,
                    editDescription,
                  );
                  if (result.success) {
                    post.caption = result.data.caption;
                    post.description = result.data.description;
                    setShowEdit(false);
                    toast.success("Post updated!");
                  } else {
                    toast.error(result.error?.error || "Failed to update post");
                  }
                }}
                style={{
                  padding: "9px 20px",
                  borderRadius: 8,
                  border: "none",
                  background: C.gold,
                  color: "#080a0d",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontSize: 13,
                  fontFamily: "inherit",
                }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 2000,
            background: "rgba(0,0,0,0.95)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <button
            onClick={() => setLightbox(null)}
            style={{
              position: "fixed",
              top: 20,
              right: 24,
              width: 40,
              height: 40,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.12)",
              border: "none",
              color: "#fff",
              fontSize: 22,
              cursor: "pointer",
              zIndex: 2001,
            }}
          >
            ×
          </button>
          <img
            src={lightbox}
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: "90vw",
              maxHeight: "90vh",
              borderRadius: 8,
              objectFit: "contain",
            }}
          />
        </div>
      )}
    </>
  );
};

// ── Main Feed Page ────────────────────────────────────────────────
const Feed = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const currentUser = authService.getCurrentUser();
  const canCreate = CREATOR_ROLES.includes(currentUser?.role);

  const loadPosts = async () => {
    setLoading(true);
    const result = await postsService.getFeed();
    if (result.success) setPosts(result.data.posts);
    else toast.error("Failed to load feed");
    setLoading(false);
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleLike = async (postId) => {
    const result = await postsService.toggleLike(postId);
    if (result.success) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                user_liked: result.data.liked,
                likes_count: result.data.likes_count,
              }
            : p,
        ),
      );
    }
  };

  const handleComment = async (postId, text) => {
    const result = await postsService.addComment(postId, text);
    if (result.success) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                comments: [...p.comments, result.data],
                comments_count: p.comments_count + 1,
              }
            : p,
        ),
      );
    } else {
      toast.error(result.error?.error || "Failed to comment");
    }
  };

  const handleDelete = async (postId) => {
    const result = await postsService.deletePost(postId);
    if (result.success) {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      toast.success("Post deleted");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: C.bg,
        fontFamily: "'DM Sans', -apple-system, sans-serif",
      }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&display=swap');`}</style>

      {/* Top bar */}
      <div
        style={{
          background: "#0a0c10",
          borderBottom: `1px solid ${C.border}`,
          padding: "14px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 24,
              height: 24,
              border: `1.5px solid ${C.gold}`,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 6,
                height: 6,
                background: C.gold,
                borderRadius: "50%",
              }}
            />
          </div>
          <span
            style={{
              color: C.gold,
              fontSize: 16,
              letterSpacing: "0.2em",
              fontWeight: 700,
            }}
          >
            VESTIQUE
          </span>
          <span style={{ color: C.textMuted, fontSize: 12, marginLeft: 4 }}>
            / Feed
          </span>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {canCreate && (
            <button
              onClick={() => setShowCreate(true)}
              style={{
                padding: "8px 18px",
                borderRadius: 8,
                border: `1px solid ${C.gold}`,
                background: "transparent",
                color: C.gold,
                fontWeight: 600,
                cursor: "pointer",
                fontSize: 13,
                fontFamily: "inherit",
              }}
            >
              + New Post
            </button>
          )}
          <button
            onClick={() => window.history.back()}
            style={{
              padding: "8px 18px",
              borderRadius: 8,
              border: `1px solid ${C.border}`,
              background: "transparent",
              color: C.textSub,
              cursor: "pointer",
              fontSize: 13,
              fontFamily: "inherit",
            }}
          >
            ← Back
          </button>
        </div>
      </div>

      {/* Feed content */}
      <div
        style={{ maxWidth: 620, margin: "32px auto", padding: "0 16px 80px" }}
      >
        {loading ? (
          <div
            style={{
              color: C.textMuted,
              textAlign: "center",
              padding: 60,
              fontStyle: "italic",
            }}
          >
            Loading feed…
          </div>
        ) : posts.length === 0 ? (
          <div
            style={{
              background: C.card,
              border: `1px solid ${C.border}`,
              borderRadius: 16,
              padding: 60,
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 40, marginBottom: 16 }}>✨</div>
            <div style={{ color: C.text, fontSize: 16, marginBottom: 8 }}>
              No posts yet
            </div>
            <div style={{ color: C.textMuted, fontSize: 13 }}>
              {canCreate
                ? "Be the first to share your work!"
                : "Designers and tailors haven't posted yet."}
            </div>
          </div>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUser={currentUser}
              onLike={handleLike}
              onComment={handleComment}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      {showCreate && (
        <CreatePostModal
          onClose={() => setShowCreate(false)}
          onCreated={(newPost) => setPosts((prev) => [newPost, ...prev])}
        />
      )}
    </div>
  );
};

export default Feed;
