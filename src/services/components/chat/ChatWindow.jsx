import { useState, useEffect, useRef, useCallback } from "react";
import { chatService, wsManager } from "../../chat_api";
import { authService } from "../../api";

// ─── Static Styles ────────────────────────────────────────────────────────────

const styles = {
  container: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    height: "100%",
    background: "#f9fafb",
    overflow: "visible",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "16px 24px",
    background: "white",
    borderBottom: "1px solid #e5e7eb",
    flexShrink: 0,
  },
  headerAvatar: {
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    background: "#1a1a1a",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontWeight: "700",
    fontSize: "15px",
    position: "relative",
    flexShrink: 0,
    overflow: "hidden",
  },
  headerAvatarImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: "50%",
  },
  headerOnlineDot: {
    position: "absolute",
    bottom: "1px",
    right: "1px",
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    background: "#22c55e",
    border: "2px solid white",
  },
  headerInfo: { flex: 1, minWidth: 0 },
  headerName: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#1a1a1a",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  headerStatus: { fontSize: "12px", color: "#6b7280", marginTop: "1px" },
  headerStatusOnline: { fontSize: "12px", color: "#22c55e", marginTop: "1px", fontWeight: "600" },
  messagesArea: {
    flex: 1,
    overflowY: "auto",
    overflowX: "visible", 
    padding: "24px",
    position: "relative", 
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  dateDivider: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    margin: "16px 0 8px",
  },
  dateLine: { flex: 1, height: "1px", background: "#e5e7eb" },
  dateText: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#9ca3af",
    whiteSpace: "nowrap",
    letterSpacing: "0.5px",
  },
  messageRow: {
    display: "flex",
    alignItems: "flex-end",
    gap: "8px",
    marginBottom: "2px",
  },
  messageRowOwn: { flexDirection: "row-reverse" },
  bubble: {
    maxWidth: "65%",
    padding: "10px 14px",
    borderRadius: "18px",
    fontSize: "14px",
    lineHeight: "1.5",
    wordBreak: "break-word",
  },
  bubbleOther: {
    background: "white",
    color: "#1a1a1a",
    borderBottomLeftRadius: "4px",
    boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
    border: "1px solid #e5e7eb",
  },
  bubbleOwn: {
    background: "#1a1a1a",
    color: "white",
    borderBottomRightRadius: "4px",
  },
  messageTime: {
    fontSize: "10px",
    color: "#9ca3af",
    flexShrink: 0,
    alignSelf: "flex-end",
    marginBottom: "4px",
  },
  readTick: {
    fontSize: "11px",
    color: "#ffffff",
    fontWeight: "700",
    alignSelf: "flex-end",
    marginBottom: "4px",
    flexShrink: 0,
  },
  typingRow: {
    display: "flex",
    alignItems: "flex-end",
    gap: "8px",
    marginBottom: "8px",
  },
  typingBubble: {
    background: "white",
    border: "1px solid #e5e7eb",
    borderRadius: "18px",
    borderBottomLeftRadius: "4px",
    padding: "12px 16px",
    display: "flex",
    gap: "4px",
    alignItems: "center",
    boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
  },
  typingDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: "#9ca3af",
  },
  emptyMessages: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    color: "#9ca3af",
  },
  emptyIcon: { fontSize: "48px" },
  emptyTitle: { fontSize: "16px", fontWeight: "600", color: "#6b7280" },
  emptySubtitle: { fontSize: "13px" },
  noChatSelected: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "16px",
    color: "#9ca3af",
    background: "#f9fafb",
  },
  noChatIcon: { fontSize: "56px" },
  noChatTitle: { fontSize: "20px", fontWeight: "700", color: "#6b7280" },
  noChatSubtitle: {
    fontSize: "14px",
    textAlign: "center",
    maxWidth: "260px",
    lineHeight: "1.6",
  },
  inputArea: {
    padding: "16px 24px",
    background: "white",
    borderTop: "1px solid #e5e7eb",
    flexShrink: 0,
  },
  inputRow: {
    display: "flex",
    alignItems: "flex-end",
    gap: "10px",
    background: "#f9fafb",
    border: "2px solid #e5e7eb",
    borderRadius: "14px",
    padding: "8px 8px 8px 16px",
    transition: "border-color 0.2s",
  },
  textarea: {
    flex: 1,
    border: "none",
    outline: "none",
    background: "transparent",
    fontSize: "14px",
    color: "#1a1a1a",
    resize: "none",
    lineHeight: "1.5",
    minHeight: "24px",
    maxHeight: "120px",
    fontFamily: "inherit",
    padding: "2px 0",
  },
  sendBtn: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    background: "#1a1a1a",
    border: "none",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    flexShrink: 0,
    transition: "all 0.2s ease",
  },
  sendBtnDisabled: {
    background: "#e5e7eb",
    cursor: "not-allowed",
  },
};

