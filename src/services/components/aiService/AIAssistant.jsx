import { useState } from "react";
import { askAI } from "../../chat_api";

export default function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

//   const handleSend = async () => {
//     if (!question.trim()) return;

//     const userMessage = { role: "user", text: question };
//     setMessages((prev) => [...prev, userMessage]);

//     setLoading(true);

//     try {
//       const res = await askAI(question);

//       const aiMessage = { role: "ai", text: res.answer };
//       setMessages((prev) => [...prev, aiMessage]);
//     } catch (err) {
//       console.error("AI error:", err);
//     }

//     setQuestion("");
//     setLoading(false);
//   };

const handleSend = async () => {
  if (!question.trim()) return;

  const userMessage = { role: "user", text: question };
  setMessages((prev) => [...prev, userMessage]);
  setQuestion("");
  setLoading(true);

  try {
    const res = await askAI(question);
    const aiMessage = { role: "ai", text: res.answer };
    setMessages((prev) => [...prev, aiMessage]);
  } catch (err) {
    console.error("AI error:", err);
    setMessages((prev) => [...prev, { role: "ai", text: "Sorry, I couldn't get a response. Please try again." }]);
  } finally {
    setLoading(false);
  }
};

  return (
    <>
      {/* Floating Button */}
      <div
        onClick={() => setOpen(!open)}
        style={{
          position: "fixed",
          bottom: "30px",
          right: "30px",
          width: "64px",
          height: "64px",
          borderRadius: "50%",
          background: "#1a1a1a",
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          fontWeight: "800",
          fontSize: "22px",
          letterSpacing: "1px",
          boxShadow: "0 12px 30px rgba(0,0,0,0.2)",
          transition: "all 0.4s ease",
          transform: open ? "rotate(135deg)" : "rotate(0deg)",
          zIndex: 2000,
        }}
      >
        {open ? "+" : "V"}
      </div>

      {/* Chat Box */}
      <div
        style={{
          position: "fixed",
          bottom: "110px",
          right: "30px",
          width: "360px",
          height: "460px",
          background: "rgba(255,255,255,0.98)",
          backdropFilter: "blur(12px)",
          borderRadius: "20px",
          boxShadow: "0 25px 60px rgba(0,0,0,0.15)",
          border: "1px solid #e5e7eb",
          display: "flex",
          flexDirection: "column",
          padding: "20px",
          opacity: open ? 1 : 0,
          transform: open
            ? "translateY(0px) scale(1)"
            : "translateY(20px) scale(0.95)",
          pointerEvents: open ? "auto" : "none",
          transition: "all 0.35s ease",
          zIndex: 2000,
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: "10px" }}>
          <div style={{ fontWeight: "700", fontSize: "16px" }}>
            Vestique AI
          </div>
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            marginBottom: "10px",
          }}
        >
          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                textAlign: msg.role === "user" ? "right" : "left",
                marginBottom: "8px",
              }}
            >
              <span
                style={{
                  background:
                    msg.role === "user" ? "#1a1a1a" : "#f3f4f6",
                  color: msg.role === "user" ? "white" : "black",
                  padding: "8px 12px",
                  borderRadius: "12px",
                  display: "inline-block",
                  maxWidth: "80%",
                  fontSize: "14px",
                }}
              >
                {msg.text}
              </span>
            </div>
          ))}
          {loading && <p style={{ fontSize: "13px" }}>Typing...</p>}
        </div>

        {/* Input */}
        <div style={{ display: "flex", gap: "8px" }}>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask something..."
            style={{
              flex: 1,
              padding: "8px",
              borderRadius: "10px",
              border: "1px solid #e5e7eb",
              fontSize: "14px",
            }}
          />
          <button
            onClick={handleSend}
            style={{
              background: "#1a1a1a",
              color: "white",
              border: "none",
              borderRadius: "10px",
              padding: "8px 14px",
              cursor: "pointer",
            }}
          >
            Send
          </button>
        </div>
      </div>
    </>
  );
}