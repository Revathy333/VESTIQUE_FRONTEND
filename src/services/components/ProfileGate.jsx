import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function ProfileGate() {
  const navigate = useNavigate();
  const location = useLocation();
  const { designer } = location.state || {};
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 60);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400;1,700&family=Jost:wght@300;400;500&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .pg-root {
          min-height: 100vh;
          background: #0b0b0f;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Jost', sans-serif;
          overflow: hidden;
          position: relative;
        }

        /* ── Ambient orbs ── */
        .pg-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          pointer-events: none;
          opacity: 0;
          transition: opacity 1.4s ease;
        }
        .pg-orb.show { opacity: 1; }
        .pg-orb-1 {
          width: 500px; height: 500px;
          background: radial-gradient(circle, #c9a96e33, transparent 70%);
          top: -100px; right: -100px;
        }
        .pg-orb-2 {
          width: 400px; height: 400px;
          background: radial-gradient(circle, #ffffff0a, transparent 70%);
          bottom: -80px; left: -80px;
        }

        /* ── Grid lines ── */
        .pg-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
          background-size: 60px 60px;
          pointer-events: none;
        }

        /* ── Card ── */
        .pg-card {
          position: relative;
          z-index: 10;
          width: 100%;
          max-width: 520px;
          margin: 20px;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 24px;
          background: rgba(255,255,255,0.03);
          backdrop-filter: blur(20px);
          padding: 56px 48px;
          opacity: 0;
          transform: translateY(30px);
          transition: opacity 0.8s ease, transform 0.8s ease;
        }
        .pg-card.show {
          opacity: 1;
          transform: translateY(0);
        }

        /* ── Designer preview chip ── */
        .pg-chip {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: rgba(201,169,110,0.12);
          border: 1px solid rgba(201,169,110,0.25);
          border-radius: 40px;
          padding: 8px 16px 8px 8px;
          margin-bottom: 36px;
          opacity: 0;
          transform: translateY(10px);
          transition: opacity 0.6s ease 0.3s, transform 0.6s ease 0.3s;
        }
        .pg-chip.show { opacity: 1; transform: translateY(0); }

        .pg-chip-avatar {
          width: 32px; height: 32px;
          border-radius: 50%;
          background: linear-gradient(135deg, #c9a96e, #8b6914);
          display: flex; align-items: center; justify-content: center;
          font-size: 13px; font-weight: 700; color: white;
          flex-shrink: 0;
          overflow: hidden;
        }
        .pg-chip-name {
          font-size: 13px;
          color: #c9a96e;
          font-weight: 500;
          letter-spacing: 0.5px;
        }
        .pg-chip-role {
          font-size: 11px;
          color: rgba(201,169,110,0.6);
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        /* ── Lock icon ── */
        .pg-lock {
          width: 56px; height: 56px;
          border-radius: 16px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
          display: flex; align-items: center; justify-content: center;
          font-size: 24px;
          margin-bottom: 28px;
          opacity: 0;
          transform: scale(0.8);
          transition: opacity 0.5s ease 0.2s, transform 0.5s ease 0.2s;
        }
        .pg-lock.show { opacity: 1; transform: scale(1); }

        /* ── Text ── */
        .pg-title {
          font-family: 'Playfair Display', serif;
          font-size: clamp(28px, 5vw, 38px);
          font-weight: 700;
          color: #ffffff;
          line-height: 1.15;
          margin-bottom: 16px;
          opacity: 0;
          transform: translateY(12px);
          transition: opacity 0.6s ease 0.35s, transform 0.6s ease 0.35s;
        }
        .pg-title.show { opacity: 1; transform: translateY(0); }
        .pg-title em {
          font-style: italic;
          color: #c9a96e;
        }

        .pg-desc {
          font-size: 15px;
          color: rgba(255,255,255,0.45);
          line-height: 1.75;
          margin-bottom: 40px;
          font-weight: 300;
          opacity: 0;
          transition: opacity 0.6s ease 0.45s;
        }
        .pg-desc.show { opacity: 1; }

        /* ── Buttons ── */
        .pg-btns {
          display: flex;
          flex-direction: column;
          gap: 12px;
          opacity: 0;
          transform: translateY(10px);
          transition: opacity 0.6s ease 0.55s, transform 0.6s ease 0.55s;
        }
        .pg-btns.show { opacity: 1; transform: translateY(0); }

        .pg-btn-primary {
          width: 100%;
          padding: 16px;
          background: linear-gradient(135deg, #c9a96e, #a07840);
          color: white;
          border: none;
          border-radius: 12px;
          font-family: 'Jost', sans-serif;
          font-size: 15px;
          font-weight: 500;
          letter-spacing: 0.5px;
          cursor: pointer;
          transition: all 0.25s ease;
          position: relative;
          overflow: hidden;
        }
        .pg-btn-primary::after {
          content: '';
          position: absolute;
          inset: 0;
          background: rgba(255,255,255,0);
          transition: background 0.2s;
        }
        .pg-btn-primary:hover::after { background: rgba(255,255,255,0.08); }
        .pg-btn-primary:active { transform: scale(0.98); }

        .pg-btn-secondary {
          width: 100%;
          padding: 15px;
          background: transparent;
          color: rgba(255,255,255,0.6);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          font-family: 'Jost', sans-serif;
          font-size: 15px;
          font-weight: 400;
          cursor: pointer;
          transition: all 0.25s ease;
        }
        .pg-btn-secondary:hover {
          border-color: rgba(255,255,255,0.25);
          color: rgba(255,255,255,0.85);
        }

        /* ── Divider ── */
        .pg-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 4px 0;
        }
        .pg-divider-line { flex: 1; height: 1px; background: rgba(255,255,255,0.08); }
        .pg-divider-text { font-size: 12px; color: rgba(255,255,255,0.2); letter-spacing: 1px; }

        /* ── Footer note ── */
        .pg-note {
          margin-top: 32px;
          padding-top: 24px;
          border-top: 1px solid rgba(255,255,255,0.06);
          font-size: 12px;
          color: rgba(255,255,255,0.2);
          text-align: center;
          line-height: 1.6;
          opacity: 0;
          transition: opacity 0.6s ease 0.7s;
        }
        .pg-note.show { opacity: 1; }

        /* ── Perks strip ── */
        .pg-perks {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 36px;
          opacity: 0;
          transition: opacity 0.6s ease 0.5s;
        }
        .pg-perks.show { opacity: 1; }
        .pg-perk {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 8px;
          padding: 6px 10px;
          font-size: 12px;
          color: rgba(255,255,255,0.45);
        }
        .pg-perk-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #c9a96e;
          flex-shrink: 0;
        }

        @media (max-width: 480px) {
          .pg-card { padding: 40px 28px; }
        }
      `}</style>

      <div className="pg-root">
        <div className={`pg-orb pg-orb-1 ${visible ? "show" : ""}`} />
        <div className={`pg-orb pg-orb-2 ${visible ? "show" : ""}`} />
        <div className="pg-grid" />

        <div className={`pg-card ${visible ? "show" : ""}`}>

          {/* Designer chip */}
          {designer && (
            <div className={`pg-chip ${visible ? "show" : ""}`}>
              <div className="pg-chip-avatar">
                {designer.avatar
                  ? <img src={designer.avatar} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : (designer.name?.[0] || "?").toUpperCase()
                }
              </div>
              <div>
                <div className="pg-chip-name">{designer.name}</div>
                <div className="pg-chip-role">{designer.role}</div>
              </div>
            </div>
          )}

          {/* Lock */}
          <div className={`pg-lock ${visible ? "show" : ""}`}>🔒</div>

          {/* Title */}
          <h1 className={`pg-title ${visible ? "show" : ""}`}>
            This profile is for<br /><em>members only.</em>
          </h1>

          {/* Description */}
          <p className={`pg-desc ${visible ? "show" : ""}`}>
            {designer?.name
              ? `Connect with ${designer.name} and discover their work, portfolio, and contact details — exclusively for Vestique members.`
              : "Connect with professional designers and tailors, view their portfolios, and reach out directly — exclusively for Vestique members."
            }
          </p>

          {/* Perks */}
          <div className={`pg-perks ${visible ? "show" : ""}`}>
            <div className="pg-perk"><div className="pg-perk-dot" />View full portfolio</div>
            <div className="pg-perk"><div className="pg-perk-dot" />Direct calling</div>
            <div className="pg-perk"><div className="pg-perk-dot" />Leave reviews</div>
            <div className="pg-perk"><div className="pg-perk-dot" />Save favourites</div>
          </div>

          {/* Buttons */}
          <div className={`pg-btns ${visible ? "show" : ""}`}>
            <button
              className="pg-btn-primary"
              onClick={() => navigate("/register", { state: { redirect: `/profile/${designer?.id}` } })}
            >
              Join Vestique — It's Free
            </button>

            <div className="pg-divider">
              <div className="pg-divider-line" />
              <span className="pg-divider-text">OR</span>
              <div className="pg-divider-line" />
            </div>

            <button
              className="pg-btn-secondary"
              onClick={() => navigate("/login", { state: { redirect: `/profile/${designer?.id}` } })}
            >
              Sign in to your account
            </button>
          </div>

          {/* Note */}
          <p className={`pg-note ${visible ? "show" : ""}`}>
            Free to join · No credit card required<br />
            Vestique is a platform for fashion professionals and enthusiasts
          </p>
        </div>
      </div>
    </>
  );
}