// ─── Icons ────────────────────────────────────────────────────────────────────

const SendIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getInitials = (user) =>
  `${user?.first_name?.[0] || ""}${user?.last_name?.[0] || ""}`.toUpperCase() || "?";

const formatTime = (dateStr) =>
  new Date(dateStr).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const formatDateLabel = (dateStr) => {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" });
};

const groupMessagesByDate = (messages) => {
  const groups = [];
  let lastDate = null;
  for (const msg of messages) {
    const label = formatDateLabel(msg.created_at);
    if (label !== lastDate) { groups.push({ type: "divider", label }); lastDate = label; }
    groups.push({ type: "message", ...msg });
  }
  return groups;
};

// ─── Typing Indicator ─────────────────────────────────────────────────────────

const TypingIndicator = () => (
  <div style={styles.typingRow}>
    <div style={styles.typingBubble}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{
          ...styles.typingDot,
          animation: `typingBounce 1s ease-in-out ${i * 0.15}s infinite`,
        }} />
      ))}
    </div>
    <style>{`@keyframes typingBounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-5px)} }`}</style>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const ChatWindow = ({ selectedUser, onNewMessage }) => {
  const currentUser = authService.getCurrentUser();
  const currentUserId = Number(currentUser?.id);
  const currentUserIdRef = useRef(currentUserId);

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [menuOpenId, setMenuOpenId] = useState(null); // ← tracks which message menu is open

  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const inputRowRef = useRef(null);
  const typingTimerRef = useRef(null);
  const selectedUserRef = useRef(selectedUser);
  useEffect(() => { selectedUserRef.current = selectedUser; }, [selectedUser]);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // ── Load history when selected user changes ──
  useEffect(() => {
    if (!selectedUser) return;
    const load = async () => {
      setLoading(true);
      setMessages([]);
      setIsTyping(false);
      const result = await chatService.getHistory(selectedUser.id, currentUserId);
      if (result.success) setMessages(result.data);
      setLoading(false);
      wsManager.markRead(selectedUser.id);
    };
    load();
  }, [selectedUser?.id]);

  // ── Scroll to bottom when messages change ──
  useEffect(() => { setTimeout(scrollToBottom, 80); }, [messages.length]);

  // ── Close menu when clicking outside ──
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest("[data-delete-menu]")) {
        setMenuOpenId(null);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // ── Register WS listener ONCE ──
  useEffect(() => {
    const handleEvent = (data) => {
      const active = selectedUserRef.current;

      // ── Incoming / outgoing message ──
      if (data.type === "message") {
        const from = Number(data.from);
        const to = Number(data.to);
        const meId = currentUserIdRef.current;
        const activeId = Number(active?.id);

        const isRelevant =
          (from === activeId && to === meId) ||
          (from === meId && to === activeId);

        if (isRelevant) {
          setMessages((prev) => {
            const withoutTemp = prev.filter(
              (m) => !(m.isTemp && m.content === data.content && Number(m.sender_id) === from)
            );
            if (withoutTemp.some((m) => m.id === data.id)) return withoutTemp;
            return [...withoutTemp, {
              id: data.id,
              sender_id: from,
              receiver_id: to,
              content: data.content,
              created_at: data.created_at,
              is_read: data.is_read,
            }];
          });

          if (from === activeId) wsManager.markRead(active.id);
          if (onNewMessage) onNewMessage(data);
        }
      }

      // ── Typing indicator ──
      if (data.type === "typing" && Number(data.from) === Number(active?.id)) {
        setIsTyping(true);
        clearTimeout(typingTimerRef.current);
        typingTimerRef.current = setTimeout(() => setIsTyping(false), 3000);
      }

      // ── Read receipts ──
      if (data.type === "read" && Number(data.by) === Number(active?.id)) {
        setMessages((prev) =>
          prev.map((m) => Number(m.sender_id) === currentUserIdRef.current ? { ...m, is_read: true } : m)
        );
      }

      // ── Message deleted (for everyone) ──
      if (data.type === "message_deleted") {
        setMessages((prev) => prev.filter((m) => m.id !== data.message_id));
      }
    };

    wsManager.addListener(handleEvent);
    return () => {
      wsManager.removeListener(handleEvent);
      clearTimeout(typingTimerRef.current);
    };
  }, []);

  // ── Delete handler ──
  const handleDelete = async (msg, forEveryone) => {
    setMenuOpenId(null);
    if (forEveryone) {
      // WebSocket so other user gets real-time removal
      wsManager.deleteMessage(msg.id, true);
      setMessages((prev) => prev.filter((m) => m.id !== msg.id)); // optimistic
    } else {
      // REST for "delete for me only"
      await chatService.deleteMessage(msg.id, currentUserId, false);
      setMessages((prev) => prev.filter((m) => m.id !== msg.id));
    }
  };

  // ── Send message ──
  const handleSend = () => {
    const content = input.trim();
    if (!content || !selectedUser) return;

    setMessages((prev) => [...prev, {
      id: `temp-${Date.now()}`,
      sender_id: currentUserId,
      receiver_id: Number(selectedUser.id),
      content,
      created_at: new Date().toISOString(),
      is_read: false,
      isTemp: true,
    }]);

    wsManager.sendMessage(selectedUser.id, content);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "24px";
      textareaRef.current.focus();
    }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    const ta = e.target;
    ta.style.height = "24px";
    ta.style.height = Math.min(ta.scrollHeight, 120) + "px";
    if (selectedUser) wsManager.sendTyping(selectedUser.id);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  // ── No user selected ──
  if (!selectedUser) {
    return (
      <div style={styles.noChatSelected}>
        <div style={styles.noChatIcon}>💬</div>
        <div style={styles.noChatTitle}>Start a Conversation</div>
        <div style={styles.noChatSubtitle}>
          Select a designer, tailor, or boutique owner from the list to start chatting
        </div>
      </div>
    );
  }

  const grouped = groupMessagesByDate(messages);
  const canSend = input.trim().length > 0;
  const displayName = `${selectedUser.first_name} ${selectedUser.last_name}`;

  return (
    <div style={styles.container}>

      {/* ── Header ── */}
      <div style={styles.header}>
        <div style={{ position: "relative" }}>
          <div style={styles.headerAvatar}>
            {selectedUser.profile_picture
              ? <img src={selectedUser.profile_picture} alt={displayName} style={styles.headerAvatarImg} />
              : getInitials(selectedUser)
            }
          </div>
          {selectedUser.is_online && <div style={styles.headerOnlineDot} />}
        </div>
        <div style={styles.headerInfo}>
          <div style={styles.headerName}>{displayName}</div>
          <div style={selectedUser.is_online ? styles.headerStatusOnline : styles.headerStatus}>
            {selectedUser.is_online ? "● Online" : selectedUser.role}
          </div>
        </div>
      </div>

      {/* ── Messages ── */}
      <div style={styles.messagesArea}>
        {loading ? (
          <div style={styles.emptyMessages}>
            <div style={styles.emptyIcon}>⏳</div>
            <div style={styles.emptyTitle}>Loading messages...</div>
          </div>
        ) : messages.length === 0 ? (
          <div style={styles.emptyMessages}>
            <div style={styles.emptyIcon}>👋</div>
            <div style={styles.emptyTitle}>No messages yet</div>
            <div style={styles.emptySubtitle}>Say hello to {selectedUser.first_name}!</div>
          </div>
        ) : (
          grouped.map((item, idx) =>
            item.type === "divider" ? (
              <div key={`d-${idx}`} style={styles.dateDivider}>
                <div style={styles.dateLine} />
                <span style={styles.dateText}>{item.label}</span>
                <div style={styles.dateLine} />
              </div>
            ) : (() => {
              const isOwn = Number(item.sender_id) === currentUserId;
              return (
                <div
                  key={item.id}
                  style={{ position: "relative" }}
                  onMouseEnter={() => { if (!item.isTemp) setMenuOpenId(item.id); }}
                  onMouseLeave={() => { if (menuOpenId === item.id) setMenuOpenId(null); }}
                >
                  <div style={{
                    ...styles.messageRow,
                    ...(isOwn ? styles.messageRowOwn : {}),
                  }}>

                    {/* ── 3-dot menu button (shows on hover) ── */}
                    {(menuOpenId === item.id || menuOpenId === item.id + "_open") && (
                      <div
                        data-delete-menu="true"
                        style={{ position: "relative", alignSelf: "center" }}
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setMenuOpenId(item.id + "_open");
                          }}
                          style={{
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            color: "#9ca3af",
                            fontSize: "18px",
                            padding: "2px 6px",
                            borderRadius: "6px",
                            lineHeight: 1,
                          }}
                        >⋯</button>

                        {/* ── Dropdown menu ── */}
                        {menuOpenId === item.id + "_open" && (
                          <div style={{
                            position: "absolute",
                            top: "30px",
                            right: isOwn ? "40px" : "auto",
                            left: isOwn ? "auto" : "40px",
                            background: "white",
                            border: "1px solid #e5e7eb",
                            borderRadius: "10px",
                            boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
                            zIndex: 9999,
                            minWidth: "170px",
                            overflow: "visible",
                          }}>
                            {isOwn && (
                              <div
                                onClick={() => handleDelete(item, true)}
                                style={{
                                  padding: "10px 16px",
                                  fontSize: "13px",
                                  cursor: "pointer",
                                  color: "#ef4444",
                                  fontWeight: "600",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "8px",
                                }}
                                onMouseOver={(e) => e.currentTarget.style.background = "#fef2f2"}
                                onMouseOut={(e) => e.currentTarget.style.background = "white"}
                              >
                                🗑 Delete for everyone
                              </div>
                            )}
                            <div
                              onClick={() => handleDelete(item, false)}
                              style={{
                                padding: "10px 16px",
                                fontSize: "13px",
                                cursor: "pointer",
                                color: "#6b7280",
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                              }}
                              onMouseOver={(e) => e.currentTarget.style.background = "#f9fafb"}
                              onMouseOut={(e) => e.currentTarget.style.background = "white"}
                            >
                             Delete for me
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* ── Message bubble ── */}
                    <div style={{
                      ...styles.bubble,
                      ...(isOwn ? styles.bubbleOwn : styles.bubbleOther),
                      opacity: item.isTemp ? 0.6 : 1,
                      transition: "opacity 0.25s",
                    }}>
                      {item.content}
                    </div>
                    <div style={styles.messageTime}>{formatTime(item.created_at)}</div>
                    {isOwn && !item.isTemp && (
                      <div style={styles.readTick}>{item.is_read ? "✓✓" : "✓"}</div>
                    )}
                  </div>
                </div>
              );
            })()
          )
        )}
        {isTyping && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* ── Input ── */}
      <div style={styles.inputArea}>
        <div
          ref={inputRowRef}
          style={styles.inputRow}
          onFocus={() => { if (inputRowRef.current) inputRowRef.current.style.borderColor = "#1a1a1a"; }}
          onBlur={() => { if (inputRowRef.current) inputRowRef.current.style.borderColor = "#e5e7eb"; }}
        >
          <textarea
            ref={textareaRef}
            style={styles.textarea}
            placeholder={`Message ${selectedUser.first_name}...`}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          <button
            style={{ ...styles.sendBtn, ...(!canSend ? styles.sendBtnDisabled : {}) }}
            onClick={handleSend}
            disabled={!canSend}
            onMouseOver={(e) => { if (canSend) e.currentTarget.style.transform = "scale(1.08)"; }}
            onMouseOut={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
          >
            <SendIcon />
          </button>
        </div>
      </div>

    </div>
  );
};

export default ChatWindow;

