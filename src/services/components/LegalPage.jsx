import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const TOS_SECTIONS = [
  {
    id: "tos-1", number: "01 — Acceptance", title: "Acceptance of Terms",
    content: (
      <>
        <p>By accessing or using Vestique — a platform that connects customers with professional designers and tailors — you confirm that you have read, understood, and agree to be bound by these Terms of Service.</p>
        <p>These terms apply to all users of the platform, including customers, designers, tailors, and visitors. If you do not agree, you may not use our services.</p>
        <div className="highlight-box">You must be at least 18 years old to create an account, post content, submit reviews, or connect with professionals on Vestique.</div>
      </>
    ),
  },
  {
    id: "tos-2", number: "02 — Platform Use", title: "How Vestique Works",
    content: (
      <>
        <p>Vestique is a discovery and connection platform. We do not directly provide design or tailoring services — we facilitate connections between customers and independent professionals. Users of the platform may:</p>
        <ul>
          <li>Browse profiles of designers and tailors</li>
          <li>Contact professionals directly via in-platform calling</li>
          <li>Upload portfolio images and work showcases (designers/tailors)</li>
          <li>Submit reviews and ratings for designers, tailors, shops, and places</li>
          <li>Follow and save favourite professionals</li>
        </ul>
        <p>Vestique is not responsible for the quality, delivery, or outcome of any service arranged between users through this platform.</p>
      </>
    ),
  },
  {
    id: "tos-3", number: "03 — Professional Accounts", title: "Designer & Tailor Accounts",
    content: (
      <>
        <p>Designers and tailors who register on Vestique agree to the following:</p>
        <ul>
          <li>All portfolio images and posts uploaded must be your own original work</li>
          <li>You must not misrepresent your skills, experience, or qualifications</li>
          <li>You are solely responsible for any agreements or transactions made with customers outside this platform</li>
          <li>Vestique reserves the right to remove profiles that receive consistent negative reviews or violate content guidelines</li>
          <li>You grant Vestique a non-exclusive license to display your uploaded content on the platform</li>
        </ul>
      </>
    ),
  },
  {
    id: "tos-4", number: "04 — Reviews & Ratings", title: "Reviews & Ratings",
    content: (
      <>
        <p>Anyone may submit reviews on Vestique — for designers, tailors, shops, or places. By submitting a review, you agree that:</p>
        <ul>
          <li>Your review is based on a genuine, first-hand experience</li>
          <li>You will not post fake, misleading, or malicious reviews</li>
          <li>You will not post reviews in exchange for payment or incentives</li>
          <li>Reviews must not contain hate speech, personal attacks, or explicit content</li>
          <li>Vestique may remove reviews that violate these guidelines without notice</li>
        </ul>
        <div className="highlight-box">Vestique does not verify every review but takes reports of fake or harmful reviews seriously. Use the report button to flag any suspicious content.</div>
      </>
    ),
  },
  {
    id: "tos-5", number: "05 — Uploaded Content", title: "Images & Portfolio Posts",
    content: (
      <>
        <p>Professionals who upload images and posts to Vestique agree to the following content standards:</p>
        <ul>
          <li>All uploaded images must be your original work or content you have the right to share</li>
          <li>You must not upload content that infringes on any third party's intellectual property</li>
          <li>Explicit, offensive, or unrelated content will be removed immediately</li>
          <li>Vestique may use uploaded portfolio content for promotional purposes within the platform</li>
          <li>You retain ownership of your content — you may delete it at any time from your profile</li>
        </ul>
      </>
    ),
  },
  {
    id: "tos-6", number: "06 — Calling Feature", title: "In-Platform Calling",
    content: (
      <>
        <p>Vestique provides an in-platform calling feature to connect customers with designers and tailors directly. By using this feature:</p>
        <ul>
          <li>Calls are facilitated through the platform and are subject to our privacy guidelines</li>
          <li>You must not use calls for harassment, spam, or any unlawful purpose</li>
          <li>Vestique does not record calls but may log call metadata (duration, timestamp) for safety</li>
          <li>Professionals may choose to decline or block calls from specific users</li>
          <li>Your actual phone number is never shared — calls are routed through the platform</li>
        </ul>
        <div className="highlight-box">Any service agreements, pricing, or commitments made over calls are solely between the customer and the professional. Vestique is not a party to these arrangements.</div>
      </>
    ),
  },
  {
    id: "tos-7", number: "07 — Prohibited Conduct", title: "Prohibited Conduct",
    content: (
      <>
        <p>Users of Vestique must not engage in the following:</p>
        <ul>
          <li>Harassing, threatening, or abusing any designer, tailor, or customer</li>
          <li>Creating fake professional profiles or impersonating others</li>
          <li>Scraping or extracting profile or review data without written permission</li>
          <li>Using the platform to promote services unrelated to fashion, design, or tailoring</li>
          <li>Attempting to take customer relationships off-platform immediately after first contact to avoid community guidelines</li>
        </ul>
        <p>Violations may result in immediate account suspension or permanent ban from Vestique.</p>
      </>
    ),
  },
  {
    id: "tos-8", number: "08 — Contact", title: "Contact Us",
    content: (
      <ul>
        <li>Email: legal@vestique.in</li>
        <li>Address: Vestique HQ, Kerala, India</li>
        <li>Support Hours: Monday – Friday, 9 AM – 6 PM IST</li>
      </ul>
    ),
  },
];

