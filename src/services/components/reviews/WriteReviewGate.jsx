import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

export default function WriteReviewGate() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/reviews";
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 80);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,300;1,400;1,600&family=DM+Sans:wght@300;400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .wrg-root {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr 1fr;
          font-family: 'DM Sans', sans-serif;
          background: #0e0c0a;
          overflow: hidden;
        }

        /* ── LEFT VISUAL PANEL ── */
        .wrg-visual {
          position: relative;
          overflow: hidden;
          min-height: 100vh;
        }

        /* Fashion collage made from CSS — no image needed */
        .wrg-bg {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(160deg, #1a0e08 0%, #2d1a0e 30%, #0e0c0a 70%, #1a1008 100%);
        }

        /* Fabric texture overlay */
        .wrg-texture {
          position: absolute;
          inset: 0;
          background-image:
            repeating-linear-gradient(
              45deg,
              rgba(201,169,110,0.03) 0px,
              rgba(201,169,110,0.03) 1px,
              transparent 1px,
              transparent 8px
            ),
            repeating-linear-gradient(
              -45deg,
              rgba(201,169,110,0.02) 0px,
              rgba(201,169,110,0.02) 1px,
              transparent 1px,
              transparent 8px
            );
        }

        /* Floating fashion shapes */
        .wrg-shape {
          position: absolute;
          border-radius: 2px;
          opacity: 0;
          transition: opacity 1.2s ease;
        }
        .wrg-shape.show { opacity: 1; }

        .wrg-shape-1 {
          width: 180px; height: 260px;
          top: 8%; left: 12%;
          background: linear-gradient(145deg, #c9a96e22, #8b691488);
          border: 1px solid rgba(201,169,110,0.2);
          transform: rotate(-8deg);
          transition-delay: 0.2s;
          border-radius: 120px 120px 80px 80px;
        }
        .wrg-shape-2 {
          width: 120px; height: 180px;
          top: 15%; right: 15%;
          background: linear-gradient(145deg, #ffffff08, #c9a96e18);
          border: 1px solid rgba(255,255,255,0.06);
          transform: rotate(12deg);
          transition-delay: 0.4s;
          border-radius: 60px 60px 40px 40px;
        }
        .wrg-shape-3 {
          width: 200px; height: 200px;
          bottom: 20%; left: 8%;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(201,169,110,0.12), transparent 70%);
          filter: blur(30px);
          transition-delay: 0.1s;
        }
        .wrg-shape-4 {
          width: 160px; height: 240px;
          bottom: 10%; right: 10%;
          background: linear-gradient(145deg, #c9a96e15, transparent);
          border: 1px solid rgba(201,169,110,0.12);
          transform: rotate(-5deg);
          transition-delay: 0.5s;
          border-radius: 80px 80px 60px 60px;
        }
        .wrg-shape-5 {
          width: 80px; height: 80px;
          top: 45%; left: 45%;
          background: rgba(201,169,110,0.08);
          border: 1px solid rgba(201,169,110,0.15);
          transform: rotate(45deg);
          transition-delay: 0.6s;
        }

        /* Needle & thread decorative line */
        .wrg-thread {
          position: absolute;
          top: 0; left: 50%;
          width: 1px; height: 100%;
          background: linear-gradient(to bottom,
            transparent 0%,
            rgba(201,169,110,0.2) 20%,
            rgba(201,169,110,0.4) 50%,
            rgba(201,169,110,0.2) 80%,
            transparent 100%
          );
          transform: translateX(-50%) rotate(15deg) scaleX(0.5);
          transform-origin: top center;
          opacity: 0;
          transition: opacity 1s ease 0.3s;
        }
        .wrg-thread.show { opacity: 1; }

        /* Big quote / illustration text */
        .wrg-illus-text {
          position: absolute;
          bottom: 32px; left: 28px; right: 28px;
          opacity: 0;
          transform: translateY(16px);
          transition: opacity 0.8s ease 0.8s, transform 0.8s ease 0.8s;
        }
        .wrg-illus-text.show { opacity: 1; transform: translateY(0); }

        .wrg-illus-quote {
          font-family: 'Cormorant Garamond', serif;
          font-size: 22px;
          font-style: italic;
          font-weight: 300;
          color: rgba(201,169,110,0.7);
          line-height: 1.5;
          margin-bottom: 10px;
        }
        .wrg-illus-author {
          font-size: 11px;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: rgba(255,255,255,0.25);
        }

        /* Floating icons representing fashion/reviews */
        .wrg-icon-float {
          position: absolute;
          font-size: 28px;
          opacity: 0;
          transition: opacity 0.8s ease;
          filter: drop-shadow(0 0 12px rgba(201,169,110,0.3));
        }
        .wrg-icon-float.show { opacity: 0.6; }
        .wrg-icon-1 { top: 22%; left: 20%; transition-delay: 0.7s; font-size: 36px; }
        .wrg-icon-2 { top: 35%; right: 22%; transition-delay: 0.9s; font-size: 24px; }
        .wrg-icon-3 { bottom: 35%; left: 25%; transition-delay: 1.1s; font-size: 20px; }
        .wrg-icon-4 { top: 60%; right: 28%; transition-delay: 1.0s; font-size: 30px; }

        /* ── RIGHT CONTENT PANEL ── */
        .wrg-content {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 60px 64px;
          position: relative;
          overflow: hidden;
        }

        .wrg-content::before {
          content: '';
          position: absolute;
          top: -100px; right: -100px;
          width: 400px; height: 400px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(201,169,110,0.06), transparent 70%);
          pointer-events: none;
        }

        /* Back button */
        .wrg-back {
          position: absolute;
          top: 32px; left: 40px;
          display: flex; align-items: center; gap: 6px;
          background: none; border: none; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px; color: rgba(255,255,255,0.3);
          letter-spacing: 0.5px;
          transition: color 0.2s;
          opacity: 0;
          transition: opacity 0.6s ease 0.2s, color 0.2s;
        }
        .wrg-back.show { opacity: 1; }
        .wrg-back:hover { color: rgba(255,255,255,0.7); }

        /* Badge */
        .wrg-badge {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(201,169,110,0.1);
          border: 1px solid rgba(201,169,110,0.2);
          border-radius: 40px;
          padding: 6px 16px;
          margin-bottom: 32px;
          width: fit-content;
          opacity: 0;
          transform: translateY(12px);
          transition: opacity 0.6s ease 0.3s, transform 0.6s ease 0.3s;
        }
        .wrg-badge.show { opacity: 1; transform: translateY(0); }
        .wrg-badge-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #c9a96e;
          box-shadow: 0 0 8px rgba(201,169,110,0.6);
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(0.85); }
        }
        .wrg-badge-text {
          font-size: 11px; font-weight: 500;
          letter-spacing: 1.5px; text-transform: uppercase;
          color: #c9a96e;
        }

        /* Heading */
        .wrg-heading {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(38px, 4.5vw, 56px);
          font-weight: 600;
          color: #ffffff;
          line-height: 1.08;
          margin-bottom: 20px;
          opacity: 0;
          transform: translateY(18px);
          transition: opacity 0.7s ease 0.4s, transform 0.7s ease 0.4s;
        }
        .wrg-heading.show { opacity: 1; transform: translateY(0); }
        .wrg-heading em {
          font-style: italic;
          color: #c9a96e;
          display: block;
        }

        /* Sub */
        .wrg-sub {
          font-size: 15px;
          font-weight: 300;
          color: rgba(255,255,255,0.45);
          line-height: 1.8;
          margin-bottom: 48px;
          max-width: 400px;
          opacity: 0;
          transition: opacity 0.7s ease 0.55s;
        }
        .wrg-sub.show { opacity: 1; }

        /* Divider */
        .wrg-divider {
          display: flex; align-items: center; gap: 16px;
          margin-bottom: 40px;
          opacity: 0;
          transition: opacity 0.6s ease 0.6s;
        }
        .wrg-divider.show { opacity: 1; }
        .wrg-divider-line { flex: 1; height: 1px; background: rgba(255,255,255,0.07); }
        .wrg-divider-icon { font-size: 16px; opacity: 0.4; }

        /* Perks */
        .wrg-perks {
          display: flex; flex-direction: column; gap: 14px;
          margin-bottom: 48px;
          opacity: 0;
          transform: translateY(10px);
          transition: opacity 0.7s ease 0.65s, transform 0.7s ease 0.65s;
        }
        .wrg-perks.show { opacity: 1; transform: translateY(0); }
        .wrg-perk {
          display: flex; align-items: center; gap: 14px;
        }
        .wrg-perk-icon {
          width: 40px; height: 40px;
          border-radius: 10px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          display: flex; align-items: center; justify-content: center;
          font-size: 17px; flex-shrink: 0;
        }
        .wrg-perk-text { font-size: 14px; color: rgba(255,255,255,0.55); font-weight: 300; }
        .wrg-perk-text strong { color: rgba(255,255,255,0.85); font-weight: 500; display: block; font-size: 13px; margin-bottom: 1px; }

        /* CTA Buttons */
        .wrg-ctas {
          display: flex; gap: 12px; flex-wrap: wrap;
          opacity: 0;
          transform: translateY(10px);
          transition: opacity 0.7s ease 0.75s, transform 0.7s ease 0.75s;
        }
        .wrg-ctas.show { opacity: 1; transform: translateY(0); }

        .wrg-btn-primary {
          flex: 1; min-width: 160px;
          padding: 16px 28px;
          background: linear-gradient(135deg, #c9a96e 0%, #a07840 100%);
          color: white; border: none; border-radius: 12px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px; font-weight: 500;
          letter-spacing: 0.3px; cursor: pointer;
          transition: all 0.25s ease;
          position: relative; overflow: hidden;
        }
        .wrg-btn-primary::after {
          content: ''; position: absolute; inset: 0;
          background: rgba(255,255,255,0);
          transition: background 0.2s;
        }
        .wrg-btn-primary:hover::after { background: rgba(255,255,255,0.1); }
        .wrg-btn-primary:active { transform: scale(0.98); }

        .wrg-btn-secondary {
          flex: 1; min-width: 140px;
          padding: 15px 28px;
          background: transparent;
          color: rgba(255,255,255,0.55);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px; font-weight: 400; cursor: pointer;
          transition: all 0.25s ease;
        }
        .wrg-btn-secondary:hover {
          border-color: rgba(255,255,255,0.25);
          color: rgba(255,255,255,0.8);
        }

        /* Mobile */
        @media (max-width: 768px) {
          .wrg-root { grid-template-columns: 1fr; }
          .wrg-visual { min-height: 280px; }
          .wrg-content { padding: 40px 28px 60px; }
          .wrg-back { left: 20px; }
        }
      `}</style>

      <div className="wrg-root">

        {/* ── LEFT: Visual Panel ── */}
        <div className="wrg-visual">
          <div className="wrg-bg" />
          <div className="wrg-texture" />
          <div className={`wrg-thread ${loaded ? "show" : ""}`} />

          {/* Fashion silhouette shapes */}
          <div className={`wrg-shape wrg-shape-1 ${loaded ? "show" : ""}`} />
          <div className={`wrg-shape wrg-shape-2 ${loaded ? "show" : ""}`} />
          <div className={`wrg-shape wrg-shape-3 ${loaded ? "show" : ""}`} />
          <div className={`wrg-shape wrg-shape-4 ${loaded ? "show" : ""}`} />
          <div className={`wrg-shape wrg-shape-5 ${loaded ? "show" : ""}`} />

          {/* Floating icons */}
          <div className={`wrg-icon-float wrg-icon-1 ${loaded ? "show" : ""}`}>✂️</div>
          <div className={`wrg-icon-float wrg-icon-2 ${loaded ? "show" : ""}`}>🪡</div>
          <div className={`wrg-icon-float wrg-icon-3 ${loaded ? "show" : ""}`}>📐</div>
          <div className={`wrg-icon-float wrg-icon-4 ${loaded ? "show" : ""}`}>👗</div>

          {/* Quote */}
          <div className={`wrg-illus-text ${loaded ? "show" : ""}`}>
            <p className="wrg-illus-quote">
              "Fashion is the armor to survive the reality of everyday life."
            </p>
            <p className="wrg-illus-author">Bill Cunningham</p>
          </div>
        </div>

        {/* ── RIGHT: Content Panel ── */}
        <div className="wrg-content">

          <button className={`wrg-back ${loaded ? "show" : ""}`} onClick={() => navigate(from)}>
            ← Back to reviews
          </button>

          {/* Badge */}
          <div className={`wrg-badge ${loaded ? "show" : ""}`}>
            <div className="wrg-badge-dot" />
            <span className="wrg-badge-text">Members only</span>
          </div>

          {/* Heading */}
          <h1 className={`wrg-heading ${loaded ? "show" : ""}`}>
            Your voice
            <em>matters here.</em>
          </h1>

          {/* Sub */}
          <p className={`wrg-sub ${loaded ? "show" : ""}`}>
            Sign in to write reviews, mention designers and tailors, 
            and become part of the Vestique community — the place where 
            fashion stories are told by the people who live them.
          </p>

          {/* Divider */}
          <div className={`wrg-divider ${loaded ? "show" : ""}`}>
            <div className="wrg-divider-line" />
            <span className="wrg-divider-icon">✦</span>
            <div className="wrg-divider-line" />
          </div>

          {/* Perks */}
          <div className={`wrg-perks ${loaded ? "show" : ""}`}>
            <div className="wrg-perk">
              <div className="wrg-perk-icon">✍️</div>
              <div className="wrg-perk-text">
                <strong>Write & Share Reviews</strong>
                Tell the community about designers and tailors you've worked with
              </div>
            </div>
            <div className="wrg-perk">
              <div className="wrg-perk-icon">@</div>
              <div className="wrg-perk-text">
                <strong>Mention Professionals</strong>
                Tag designers and tailors directly in your reviews
              </div>
            </div>
            <div className="wrg-perk">
              <div className="wrg-perk-icon">💬</div>
              <div className="wrg-perk-text">
                <strong>Join the Conversation</strong>
                Reply to reviews and connect with the Vestique community
              </div>
            </div>
          </div>

          {/* CTAs */}
          <div className={`wrg-ctas ${loaded ? "show" : ""}`}>
            <button
              className="wrg-btn-primary"
              onClick={() => navigate("/login", { state: { redirect: from } })}
            >
              Sign In to Write
            </button>
            <button
              className="wrg-btn-secondary"
              onClick={() => navigate("/register", { state: { redirect: from } })}
            >
              Create Free Account
            </button>
          </div>

        </div>
      </div>
    </>
  );
}