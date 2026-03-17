import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../../api";
import { chatService, wsManager } from "../../chat_api";
import UserList from "./UserList";
import ChatWindow from "./ChatWindow";
import { useLocation } from "react-router-dom";


// ─── Static Styles ────────────────────────────────────────────────────────────

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%)",
    display: "flex",
    flexDirection: "column",
  },
  nav: {
    background: "white",
    borderBottom: "1px solid #e5e7eb",
    padding: "0 2rem",
    height: "60px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexShrink: 0,
    zIndex: 10,
  },
  navLeft: { display: "flex", alignItems: "center", gap: "24px" },
  logo: {
    fontSize: "22px",
    fontWeight: "900",
    letterSpacing: "2px",
    color: "#1a1a1a",
    cursor: "pointer",
  },
  navTitle: {
    fontSize: "15px",
    fontWeight: "600",
    color: "#6b7280",
    borderLeft: "1px solid #e5e7eb",
    paddingLeft: "24px",
  },
  navRight: { display: "flex", alignItems: "center", gap: "12px" },
  userInfo: { display: "flex", alignItems: "center", gap: "10px" },
  avatar: {
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    background: "#1a1a1a",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontWeight: "700",
    fontSize: "13px",
    flexShrink: 0,
  },
  userName: { fontSize: "14px", fontWeight: "600", color: "#1a1a1a" },
  navBtn: {
    background: "white",
    color: "#6b7280",
    border: "1px solid #e5e7eb",
    padding: "7px 14px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  chatContainer: {
    flex: 1,
    display: "flex",
    overflow: "hidden",
    margin: "24px",
    borderRadius: "16px",
    boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
    background: "white",
    border: "1px solid #e5e7eb",
    height: "calc(100vh - 60px - 48px)",
  },
  wsDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    display: "inline-block",
    marginRight: "6px",
  },
};

const getInitials = (user) =>
  `${user?.first_name?.[0] || ""}${user?.last_name?.[0] || ""}`.toUpperCase() || "U";

// ─── Main Component ───────────────────────────────────────────────────────────

const ChatPage = () => {
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();

  const [selectedUser, setSelectedUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [wsConnected, setWsConnected] = useState(false);


  useEffect(() => {
    if (location.state?.selectedUser) {
      setSelectedUser(location.state.selectedUser);
      // Clear the state so refresh doesn't re-select
      window.history.replaceState({}, document.title);
    }
  }, []);

  // ── Connect WebSocket ONCE on mount ──
  useEffect(() => {
    wsManager.connect();

    // Poll WS status every 2s for the indicator dot
    const statusInterval = setInterval(() => {
      setWsConnected(wsManager.isConnected());
    }, 2000);

    // Listen for new messages to refresh sidebar conversation list
    const handleSidebarUpdate = (data) => {
      if (data.type === "message") {
        loadConversations();
      }
    };
    wsManager.addListener(handleSidebarUpdate);

    return () => {
      clearInterval(statusInterval);
      wsManager.removeListener(handleSidebarUpdate);
      // NOTE: do NOT disconnect here — ChatWindow still needs the socket
      // wsManager.disconnect() is only called on logout
    };
  }, []);

  const loadConversations = async () => {
    if (!currentUser?.id) return;
    const result = await chatService.getConversations(currentUser.id);
    if (result.success) setConversations(result.data);
  };

  useEffect(() => {
    loadConversations();
  }, []);

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setConversations((prev) =>
      prev.map((c) => (c.user_id === user.id ? { ...c, unread_count: 0 } : c))
    );
  };

  const handleLogout = async () => {
    wsManager.disconnect();
    await authService.logout();
    navigate("/login");
  };

  return (
    <div style={styles.page}>
      {/* Navbar */}
      <nav style={styles.nav}>
        <div style={styles.navLeft}>
          <div style={styles.logo} onClick={() => navigate("/dashboard")}>
            VESTIQUE
          </div>
          <div style={styles.navTitle}>Messages</div>
        </div>

        <div style={styles.navRight}>
          {/* WS status dot */}
          <div style={{ display: "flex", alignItems: "center", fontSize: "12px", color: "#6b7280" }}>
            <span style={{ ...styles.wsDot, background: wsConnected ? "#22c55e" : "#ef4444" }} />
            {wsConnected ? "Live" : "Connecting..."}
          </div>

          <div style={styles.userInfo}>
            <div style={styles.avatar}>{getInitials(currentUser)}</div>
            <span style={styles.userName}>
              {currentUser?.first_name || currentUser?.email}
            </span>
          </div>

          <button
            style={styles.navBtn}
            onClick={() => navigate("/dashboard")}
            onMouseOver={(e) => { e.currentTarget.style.borderColor = "#1a1a1a"; e.currentTarget.style.color = "#1a1a1a"; }}
            onMouseOut={(e) => { e.currentTarget.style.borderColor = "#e5e7eb"; e.currentTarget.style.color = "#6b7280"; }}
          >
            ← Dashboard
          </button>
          <button
            style={styles.navBtn}
            onClick={handleLogout}
            onMouseOver={(e) => { e.currentTarget.style.borderColor = "#ef4444"; e.currentTarget.style.color = "#ef4444"; }}
            onMouseOut={(e) => { e.currentTarget.style.borderColor = "#e5e7eb"; e.currentTarget.style.color = "#6b7280"; }}
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Chat Layout */}
      <div style={styles.chatContainer}>
        <UserList
          selectedUserId={selectedUser?.id}
          onSelectUser={handleSelectUser}
          conversations={conversations}
        />
        <ChatWindow
          selectedUser={selectedUser}
          onNewMessage={loadConversations}
        />
      </div>
    </div>
  );
};

export default ChatPage;