const PRIVACY_SECTIONS = [
  {
    id: "pp-1", number: "01 — Collection", title: "Information We Collect",
    content: (
      <>
        <p>Vestique collects information depending on how you use the platform — as a customer, designer, or tailor:</p>
        <ul>
          <li><strong>Account Info:</strong> Name, email address, phone number, profile photo</li>
          <li><strong>Professional Info (designers/tailors):</strong> Portfolio images, bio, location, specialisation, shop details</li>
          <li><strong>Review Data:</strong> Ratings, written reviews, and the profiles they are linked to</li>
          <li><strong>Call Metadata:</strong> Call timestamps and duration (not call content or recordings)</li>
          <li><strong>Usage Data:</strong> Pages visited, profiles viewed, search queries, time on platform</li>
          <li><strong>Device Info:</strong> IP address, browser type, operating system, device identifiers</li>
        </ul>
      </>
    ),
  },
  {
    id: "pp-2", number: "02 — Usage", title: "How We Use Your Data",
    content: (
      <>
        <p>We use the information we collect to power Vestique's core features:</p>
        <ul>
          <li>Display designer and tailor profiles to customers</li>
          <li>Enable in-platform calling between customers and professionals</li>
          <li>Publish and display reviews on relevant profiles, shops, and places</li>
          <li>Personalise discovery and recommendations based on browsing</li>
          <li>Ensure platform safety and detect fraudulent or abusive activity</li>
          <li>Send notifications about profile activity, new reviews, and missed calls</li>
          <li>Send marketing communications (only with your explicit consent)</li>
        </ul>
        <div className="highlight-box">We will never sell your personal data to third parties. Your information is used solely to serve you better on Vestique.</div>
      </>
    ),
  },
  {
    id: "pp-3", number: "03 — Sharing", title: "Sharing Your Data",
    content: (
      <>
        <p>Vestique does not sell or rent your personal information. Limited sharing occurs only in these cases:</p>
        <ul>
          <li><strong>Public Profiles:</strong> Designer and tailor profiles, portfolio posts, and reviews are visible to all platform users</li>
          <li><strong>Cloud Infrastructure:</strong> AWS / GCP for secure data hosting and storage of portfolio images</li>
          <li><strong>Communication Providers:</strong> Third-party calling APIs to facilitate in-platform calls without exposing phone numbers</li>
          <li><strong>Analytics Tools:</strong> Anonymized usage data for platform improvement only</li>
          <li><strong>Legal Obligations:</strong> When required by law or to protect the safety of our users</li>
        </ul>
      </>
    ),
  },
  {
    id: "pp-4", number: "04 — Public Content", title: "Portfolio, Reviews & Visibility",
    content: (
      <>
        <p>Please be aware of what is publicly visible on Vestique:</p>
        <ul>
          <li>Designer and tailor portfolio images and posts are publicly visible to all users and visitors</li>
          <li>Reviews submitted by any user are publicly displayed on the relevant designer, tailor, shop, or place profile</li>
          <li>Your display name and profile photo appear alongside your reviews</li>
          <li>Shop and place reviews are visible to all platform visitors without requiring a login</li>
        </ul>
        <p>You may edit or delete your own reviews and portfolio content at any time from your account settings. Deleted content is removed from public view within 24 hours.</p>
      </>
    ),
  },
  {
    id: "pp-5", number: "05 — Calls", title: "Calling & Communication Privacy",
    content: (
      <>
        <p>Vestique's in-platform calling feature is designed with your privacy in mind:</p>
        <ul>
          <li>Vestique does not record or store the content of any calls</li>
          <li>Call metadata (timestamp, duration, participants) may be retained for up to 90 days for safety purposes</li>
          <li>Your personal phone number is never shared — all calls are routed securely through the platform</li>
          <li>You may block any user from calling you through your account settings at any time</li>
        </ul>
      </>
    ),
  },
  {
    id: "pp-6", number: "06 — Your Rights", title: "Your Rights",
    content: (
      <>
        <p>You have the following rights regarding your personal data on Vestique:</p>
        <ul>
          <li><strong>Access:</strong> Request a copy of all data we hold about you</li>
          <li><strong>Correction:</strong> Update or correct your profile and account information</li>
          <li><strong>Deletion:</strong> Request full deletion of your account and all associated data</li>
          <li><strong>Review Control:</strong> Edit or delete any review you have submitted</li>
          <li><strong>Portfolio Control:</strong> Remove any uploaded images or posts from your profile at any time</li>
          <li><strong>Opt-Out:</strong> Unsubscribe from marketing communications at any time</li>
        </ul>
        <p>To exercise any of these rights, contact us at <strong>privacy@vestique.in</strong>. We will respond within 30 days.</p>
      </>
    ),
  },
  {
    id: "pp-7", number: "07 — Data Retention", title: "Data Retention",
    content: (
      <ul>
        <li>Account data is retained for the duration of your account's existence</li>
        <li>Portfolio images and posts are retained until deleted by the professional</li>
        <li>Reviews are retained until deleted by the author or removed for policy violations</li>
        <li>Call metadata is retained for 90 days and then permanently deleted</li>
        <li>Upon account deletion, all personal data is removed within 30 days</li>
      </ul>
    ),
  },
  {
    id: "pp-8", number: "08 — Contact", title: "Privacy Contact",
    content: (
      <ul>
        <li>Email: privacy@vestique.in</li>
        <li>Address: Vestique HQ, Kerala, India</li>
        <li>Response Time: Within 30 days of receipt</li>
      </ul>
    ),
  },
];

