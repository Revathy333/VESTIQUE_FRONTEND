import { useState, useEffect } from "react";
import { chatService } from "../../chat_api";

// ─── Static Styles ────────────────────────────────────────────────────────────

const styles = {
  sidebar: {
    width: "320px",
    minWidth: "320px",
    background: "white",
    borderRight: "1px solid #e5e7eb",
    display: "flex",
    flexDirection: "column",
    height: "100%",
  },
  header: {
    padding: "20px 20px 16px",
    borderBottom: "1px solid #e5e7eb",
  },
  headerTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "14px",
  },
  title: {
    fontSize: "20px",
    fontWeight: "800",
    color: "#1a1a1a",
    letterSpacing: "-0.5px",
  },
  onlineCount: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#6b7280",
    background: "#f3f4f6",
    padding: "4px 10px",
    borderRadius: "20px",
  },
  searchWrapper: { position: "relative" },
  searchIcon: {
    position: "absolute",
    left: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#9ca3af",
    pointerEvents: "none",
  },
  searchInput: {
    width: "100%",
    padding: "10px 12px 10px 38px",
    border: "2px solid #e5e7eb",
    borderRadius: "10px",
    fontSize: "14px",
    outline: "none",
    background: "#f9fafb",
    boxSizing: "border-box",
    transition: "all 0.2s ease",
    color: "#1a1a1a",
  },
  listContainer: {
    flex: 1,
    overflowY: "auto",
    padding: "8px 0",
  },
  sectionLabel: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#9ca3af",
    letterSpacing: "0.8px",
    textTransform: "uppercase",
    padding: "12px 20px 6px",
  },
  userItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 20px",
    cursor: "pointer",
    transition: "all 0.15s ease",
    borderLeft: "3px solid transparent",
  },
  userItemActive: {
    background: "#f5f5f5",
    borderLeft: "3px solid #1a1a1a",
  },
  avatarWrapper: { position: "relative", flexShrink: 0 },
  avatar: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    background: "#1a1a1a",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontWeight: "700",
    fontSize: "15px",
    overflow: "hidden",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: "50%",
  },
  onlineDot: {
    position: "absolute",
    bottom: "1px",
    right: "1px",
    width: "11px",
    height: "11px",
    borderRadius: "50%",
    background: "#22c55e",
    border: "2px solid white",
  },
  offlineDot: {
    position: "absolute",
    bottom: "1px",
    right: "1px",
    width: "11px",
    height: "11px",
    borderRadius: "50%",
    background: "#d1d5db",
    border: "2px solid white",
  },
  userInfo: { flex: 1, minWidth: 0 },
  userName: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#1a1a1a",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  userMeta: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    marginTop: "2px",
  },
  userRole: {
    fontSize: "12px",
    color: "#6b7280",
    textTransform: "capitalize",
  },
  roleBadge: {
    fontSize: "10px",
    fontWeight: "600",
    padding: "1px 6px",
    borderRadius: "4px",
    textTransform: "capitalize",
  },
  unreadBadge: {
    background: "#1a1a1a",
    color: "white",
    fontSize: "11px",
    fontWeight: "700",
    minWidth: "20px",
    height: "20px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "0 6px",
    flexShrink: 0,
  },
  lastMsg: {
    fontSize: "12px",
    color: "#9ca3af",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    marginTop: "2px",
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "48px 24px",
    color: "#9ca3af",
    gap: "12px",
  },
  emptyIcon: { fontSize: "36px" },
  emptyText: { fontSize: "14px", fontWeight: "500", textAlign: "center" },
  loadingWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    padding: "8px 0",
  },
  skeletonItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 20px",
  },
  skeletonAvatar: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    background: "#f3f4f6",
    flexShrink: 0,
  },
  skeletonLines: { flex: 1, display: "flex", flexDirection: "column", gap: "8px" },
  skeletonLine: { height: "12px", borderRadius: "6px", background: "#f3f4f6" },
};

// ─── Role Badge Colors ────────────────────────────────────────────────────────

const ROLE_COLORS = {
  designer: { background: "#ede9fe", color: "#7c3aed" },
  tailor:   { background: "#dbeafe", color: "#1d4ed8" },
  boutique: { background: "#fce7f3", color: "#be185d" },
};

// ─── SVG Icons ────────────────────────────────────────────────────────────────

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);

// ─── Sub-components ───────────────────────────────────────────────────────────

