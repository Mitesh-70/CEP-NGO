"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const role = localStorage.getItem("userRole");
      if (role === "COLLEGE") router.replace("/college-portal/profile");
      else if (role === "NGO") router.replace("/ngo-portal/profile");
    } catch (_) {}
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res: any = await auth.login(email.trim(), password);
      const userRole = res.user?.role || res.role;
      if (userRole === "COLLEGE" || userRole === "COLLEGE_REP") {
        router.push("/college-portal/profile");
      } else if (userRole === "NGO" || userRole === "NGO_REP") {
        router.push("/ngo-portal/profile");
      } else {
        router.push("/");
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          (Array.isArray(err.response?.data?.message)
            ? err.response.data.message.join(", ")
            : null) ||
          err.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* ── Fonts ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,500&family=Inter:wght@400;500;600;700;800&display=swap');

        * { box-sizing: border-box; }

        .login-page {
          min-height: 100vh;
          width: 100%;
          display: flex;
          flex-direction: column;
          background: linear-gradient(160deg, #f5fbf5 0%, #eaf5ea 40%, #e6f2e6 100%);
          font-family: 'Inter', sans-serif;
          position: relative;
          overflow: hidden;
        }

        /* ── Background decorative waves ── */
        .login-bg { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 0; }

        /* ── Logo bar ── */
        .login-logo-bar {
          position: relative; z-index: 20;
          padding: 24px 52px 0;
          display: flex; align-items: center;
        }

        /* ── Main body ── */
        .login-body {
          position: relative; z-index: 10;
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: space-between;
          max-width: 1160px;
          width: 100%;
          margin: 0 auto;
          padding: 10px 52px 36px;
          gap: 32px;
        }

        /* ── Left column ── */
        .login-left {
          flex: 0 0 50%;
          max-width: 520px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .login-welcome-black {
          font-family: 'Playfair Display', Georgia, serif;
          font-weight: 700;
          font-style: normal;
          font-size: clamp(52px, 7vw, 80px);
          color: #1a1a1a;
          line-height: 1.0;
          margin: 0;
          letter-spacing: -1px;
        }
        .login-welcome-green {
          font-family: 'Playfair Display', Georgia, serif;
          font-weight: 500;
          font-style: italic;
          font-size: clamp(52px, 7vw, 78px);
          color: #1a6b3a;
          line-height: 1.0;
          margin: 0;
          letter-spacing: -1px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .login-green-line {
          width: 52px; height: 2.5px;
          background: #1a6b3a;
          border-radius: 2px;
          margin: 10px 0 14px;
        }

        .login-tagline {
          font-size: 15px;
          color: #5c7a65;
          font-weight: 400;
          line-height: 1.65;
          margin: 0 0 20px;
          max-width: 280px;
        }

        .login-illustration {
          width: 115%;
          max-height: 400px;
          object-fit: contain;
          object-position: left bottom;
          pointer-events: none;
          user-select: none;
          margin-left: -16px;
        }

        /* ── Right column ── */
        .login-right {
          flex: 0 0 45%;
          max-width: 460px;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          padding-top: 24px;
          padding-bottom: 32px;
        }

        .login-form-heading {
          font-family: 'Inter', sans-serif;
          font-size: clamp(22px, 2.8vw, 30px);
          font-weight: 800;
          color: #111;
          margin: 0 0 6px;
          line-height: 1.2;
          letter-spacing: -0.4px;
        }
        .login-form-heading span {
          color: #1a7a40;
          font-weight: 800;
        }

        .login-form-underline {
          width: 40px; height: 2.5px;
          background: #1a7a40;
          border-radius: 2px;
          margin-bottom: 12px;
        }

        .login-form-sub {
          font-size: 14px;
          color: #7a8c80;
          font-weight: 400;
          margin: 0 0 28px;
          line-height: 1.5;
        }

        /* Underline-only input fields */
        .login-field {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 1.5px solid #c5d8c9;
          padding: 14px 0 14px;
          margin-bottom: 28px;
          transition: border-color 0.2s;
          position: relative;
        }
        .login-field:focus-within {
          border-bottom-color: #1a7a40;
        }
        .login-field-icon {
          flex-shrink: 0;
          color: #7aaa88;
          display: flex;
          align-items: center;
        }
        .login-field input {
          flex: 1;
          border: none;
          outline: none;
          background: transparent;
          font-size: 15px;
          font-family: 'Inter', sans-serif;
          color: #222;
          font-weight: 400;
        }
        .login-field input::placeholder {
          color: #9fb5a5;
          font-weight: 400;
        }
        .login-eye {
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
          color: #9fb5a5;
          display: flex;
          align-items: center;
          flex-shrink: 0;
        }
        .login-eye:hover { color: #5a7a65; }

        .login-forgot {
          display: flex;
          justify-content: flex-end;
          width: 100%;
          margin-bottom: 22px;
          margin-top: -10px;
        }
        .login-forgot a {
          font-size: 13px;
          font-weight: 600;
          color: #1a7a40;
          text-decoration: none;
        }
        .login-forgot a:hover { text-decoration: underline; }

        .login-btn {
          width: 100%;
          padding: 16px 0;
          background: #1a7a40;
          color: #fff;
          font-weight: 700;
          font-size: 17px;
          font-family: 'Inter', sans-serif;
          border-radius: 9999px;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          letter-spacing: 0.01em;
          box-shadow: 0 4px 20px rgba(26,122,64,0.22);
          transition: background 0.18s, box-shadow 0.18s;
          margin-bottom: 20px;
        }
        .login-btn:hover:not(:disabled) { background: #155e32; box-shadow: 0 6px 28px rgba(26,122,64,0.28); }
        .login-btn:disabled { opacity: 0.65; cursor: not-allowed; }

        .login-register {
          font-size: 13.5px;
          color: #7a8c80;
          text-align: center;
          width: 100%;
          font-weight: 400;
        }
        .login-register a {
          color: #1a1a1a;
          font-weight: 700;
          text-decoration: none;
        }
        .login-register a:hover { text-decoration: underline; }

        .login-error {
          width: 100%;
          padding: 11px 16px;
          background: #fff1f2;
          border: 1px solid #fecdd3;
          border-radius: 10px;
          font-size: 13px;
          color: #dc2626;
          margin-bottom: 12px;
          font-family: 'Inter', sans-serif;
        }

        @keyframes spin { to { transform: rotate(360deg); } }
        .spin { animation: spin 0.8s linear infinite; }

        @media (max-width: 900px) {
          .login-body { flex-direction: column; padding: 16px 24px 32px; gap: 20px; }
          .login-left { max-width: 100%; }
          .login-right { max-width: 100%; padding-left: 0; }
          .login-logo-bar { padding: 20px 24px 0; }
        }
      `}</style>

      <div className="login-page">

        {/* ── Background SVG waves ── */}
        <div className="login-bg">
          {/* Soft radial blob top-center */}
          <div style={{
            position: "absolute", top: "-60px", left: "18%",
            width: 520, height: 520,
            background: "radial-gradient(circle, rgba(180,240,195,0.28) 0%, transparent 70%)",
            borderRadius: "50%",
          }} />
          {/* Rolling hill waves bottom */}
          <svg style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: 220 }}
            viewBox="0 0 1440 220" preserveAspectRatio="none">
            <path fill="rgba(168,228,168,0.28)"
              d="M0,140L80,128C160,116,320,92,480,98C640,104,800,140,960,144C1120,148,1280,120,1360,106L1440,92L1440,220L0,220Z" />
          </svg>
          <svg style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: 160 }}
            viewBox="0 0 1440 160" preserveAspectRatio="none">
            <path fill="rgba(134,214,134,0.18)"
              d="M0,100L90,88C180,76,360,52,540,58C720,64,900,100,1080,104C1260,108,1380,80,1440,66L1440,160L0,160Z" />
          </svg>
          {/* Bottom-right leaf clusters */}
          <svg style={{ position: "absolute", bottom: -8, right: 24, width: 220, height: 180, opacity: 0.55 }}
            viewBox="0 0 220 180" fill="none">
            <ellipse cx="170" cy="150" rx="55" ry="22" fill="#a8d8a8" transform="rotate(-30 170 150)" />
            <ellipse cx="140" cy="140" rx="48" ry="18" fill="#7cc47c" transform="rotate(-50 140 140)" />
            <ellipse cx="195" cy="130" rx="40" ry="14" fill="#b8e8b8" transform="rotate(-15 195 130)" />
            <ellipse cx="120" cy="155" rx="52" ry="16" fill="#90cc90" transform="rotate(-65 120 155)" />
          </svg>
          <svg style={{ position: "absolute", bottom: -8, right: 0, width: 140, height: 140, opacity: 0.4 }}
            viewBox="0 0 100 100" fill="#2d8a4e">
            <path d="M90 90C70 50 30 40 10 30C30 50 50 70 90 90Z" />
            <path d="M80 80C60 45 25 35 5 25C25 45 45 65 80 80Z" />
          </svg>
        </div>

        {/* ── Logo bar ── */}
        <div className="login-logo-bar">
          <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
            <img
              src="/images-website/logo.png"
              alt="SevaSaarthi Logo"
              style={{ width: 42, height: 42, objectFit: "contain" }}
            />
            <span style={{ fontSize: 20, fontWeight: 700, color: "#111", fontFamily: "'Inter', sans-serif", letterSpacing: "-0.3px" }}>
              Seva<span style={{ color: "#1a7a40" }}>Saarthi</span>
            </span>
          </Link>
        </div>

        {/* ── Main two-column body ── */}
        <div className="login-body">

          {/* ── LEFT ── */}
          <div className="login-left">

            {/* "Welcome" — large black serif */}
            <h1 className="login-welcome-black">Welcome</h1>

            {/* "back" — green italic serif + leaf SVG */}
            <div className="login-welcome-green">
              back
              {/* Leaf */}
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" style={{ marginLeft: 2, marginBottom: -2 }}>
                <path d="M22 4C14 4 8 10 8 17C8 20 9.5 22.5 12 24.5C9 21 9 16 14 11C17 8 22 4 22 4Z" fill="#1a7a40"/>
                <path d="M17 10C12 10 7.5 14 7.5 19.5C7.5 21.5 8.5 23 10 24C8.5 21.5 8.5 18 12.5 14.5C14.5 12.5 17 10 17 10Z" fill="#4abe78"/>
              </svg>
            </div>

            {/* Short green underline */}
            <div className="login-green-line" />

            {/* Tagline */}
            <p className="login-tagline">
              Login to continue building<br />meaningful community impact.
            </p>

            {/* Illustration */}
            <img
              src="/images-website/login_security_team.png"
              alt="Security & Collaboration Illustration"
              className="login-illustration"
            />
          </div>

          {/* ── RIGHT — open form, no card ── */}
          <div className="login-right">

            {/* Heading */}
            <h2 className="login-form-heading" style={{ marginTop: 32 }}>
              Login to <span>SevaSaarthi</span>
            </h2>

            {/* Green underline under heading */}
            <div className="login-form-underline" />

            {/* Subtitle */}
            <p className="login-form-sub" style={{ marginBottom: 36 }}>Access your account and continue making a difference.</p>

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ width: "100%" }}>

              {/* Email field — bottom border only */}
              <div className="login-field">
                <span className="login-field-icon">
                  {/* Envelope icon */}
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2"/>
                    <path d="M2 7l10 7 10-7"/>
                  </svg>
                </span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                />
              </div>

              {/* Password field — bottom border only */}
              <div className="login-field">
                <span className="login-field-icon">
                  {/* Lock icon */}
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                />
                <button
                  type="button"
                  className="login-eye"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    /* Eye-off */
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    /* Eye */
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12S5 4 12 4s11 8 11 8-4 8-11 8S1 12 1 12z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>

              {/* Forgot password */}
              <div className="login-forgot">
                <Link href="/forgot-password">Forgot password?</Link>
              </div>

              {/* Error */}
              {error && <div className="login-error">{error}</div>}

              {/* Sign in button */}
              <button type="submit" disabled={loading} className="login-btn">
                {loading ? (
                  <>
                    <span
                      className="spin"
                      style={{
                        display: "inline-block", width: 18, height: 18,
                        border: "2.5px solid rgba(255,255,255,0.35)",
                        borderTopColor: "#fff", borderRadius: "50%",
                      }}
                    />
                    Logging in…
                  </>
                ) : (
                  <>
                    Login
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </>
                )}
              </button>

              {/* Register */}
              <p className="login-register">
                Don&apos;t have an account?{" "}
                <Link href="/register">Register here</Link>
              </p>
            </form>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          position: "relative", zIndex: 10,
          textAlign: "center", padding: "0 0 14px",
          fontSize: 12, color: "#9ab5a0",
          fontFamily: "'Inter', sans-serif",
        }}>
          &copy; {new Date().getFullYear()} SevaSaarthi. All rights reserved.
        </div>
      </div>
    </>
  );
}
