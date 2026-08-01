"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { auth } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Load remembered credentials if present
    const savedEmail = localStorage.getItem("rememberedEmail");
    const savedPassword = localStorage.getItem("rememberedPassword");
    if (savedEmail && savedPassword) {
      setEmail(savedEmail);
      setPassword(savedPassword);
      setRememberMe(true);
    }

    try {
      const role = localStorage.getItem("userRole");
      if (role === "COLLEGE") router.replace("/college-portal/dashboard");
      else if (role === "NGO") router.replace("/ngo-portal/dashboard");
      else if (role === "ADMIN") router.replace("/admin/analytics");
    } catch (_) {}
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (rememberMe) {
        localStorage.setItem("rememberedEmail", email.trim());
        localStorage.setItem("rememberedPassword", password);
      } else {
        localStorage.removeItem("rememberedEmail");
        localStorage.removeItem("rememberedPassword");
      }
      const res: any = await auth.login(email.trim(), password);
      const userRole = res.user?.role || res.role;
      if (userRole === "COLLEGE" || userRole === "COLLEGE_REP") {
        router.push("/college-portal/dashboard");
      } else if (userRole === "NGO" || userRole === "NGO_REP") {
        router.push("/ngo-portal/dashboard");
      } else if (userRole === "ADMIN") {
        router.push("/admin/analytics");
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
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Inter:wght@400;500;600;700;800&display=swap');

        .login-page-root {
          min-height: 100vh;
          width: 100%;
          position: relative;
          overflow: hidden;
          font-family: 'Inter', sans-serif;
          display: flex;
          flex-direction: column;
        }

        .login-bg {
          position: fixed;
          inset: 0;
          width: 100vw;
          height: 100vh;
          object-fit: cover;
          object-position: center;
          z-index: 0;
          pointer-events: none;
          user-select: none;
          background-color: #f5faee;
        }

        .login-logo-bar {
          position: relative;
          z-index: 20;
          padding: 28px 44px 0;
        }

        .login-logo-link {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
        }

        .login-logo-img {
          width: 46px;
          height: 46px;
          object-fit: contain;
          filter: drop-shadow(0 2px 6px rgba(0,0,0,0.12));
        }

        .login-logo-text {
          font-size: 22px;
          font-weight: 800;
          color: #1a1a1a;
          font-family: 'Inter', sans-serif;
          letter-spacing: -0.5px;
          text-shadow: 0 1px 3px rgba(255,255,255,0.8);
        }

        .login-main {
          position: relative;
          z-index: 10;
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          padding: 0 220px 80px 0;
        }

        .login-form-wrap {
          width: 100%;
          max-width: 420px;
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-top: -40px;
        }

        .login-heading {
          font-family: 'DM Serif Display', Georgia, serif;
          font-size: clamp(30px, 3.5vw, 40px);
          font-weight: 400;
          color: #1a1a1a;
          text-align: center;
          margin: 0 0 6px;
          letter-spacing: -0.3px;
          line-height: 1.2;
        }

        .login-subheading {
          font-size: 14px;
          color: #5a6e60;
          text-align: center;
          margin-bottom: 32px;
          font-weight: 400;
          line-height: 1.5;
          font-family: 'Inter', sans-serif;
        }

        .login-form {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .login-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .login-label {
          font-size: 15px;
          font-weight: 700;
          color: #2a3a2e;
          margin-left: 20px;
          font-family: 'Inter', sans-serif;
          letter-spacing: 0.01em;
        }

        .login-input {
          width: 100%;
          background: rgba(255, 255, 255, 0.9);
          border: 1.5px solid rgba(0, 0, 0, 0.08);
          border-radius: 9999px;
          padding: 15px 26px;
          font-size: 15px;
          font-family: 'Inter', sans-serif;
          color: #1a2a1e;
          outline: none;
          transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
          -webkit-appearance: none;
          box-sizing: border-box;
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
        }

        .login-input::placeholder {
          color: #9aaa9e;
          font-weight: 400;
        }

        .login-input:focus {
          border-color: #15803D;
          background: rgba(255, 255, 255, 0.88);
          box-shadow: 0 0 0 4px rgba(21,128,61,0.1), 0 2px 12px rgba(0,0,0,0.06);
        }

        .login-pw-wrap {
          position: relative;
        }

        .login-pw-toggle {
          position: absolute;
          right: 18px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: #9aaa9e;
          display: flex;
          align-items: center;
          padding: 0;
          line-height: 1;
        }

        .login-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: -6px;
        }

        .login-remember {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: #5a6e60;
          font-family: 'Inter', sans-serif;
          cursor: pointer;
        }

        .login-remember input[type="checkbox"] {
          accent-color: #15803D;
          width: 15px;
          height: 15px;
          cursor: pointer;
        }

        .login-forgot a {
          font-size: 13px;
          font-weight: 600;
          color: #15803D;
          text-decoration: none;
          font-family: 'Inter', sans-serif;
        }

        .login-forgot a:hover { text-decoration: underline; }

        .login-error {
          padding: 12px 20px;
          background: rgba(255,241,242,0.9);
          border: 1px solid #fecdd3;
          border-radius: 16px;
          font-size: 13px;
          color: #dc2626;
          font-family: 'Inter', sans-serif;
          backdrop-filter: blur(8px);
        }

        .login-btn {
          width: 100%;
          padding: 16px 0;
          background: #15803D;
          color: #fff;
          font-weight: 700;
          font-size: 16px;
          border-radius: 9999px;
          border: none;
          cursor: pointer;
          font-family: 'Inter', sans-serif;
          letter-spacing: 0.01em;
          box-shadow: 0 4px 20px rgba(21,128,61,0.25);
          transition: background 0.2s, box-shadow 0.2s, transform 0.1s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 4px;
        }

        .login-btn:hover:not(:disabled) {
          background: #116932;
          box-shadow: 0 6px 24px rgba(21,128,61,0.3);
        }

        .login-btn:active:not(:disabled) {
          transform: scale(0.99);
        }

        .login-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .login-register {
          margin-top: 20px;
          font-size: 13px;
          color: #4a6a50;
          text-align: center;
          font-family: 'Inter', sans-serif;
        }

        .login-register a {
          color: #15803D;
          font-weight: 700;
          text-decoration: none;
        }

        .login-register a:hover { text-decoration: underline; }

        .login-spinner {
          display: inline-block;
          width: 18px;
          height: 18px;
          border: 2.5px solid rgba(255,255,255,0.4);
          border-top-color: #fff;
          border-radius: 50%;
          animation: lspin 0.8s linear infinite;
        }

        @keyframes lspin { to { transform: rotate(360deg); } }

        .login-footer {
          position: relative;
          z-index: 10;
          text-align: center;
          padding: 0 0 14px;
          font-size: 12px;
          color: rgba(60,80,65,0.6);
          font-family: 'Inter', sans-serif;
        }

        @media (max-width: 768px) {
          .login-main {
            justify-content: center;
            padding: 20px 20px 32px;
          }
          .login-logo-bar { padding: 20px 24px 0; }
        }
      `}</style>

      <div className="login-page-root">
        {/* Full-screen nature background */}
        <Image
          src="/images-website/login_bg_nature.png"
          alt="Login Background"
          fill
          priority
          quality={85}
          className="login-bg"
          sizes="100vw"
        />

        {/* Logo — top-left */}
        <div className="login-logo-bar">
          <Link href="/" className="login-logo-link">
            <img
              src="/images-website/logo.png"
              alt="SevaSaarthi Logo"
              className="login-logo-img"
            />
            <span className="login-logo-text">
              Seva<span style={{ color: "#15803D" }}>Saarthi</span>
            </span>
          </Link>
        </div>

        {/* Main area — form on the right */}
        <div className="login-main">
          <div className="login-form-wrap">
            <h2 className="login-heading">
              Login to <span style={{ color: "#15803D" }}>SevaSaarthi</span>
            </h2>
            <p className="login-subheading">
              Access your account and continue making a difference.
            </p>

            <form className="login-form" onSubmit={handleSubmit}>
              {/* Email */}
              <div className="login-field">
                <label className="login-label">Email</label>
                <input
                  className="login-input"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder=""
                />
              </div>

              {/* Password */}
              <div className="login-field">
                <label className="login-label">Password</label>
                <div className="login-pw-wrap">
                  <input
                    className="login-input"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••••••••"
                    style={{ paddingRight: 52 }}
                  />
                  <button
                    type="button"
                    className="login-pw-toggle"
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Remember me & Forgot password */}
              <div className="login-actions">
                <label className="login-remember">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>
                <div className="login-forgot">
                  <Link href="/forgot-password">Forgot Password?</Link>
                </div>
              </div>

              {/* Error */}
              {error && <div className="login-error">{error}</div>}

              {/* Submit */}
              <button type="submit" className="login-btn" disabled={loading}>
                {loading ? (
                  <>
                    <span className="login-spinner" />
                    Logging in…
                  </>
                ) : (
                  "Login"
                )}
              </button>
            </form>

            <p className="login-register">
              Don&apos;t have an account?{" "}
              <Link href="/register">Register here</Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="login-footer">
          &copy; {new Date().getFullYear()} SevaSaarthi. All rights reserved.
        </div>
      </div>
    </>
  );
}