const SkeletonLoader = () => (
  <div style={styles.loadingWrapper}>
    {[1, 2, 3, 4, 5].map((i) => (
      <div key={i} style={styles.skeletonItem}>
        <div style={{ ...styles.skeletonAvatar, opacity: 1 - i * 0.12 }} />
        <div style={styles.skeletonLines}>
          <div style={{ ...styles.skeletonLine, width: "60%" }} />
          <div style={{ ...styles.skeletonLine, width: "40%" }} />
        </div>
      </div>
    ))}
    <style>{`
      @keyframes shimmer {
        0% { opacity: 0.6; }
        50% { opacity: 1; }
        100% { opacity: 0.6; }
      }
    `}</style>
  </div>
);

const UserAvatar = ({ user }) => {
  const initials = `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`.toUpperCase() || "?";
  return (
    <div style={styles.avatarWrapper}>
      <div style={styles.avatar}>
        {user.profile_picture
          ? <img src={user.profile_picture} alt={initials} style={styles.avatarImg} />
          : initials
        }
      </div>
      <div style={user.is_online ? styles.onlineDot : styles.offlineDot} />
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const UserList = ({ selectedUserId, onSelectUser, conversations = [] }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      const result = await chatService.getAvailableUsers();
      if (result.success) setUsers(result.data);
      setLoading(false);
    };
    fetchUsers();
  }, []);

  // Merge unread counts from conversations into user list
  const usersWithUnread = users.map((user) => {
    const conv = conversations.find((c) => c.user_id === user.id);
    return { ...user, unread_count: conv?.unread_count || 0, last_message: conv?.last_message || null };
  });

  // Filter by search
  const filtered = usersWithUnread.filter((u) => {
    const q = search.toLowerCase();
    return (
      u.first_name?.toLowerCase().includes(q) ||
      u.last_name?.toLowerCase().includes(q) ||
      u.business_name?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    );
  });

  const onlineUsers  = filtered.filter((u) => u.is_online);
  const offlineUsers = filtered.filter((u) => !u.is_online);
  const onlineCount  = users.filter((u) => u.is_online).length;

  const renderUser = (user) => {
    const isActive = selectedUserId === user.id;
    const roleColor = ROLE_COLORS[user.role] || { background: "#f3f4f6", color: "#6b7280" };
    const displayName = user.business_name
      ? `${user.first_name} · ${user.business_name}`
      : `${user.first_name} ${user.last_name}`;

    return (
      <div
        key={user.id}
        style={{
          ...styles.userItem,
          ...(isActive ? styles.userItemActive : {}),
        }}
        onClick={() => onSelectUser(user)}
        onMouseOver={(e) => {
          if (!isActive) e.currentTarget.style.background = "#f9fafb";
        }}
        onMouseOut={(e) => {
          if (!isActive) e.currentTarget.style.background = "transparent";
        }}
      >
        <UserAvatar user={user} />

        <div style={styles.userInfo}>
          <div style={styles.userName}>{displayName}</div>
          <div style={styles.userMeta}>
            <span style={{ ...styles.roleBadge, ...roleColor }}>{user.role}</span>
          </div>
          {user.last_message && (
            <div style={styles.lastMsg}>{user.last_message}</div>
          )}
        </div>

        {user.unread_count > 0 && (
          <div style={styles.unreadBadge}>{user.unread_count}</div>
        )}
      </div>
    );
  };

  return (
    <div style={styles.sidebar}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerTop}>
          <span style={styles.title}>Messages</span>
          <span style={styles.onlineCount}>
            {onlineCount} online
          </span>
        </div>

        {/* Search */}
        <div style={styles.searchWrapper}>
          <div style={styles.searchIcon}><SearchIcon /></div>
          <input
            type="text"
            style={styles.searchInput}
            placeholder="Search people..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={(e) => {
              e.target.style.borderColor = "#1a1a1a";
              e.target.style.background = "white";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#e5e7eb";
              e.target.style.background = "#f9fafb";
            }}
          />
        </div>
      </div>

      {/* List */}
      <div style={styles.listContainer}>
        {loading ? (
          <SkeletonLoader />
        ) : filtered.length === 0 ? (
          <div style={styles.emptyState}>
            <span style={styles.emptyIcon}>💬</span>
            <span style={styles.emptyText}>
              {search ? "No users match your search" : "No users available"}
            </span>
          </div>
        ) : (
          <>
            {onlineUsers.length > 0 && (
              <>
                <div style={styles.sectionLabel}>Online</div>
                {onlineUsers.map(renderUser)}
              </>
            )}
            {offlineUsers.length > 0 && (
              <>
                <div style={styles.sectionLabel}>Offline</div>
                {offlineUsers.map(renderUser)}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default UserList;
