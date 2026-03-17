import { useState, useEffect } from "react";
import { adminService } from "../../../Admin_api";
import { toast } from "react-toastify";

const C = {
  card: "#111318",
  surface: "#0d0f14",
  border: "#1e2128",
  gold: "#c8a96e",
  text: "#e8e0d0",
  textMuted: "#5a5855",
  textSub: "#9c9488",
  danger: "#c0392b",
  success: "#27ae60",
  warning: "#d4a017",
};

function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const InfoRow = ({ label, value }) => (
  <div>
    <div
      style={{
        color: C.textMuted,
        fontSize: 10,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        fontFamily: "monospace",
        marginBottom: 3,
      }}
    >
      {label}
    </div>
    <div style={{ color: C.text, fontSize: 13 }}>{value || "—"}</div>
  </div>
);

const UserDetail = ({ userId, onClose, onRefresh }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    adminService.getUserDetail(userId).then((result) => {
      if (result.success) {
        setUser(result.data.user);
        setNotes(result.data.user.verification_notes || "");
      } else {
        toast.error("Failed to load user details");
      }
      setLoading(false);
    });
  }, [userId]);

  const handleVerify = async (action) => {
    setSubmitting(true);
    const result = await adminService.verifyUser(userId, action, notes);
    setSubmitting(false);
    if (result.success) {
      toast.success(result.data.message);
      onRefresh();
      onClose();
    } else {
      toast.error(result.error?.error || "Failed");
    }
  };

  const VERIF_COLOR = {
    pending: C.warning,
    approved: C.success,
    rejected: C.danger,
    not_required: C.textMuted,
  };

  return (
    <>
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
          maxWidth: 580,
          maxHeight: "90vh",
          overflowY: "auto",
          padding: 36,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 28,
          }}
        >
          <h3
            style={{ margin: 0, color: C.text, fontWeight: 400, fontSize: 20 }}
          >
            User Details
          </h3>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: C.textMuted,
              fontSize: 24,
              cursor: "pointer",
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>

        {loading ? (
          <div
            style={{
              color: C.textMuted,
              textAlign: "center",
              padding: 48,
              fontStyle: "italic",
            }}
          >
            Loading…
          </div>
        ) : user ? (
          <>
            {/* Status banner */}
            <div
              style={{
                background: C.surface,
                borderRadius: 10,
                padding: "12px 16px",
                marginBottom: 24,
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <span
                style={{
                  background: user.is_active
                    ? "rgba(39,174,96,0.15)"
                    : "rgba(192,57,43,0.15)",
                  color: user.is_active ? C.success : C.danger,
                  padding: "2px 12px",
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {user.is_active ? "Active" : "Blocked"}
              </span>
              <span
                style={{
                  color: VERIF_COLOR[user.verification_status] || C.textMuted,
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {user.verification_status.replace("_", " ")}
              </span>
              <span
                style={{
                  color: C.textMuted,
                  fontSize: 12,
                  fontFamily: "monospace",
                }}
              >
                {user.role}
              </span>
            </div>

            {/* Info grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px 24px",
                marginBottom: 24,
              }}
            >
              <InfoRow label="Email" value={user.email} />
              <InfoRow
                label="Name"
                value={`${user.first_name} ${user.last_name}`.trim()}
              />
              <InfoRow label="Phone" value={user.phone} />
              <InfoRow label="2FA Method" value={user.two_fa_method} />
              <InfoRow
                label="Email Verified"
                value={user.is_email_verified ? "Yes ✓" : "No"}
              />
              <InfoRow
                label="Phone Verified"
                value={user.is_phone_verified ? "Yes ✓" : "No"}
              />
              <InfoRow label="Joined" value={fmtDate(user.date_joined)} />
              <InfoRow label="Last Login" value={fmtDate(user.last_login)} />
              {user.business_name && (
                <InfoRow label="Business Name" value={user.business_name} />
              )}
              {user.specialization && (
                <InfoRow label="Specialization" value={user.specialization} />
              )}
              {user.experience && (
                <InfoRow
                  label="Experience"
                  value={`${user.experience} years`}
                />
              )}
            </div>

            {/* Documents */}
            {user.documents?.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <div
                  style={{
                    color: C.textMuted,
                    fontSize: 10,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    fontFamily: "monospace",
                    marginBottom: 10,
                  }}
                >
                  Verification Documents ({user.documents.length})
                </div>
                {user.documents.map((doc) => (
                  <div
                    key={doc.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      background: C.surface,
                      borderRadius: 8,
                      padding: "10px 14px",
                      marginBottom: 8,
                      border: `1px solid ${C.border}`,
                    }}
                  >
                    <div>
                      <span
                        style={{
                          color: C.text,
                          fontSize: 13,
                          textTransform: "capitalize",
                        }}
                      >
                        {doc.document_type.replace("_", " ")}
                      </span>
                      <span
                        style={{
                          color: C.textMuted,
                          fontSize: 11,
                          marginLeft: 10,
                          fontFamily: "monospace",
                        }}
                      >
                        {fmtDate(doc.uploaded_at)}
                      </span>
                    </div>
                    {/* {doc.file_url && (
                      <a href={doc.file_url} target="_blank" rel="noreferrer"
                        style={{ color: C.gold, fontSize: 12, textDecoration: "none" }}>
                        View ↗
                      </a>
                    )} */}
                    {doc.file_url && (
                      <button
                        onClick={() => setLightbox(doc.file_url)}
                        style={{
                          color: C.gold,
                          fontSize: 12,
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          padding: 0,
                        }}
                      >
                        View ↗
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Verification actions — only for pending designers/tailors */}
            {(user.role === "designer" || user.role === "tailor") &&
              user.verification_status === "pending" && (
                <div
                  style={{ borderTop: `1px solid ${C.border}`, paddingTop: 20 }}
                >
                  <div
                    style={{
                      color: C.textMuted,
                      fontSize: 10,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      fontFamily: "monospace",
                      marginBottom: 10,
                    }}
                  >
                    Verification Decision
                  </div>
                  <div style={{ marginBottom: 12 }}>
                    <label
                      style={{
                        display: "block",
                        color: C.textSub,
                        fontSize: 11,
                        marginBottom: 5,
                      }}
                    >
                      Notes (optional)
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add a reason for approval or rejection…"
                      style={{
                        width: "100%",
                        background: "#0a0b0e",
                        border: `1px solid ${C.border}`,
                        borderRadius: 8,
                        color: C.text,
                        padding: "10px 14px",
                        fontSize: 13,
                        minHeight: 80,
                        resize: "vertical",
                        outline: "none",
                        fontFamily: "inherit",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button
                      onClick={() => handleVerify("approve")}
                      disabled={submitting}
                      style={{
                        flex: 1,
                        padding: "10px",
                        borderRadius: 8,
                        border: `1px solid ${C.success}`,
                        background: "transparent",
                        color: C.success,
                        fontWeight: 600,
                        cursor: "pointer",
                        fontSize: 14,
                        fontFamily: "inherit",
                      }}
                    >
                      ✓ Approve
                    </button>
                    <button
                      onClick={() => handleVerify("reject")}
                      disabled={submitting}
                      style={{
                        flex: 1,
                        padding: "10px",
                        borderRadius: 8,
                        border: `1px solid ${C.danger}`,
                        background: "transparent",
                        color: C.danger,
                        fontWeight: 600,
                        cursor: "pointer",
                        fontSize: 14,
                        fontFamily: "inherit",
                      }}
                    >
                      ✗ Reject
                    </button>
                  </div>
                </div>
              )}
          </>
        ) : (
          <div style={{ color: C.danger }}>Failed to load user.</div>
        )}
      </div>
    </div>
    {lightbox && (
  <div
    onClick={() => setLightbox(null)}
    style={{
      position: "fixed", inset: 0, zIndex: 2000,
      background: "rgba(0,0,0,0.92)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}
  >
    {/* Close button */}
    <button
      onClick={() => setLightbox(null)}
      style={{
        position: "fixed", top: 20, right: 24,
        width: 40, height: 40, borderRadius: "50%",
        background: "rgba(255,255,255,0.12)",
        border: "none", color: "#fff", fontSize: 22,
        cursor: "pointer", display: "flex",
        alignItems: "center", justifyContent: "center",
        zIndex: 2001, lineHeight: 1,
      }}
    >
      ×
    </button>

    {/* Image */}
    <img
      src={lightbox}
      alt="Document"
      onClick={(e) => e.stopPropagation()}
      style={{
        maxWidth: "90vw", maxHeight: "90vh",
        borderRadius: 8, boxShadow: "0 8px 40px rgba(0,0,0,0.6)",
        objectFit: "contain",
      }}
    />
  </div>
)}
</>
  );
};

export default UserDetail;