export default function LegalPage() {
  const { hash } = useLocation();
  const [activeTab, setActiveTab] = useState(() => hash === "#privacy" ? "privacy" : "tos");
  const [activeSection, setActiveSection] = useState("");
  const sectionRefs = useRef({});

  // Sync tab whenever the URL hash changes (e.g. coming from Register page)
  useEffect(() => {
    setActiveTab(hash === "#privacy" ? "privacy" : "tos");
  }, [hash]);

  const switchTab = (tab) => {
    setActiveTab(tab);
  };

  const sections = activeTab === "tos" ? TOS_SECTIONS : PRIVACY_SECTIONS;

  useEffect(() => {
    setActiveSection("");
    const observers = [];
    sections.forEach(({ id }) => {
      const el = sectionRefs.current[id];
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActiveSection(id); },
        { threshold: 0.4 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, [activeTab]);

  const scrollTo = (id) => {
    sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500&display=swap');
        :root{--ink:#0e0e0e;--paper:#ffffff;--gold:#b8975a;--muted:#7a7060;--rule:#e2ddd6;}
        .lw *{box-sizing:border-box;}
        .lw{font-family:'DM Sans',sans-serif;background:var(--paper);color:var(--ink);min-height:100vh;}
        .lw-header{border-bottom:1px solid var(--rule);padding:28px 60px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;background:var(--paper);z-index:100;}
        .lw-logo{font-family:'Cormorant Garamond',serif;font-size:26px;font-weight:600;letter-spacing:4px;text-transform:uppercase;color:var(--ink);}
        .lw-logo span{color:var(--gold);}
        .lw-date{font-size:12px;color:var(--muted);letter-spacing:1px;text-transform:uppercase;}
        .lw-hero{padding:80px 60px 60px;border-bottom:1px solid var(--rule);display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:end;}
        .lw-hero-title{font-family:'Cormorant Garamond',serif;font-size:clamp(52px,6vw,88px);font-weight:300;line-height:1.0;letter-spacing:-1px;}
        .lw-hero-title em{font-style:italic;color:var(--gold);}
        .lw-hero-desc{color:var(--muted);font-size:14px;max-width:360px;line-height:1.9;border-left:2px solid var(--gold);padding-left:20px;}
        .lw-tabs{display:flex;border-bottom:1px solid var(--rule);padding:0 60px;}
        .lw-tab{font-family:'DM Sans',sans-serif;font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:500;padding:22px 32px;border:none;background:transparent;cursor:pointer;color:var(--muted);border-bottom:2px solid transparent;margin-bottom:-1px;transition:all 0.25s ease;}
        .lw-tab.active{color:var(--ink);border-bottom-color:var(--gold);}
        .lw-tab:hover:not(.active){color:var(--ink);}
        .lw-layout{display:grid;grid-template-columns:240px 1fr;min-height:80vh;}
        .lw-sidebar{border-right:1px solid var(--rule);padding:48px 32px;position:sticky;top:73px;height:fit-content;}
        .lw-sidebar-label{font-size:10px;letter-spacing:2.5px;text-transform:uppercase;color:var(--muted);margin-bottom:20px;font-weight:500;}
        .lw-sidebar ul{list-style:none;padding:0;margin:0;}
        .lw-sidebar li{margin-bottom:4px;}
        .lw-sbtn{color:var(--muted);font-size:13px;padding:6px 0 6px 12px;display:block;transition:color 0.2s;border-left:2px solid transparent;cursor:pointer;background:none;border-top:none;border-right:none;border-bottom:none;font-family:'DM Sans',sans-serif;width:100%;text-align:left;}
        .lw-sbtn:hover,.lw-sbtn.active{color:var(--ink);border-left-color:var(--gold);}
        .lw-content{padding:60px 80px;max-width:780px;}
        .lw-section{margin-bottom:64px;animation:fadeUp 0.5s ease forwards;opacity:0;transform:translateY(16px);}
        @keyframes fadeUp{to{opacity:1;transform:translateY(0);}}
        .lw-num{font-family:'Cormorant Garamond',serif;font-size:13px;color:var(--gold);letter-spacing:2px;margin-bottom:8px;}
        .lw-section h2{font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:400;margin-bottom:20px;letter-spacing:-0.3px;}
        .lw-section p{color:#3a3530;margin-bottom:14px;font-size:14.5px;line-height:1.8;}
        .lw-section ul{padding:0;list-style:none;margin-bottom:14px;}
        .lw-section li{font-size:14.5px;color:#3a3530;padding:6px 0 6px 20px;position:relative;border-bottom:1px solid var(--rule);line-height:1.8;}
        .lw-section li::before{content:'—';position:absolute;left:0;color:var(--gold);font-size:12px;}
        .highlight-box{background:#ebe7e0;border-left:3px solid var(--gold);padding:20px 24px;margin:24px 0;border-radius:0 6px 6px 0;font-size:14px;color:var(--ink);line-height:1.8;}
        .lw-footer{border-top:1px solid var(--rule);padding:40px 60px;display:flex;justify-content:space-between;align-items:center;font-size:13px;color:var(--muted);}
        @media(max-width:768px){
          .lw-header,.lw-hero,.lw-tabs,.lw-footer{padding-left:24px;padding-right:24px;}
          .lw-hero{grid-template-columns:1fr;}
          .lw-layout{grid-template-columns:1fr;}
          .lw-sidebar{display:none;}
          .lw-content{padding:40px 24px;}
          .lw-tab{padding:18px 16px;font-size:11px;}
        }
      `}</style>

      <div className="lw">
        <header className="lw-header">
          <span className="lw-logo">Vesti<span>que</span></span>
          <span className="lw-date">Last updated: March 2026</span>
        </header>

        <section className="lw-hero">
          <h1 className="lw-hero-title">Legal &amp;<br /><em>Transparency</em></h1>
          <p className="lw-hero-desc">
            Vestique connects customers with professional designers and tailors. These documents outline the rules, rights, and responsibilities for everyone on our platform.
          </p>
        </section>

        <nav className="lw-tabs">
          <button className={`lw-tab ${activeTab === "tos" ? "active" : ""}`} onClick={() => switchTab("tos")}>Terms of Service</button>
          <button className={`lw-tab ${activeTab === "privacy" ? "active" : ""}`} onClick={() => switchTab("privacy")}>Privacy Policy</button>
        </nav>

        <div className="lw-layout">
          <aside className="lw-sidebar">
            <p className="lw-sidebar-label">Contents</p>
            <ul>
              {sections.map(({ id, title }) => (
                <li key={id}>
                  <button className={`lw-sbtn ${activeSection === id ? "active" : ""}`} onClick={() => scrollTo(id)}>
                    {title}
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <main className="lw-content">
            {sections.map(({ id, number, title, content }, i) => (
              <div
                key={`${activeTab}-${id}`}
                id={id}
                className="lw-section"
                ref={(el) => (sectionRefs.current[id] = el)}
                style={{ animationDelay: `${i * 0.05 + 0.05}s` }}
              >
                <p className="lw-num">{number}</p>
                <h2>{title}</h2>
                {content}
              </div>
            ))}
          </main>
        </div>

        <footer className="lw-footer">
          <span>© 2026 Vestique. All rights reserved.</span>
          <span>Questions? legal@vestique.in</span>
        </footer>
      </div>
    </>
  );
}
