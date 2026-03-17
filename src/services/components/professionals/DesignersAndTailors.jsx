import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { chatService } from "../../chat_api";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const isLoggedIn = () => !!localStorage.getItem("accessToken");

const ROLE_CONFIG = {
  designer: { label: "Designer", bg: "#fef3c7", color: "#92400e", border: "#fde68a", dot: "#f59e0b" },
  tailor:   { label: "Tailor",   bg: "#dbeafe", color: "#1e40af", border: "#bfdbfe", dot: "#3b82f6" },
  boutique: { label: "Boutique", bg: "#fce7f3", color: "#9d174d", border: "#fbcfe8", dot: "#ec4899" },
};

// ─── Avatar ───────────────────────────────────────────────────────────────────
const Avatar = ({ user, size = 56 }) => {
  const initials = `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`.toUpperCase() || "?";
  return (
    <div style={{ position: "relative", flexShrink: 0 }}>
      <div style={{
        width: size, height: size, borderRadius: "50%",
        background: "#1a1a1a", color: "white", fontWeight: "700",
        fontSize: size * 0.36, display: "flex", alignItems: "center",
        justifyContent: "center", overflow: "hidden",
        border: "2px solid #e5e7eb",
      }}>
        {user.profile_picture
          ? <img src={user.profile_picture} alt={initials} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          : initials
        }
      </div>
      {/* Online dot */}
      <div style={{
        position: "absolute", bottom: 1, right: 1,
        width: 13, height: 13, borderRadius: "50%",
        background: user.is_online ? "#22c55e" : "#d1d5db",
        border: "2px solid white",
      }} />
    </div>
  );
};

// ─── User Card ────────────────────────────────────────────────────────────────
const UserCard = ({ user, onChat, onProfile }) => {
  const [hovered, setHovered] = useState(false);
  const role = ROLE_CONFIG[user.role] || { label: user.role, bg: "#f3f4f6", color: "#6b7280", border: "#e5e7eb", dot: "#9ca3af" };
  const displayName = `${user.first_name || ""} ${user.last_name || ""}`.trim();

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "white",
        border: `1px solid ${hovered ? "#d1d5db" : "#e5e7eb"}`,
        borderRadius: "16px",
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        transition: "all 0.2s ease",
        transform: hovered ? "translateY(-2px)" : "translateY(0)",
        boxShadow: hovered ? "0 8px 24px rgba(0,0,0,0.1)" : "0 2px 8px rgba(0,0,0,0.04)",
        cursor: "default",
      }}
    >
      {/* Top row — avatar + info + online */}
      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <Avatar user={user} size={52} />

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: "15px", fontWeight: "700", color: "#1a1a1a",
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          }}>
            {displayName}
          </div>

          {user.business_name && (
            <div style={{
              fontSize: "12px", color: "#6b7280",
              whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
            }}>
              {user.business_name}
            </div>
          )}

          {/* Role badge */}
          <span style={{
            display: "inline-block", marginTop: "4px",
            background: role.bg, color: role.color,
            border: `1px solid ${role.border}`,
            borderRadius: "20px", padding: "2px 10px",
            fontSize: "11px", fontWeight: "600", textTransform: "capitalize",
          }}>
            {role.label}
          </span>
        </div>

        {/* Online status pill */}
        <div style={{
          display: "flex", alignItems: "center", gap: "5px",
          background: user.is_online ? "#f0fdf4" : "#f9fafb",
          border: `1px solid ${user.is_online ? "#bbf7d0" : "#e5e7eb"}`,
          borderRadius: "20px", padding: "3px 10px", flexShrink: 0,
        }}>
          <div style={{
            width: 7, height: 7, borderRadius: "50%",
            background: user.is_online ? "#22c55e" : "#d1d5db",
          }} />
          <span style={{
            fontSize: "11px", fontWeight: "600",
            color: user.is_online ? "#15803d" : "#9ca3af",
          }}>
            {user.is_online ? "Online" : "Offline"}
          </span>
        </div>
      </div>

      {/* Specialization */}
      {user.specialization && (
        <div style={{
          fontSize: "12px", color: "#6b7280",
          background: "#f9fafb", borderRadius: "8px",
          padding: "8px 12px", lineHeight: "1.5",
        }}>
          ✦ {user.specialization}
        </div>
      )}

      {/* Buttons */}
      <div style={{ display: "flex", gap: "8px" }}>
        <button
          onClick={() => onChat(user)}
          style={{
            flex: 1, padding: "9px 0",
            background: "#1a1a1a", color: "white",
            border: "none", borderRadius: "10px",
            fontSize: "13px", fontWeight: "600",
            cursor: "pointer", display: "flex",
            alignItems: "center", justifyContent: "center", gap: "6px",
            transition: "background 0.2s",
          }}
          onMouseOver={(e) => e.currentTarget.style.background = "#333"}
          onMouseOut={(e) => e.currentTarget.style.background = "#1a1a1a"}
        >
          💬 Chat
        </button>

        <button
          onClick={() => onProfile(user)}
          style={{
            flex: 1, padding: "9px 0",
            background: "white", color: "#1a1a1a",
            border: "1.5px solid #e5e7eb", borderRadius: "10px",
            fontSize: "13px", fontWeight: "600",
            cursor: "pointer", display: "flex",
            alignItems: "center", justifyContent: "center", gap: "6px",
            transition: "all 0.2s",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.borderColor = "#1a1a1a";
            e.currentTarget.style.background = "#f9fafb";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.borderColor = "#e5e7eb";
            e.currentTarget.style.background = "white";
          }}
        >
          👤 View Profile
        </button>
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const DesignersAndTailors = () => {
  const navigate = useNavigate();
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      const result = await chatService.getAvailableUsers();
      if (result.success) setUsers(result.data);
      setLoading(false);
    };
    fetchUsers();
  }, []);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleChat = (user) => {
    if (!isLoggedIn()) {
      navigate("/login");
      return;
    }
    // Navigate to chat page with user pre-selected via state
    navigate("/chat", { state: { selectedUser: user } });
  };

  const handleProfile = (user) => {
    if (!isLoggedIn()) {
      navigate("/profile-gate");
      return;
    }
    navigate(`/profile/${user.id}`);
  };

  // ── Filter ─────────────────────────────────────────────────────────────────
  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      u.first_name?.toLowerCase().includes(q) ||
      u.last_name?.toLowerCase().includes(q) ||
      u.business_name?.toLowerCase().includes(q) ||
      u.specialization?.toLowerCase().includes(q);

    const matchRole = roleFilter === "all" || u.role === roleFilter;
    const matchStatus =
      statusFilter === "all" ||
      (statusFilter === "online" && u.is_online) ||
      (statusFilter === "offline" && !u.is_online);

    return matchSearch && matchRole && matchStatus;
  });

  const onlineCount = users.filter((u) => u.is_online).length;

  return (
    <div style={{
      background: "#f9fafb",
      minHeight: "100%",
      padding: "32px 24px",
      fontFamily: "'Segoe UI', system-ui, sans-serif",
    }}>

      {/* Header */}
      <div style={{ marginBottom: "28px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "24px", fontWeight: "800", color: "#1a1a1a", letterSpacing: "-0.5px" }}>
              Designers & Tailors
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#6b7280" }}>
              {users.length} professionals · {onlineCount} online now
            </p>
          </div>

          {/* Online indicator */}
          <div style={{
            display: "flex", alignItems: "center", gap: "6px",
            background: "#f0fdf4", border: "1px solid #bbf7d0",
            borderRadius: "20px", padding: "6px 14px",
          }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e" }} />
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#15803d" }}>
              {onlineCount} Online
            </span>
          </div>
        </div>

        {/* Filters */}
        <div style={{
          display: "flex", gap: "10px", marginTop: "20px",
          flexWrap: "wrap", alignItems: "center",
        }}>
          {/* Search */}
          <div style={{ position: "relative", flex: "1", minWidth: "200px", maxWidth: "320px" }}>
            <span style={{
              position: "absolute", left: "12px", top: "50%",
              transform: "translateY(-50%)", color: "#9ca3af", fontSize: "14px",
            }}>🔍</span>
            <input
              type="text"
              placeholder="Search by name, business, skill..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%", padding: "10px 12px 10px 36px",
                border: "1.5px solid #e5e7eb", borderRadius: "10px",
                fontSize: "14px", outline: "none", background: "white",
                boxSizing: "border-box", color: "#1a1a1a",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => e.target.style.borderColor = "#1a1a1a"}
              onBlur={(e) => e.target.style.borderColor = "#e5e7eb"}
            />
          </div>

          {/* Role filter */}
          {["all", "designer", "tailor", "boutique"].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              style={{
                padding: "8px 16px", borderRadius: "10px",
                border: `1.5px solid ${roleFilter === r ? "#1a1a1a" : "#e5e7eb"}`,
                background: roleFilter === r ? "#1a1a1a" : "white",
                color: roleFilter === r ? "white" : "#6b7280",
                fontSize: "13px", fontWeight: "600",
                cursor: "pointer", transition: "all 0.15s",
                textTransform: "capitalize",
              }}
            >
              {r === "all" ? "All Roles" : r}
            </button>
          ))}

          {/* Status filter */}
          {["all", "online", "offline"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              style={{
                padding: "8px 16px", borderRadius: "10px",
                border: `1.5px solid ${statusFilter === s ? "#22c55e" : "#e5e7eb"}`,
                background: statusFilter === s ? "#f0fdf4" : "white",
                color: statusFilter === s ? "#15803d" : "#6b7280",
                fontSize: "13px", fontWeight: "600",
                cursor: "pointer", transition: "all 0.15s",
                textTransform: "capitalize",
              }}
            >
              {s === "all" ? "All Status" : s === "online" ? "🟢 Online" : "⚫ Offline"}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "16px",
        }}>
          {[1,2,3,4,5,6].map((i) => (
            <div key={i} style={{
              background: "white", borderRadius: "16px",
              padding: "20px", border: "1px solid #e5e7eb",
              display: "flex", flexDirection: "column", gap: "14px",
            }}>
              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#f3f4f6" }} />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
                  <div style={{ height: 14, borderRadius: 6, background: "#f3f4f6", width: "60%" }} />
                  <div style={{ height: 11, borderRadius: 6, background: "#f3f4f6", width: "40%" }} />
                </div>
              </div>
              <div style={{ height: 36, borderRadius: 8, background: "#f3f4f6" }} />
              <div style={{ display: "flex", gap: 8 }}>
                <div style={{ flex: 1, height: 38, borderRadius: 10, background: "#f3f4f6" }} />
                <div style={{ flex: 1, height: 38, borderRadius: 10, background: "#f3f4f6" }} />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{
          display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", padding: "80px 24px", color: "#9ca3af",
          gap: "16px",
        }}>
          <span style={{ fontSize: "48px" }}>🔍</span>
          <div style={{ fontSize: "16px", fontWeight: "600", color: "#6b7280" }}>
            No professionals found
          </div>
          <div style={{ fontSize: "14px" }}>
            {search ? `No results for "${search}"` : "Try adjusting your filters"}
          </div>
          <button
            onClick={() => { setSearch(""); setRoleFilter("all"); setStatusFilter("all"); }}
            style={{
              padding: "10px 20px", background: "#1a1a1a", color: "white",
              border: "none", borderRadius: "10px", fontSize: "14px",
              fontWeight: "600", cursor: "pointer",
            }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "16px",
        }}>
          {filtered.map((user) => (
            <UserCard
              key={user.id}
              user={user}
              onChat={handleChat}
              onProfile={handleProfile}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default DesignersAndTailors;