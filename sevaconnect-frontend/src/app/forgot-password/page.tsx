"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { auth } from "@/lib/api";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await auth.forgotPassword(email.trim());
      setSuccess(res.message);
      setStep("otp");
    } catch (err: any) {
      setError(err.message || "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await auth.resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });
      setSuccess(res.message);
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

        .fp-root {
          min-height: 100vh;
          width: 100%;
          display: flex;
          font-family: 'Inter', sans-serif;
        }

        .fp-left {
          flex: 1;
          background-color: #F7F6FC;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        .fp-image-container {
          position: relative;
          width: 80%;
          max-width: 500px;
          aspect-ratio: 4/3;
        }

        .fp-right {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background-color: #ffffff;
          padding: 40px;
          position: relative;
        }

        .fp-logo-bar {
          position: absolute;
          top: 40px;
          width: 100%;
          display: flex;
          justify-content: center;
        }

        .fp-logo-link {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
        }

        .fp-logo-img {
          width: 36px;
          height: 36px;
          object-fit: contain;
        }

        .fp-logo-text {
          font-size: 20px;
          font-weight: 800;
          color: #1a1a1a;
          letter-spacing: -0.5px;
        }

        .fp-form-container {
          width: 100%;
          max-width: 440px;
          margin-top: 60px;
        }

        .fp-title-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 32px;
        }

        .fp-back-icon {
          color: #3b82f6;
          cursor: pointer;
        }

        .fp-title {
          font-size: 26px;
          font-weight: 700;
          color: #111827;
          margin: 0;
        }

        .fp-subtitle {
          font-size: 14px;
          color: #374151;
          margin-bottom: 24px;
          font-weight: 500;
        }

        .fp-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-bottom: 20px;
        }

        .fp-input {
          width: 100%;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 4px;
          padding: 12px 16px;
          font-size: 14px;
          color: #111827;
          outline: none;
          transition: border-color 0.2s;
        }

        .fp-input::placeholder {
          color: #9ca3af;
        }

        .fp-input:focus {
          border-color: #3b82f6;
        }

        .fp-btn {
          width: 100%;
          padding: 14px 0;
          background: #2196F3;
          color: #fff;
          font-weight: 600;
          font-size: 15px;
          border-radius: 4px;
          border: none;
          cursor: pointer;
          transition: background 0.2s;
          margin-bottom: 12px;
        }

        .fp-btn:hover:not(:disabled) {
          background: #1976D2;
        }

        .fp-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .fp-info-text {
          text-align: center;
          font-size: 13px;
          color: #6b7280;
          margin-top: 8px;
        }

        .fp-error {
          padding: 12px;
          background: #fef2f2;
          color: #dc2626;
          border-radius: 6px;
          font-size: 13px;
          margin-bottom: 20px;
          text-align: center;
        }

        .fp-success {
          padding: 12px;
          background: #f0fdf4;
          color: #16a34a;
          border-radius: 6px;
          font-size: 13px;
          margin-bottom: 20px;
          text-align: center;
        }

        .fp-footer {
          position: absolute;
          bottom: 40px;
          width: 100%;
          text-align: center;
          font-size: 12px;
          color: #9ca3af;
        }

        @media (max-width: 900px) {
          .fp-root {
            flex-direction: column;
          }
          .fp-left {
            display: none;
          }
        }
      `}</style>

      <div className="fp-root">
        {/* Left Side: Image */}
        <div className="fp-left">
          <div className="fp-image-container">
            <Image
              src="/images-website/forgot_password.svg"
              alt="Forgot Password Illustration"
              fill
              priority
            />
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="fp-right">
          <div className="fp-logo-bar">
            <Link href="/" className="fp-logo-link">
              <img
                src="/images-website/logo.png"
                alt="SevaSaarthi Logo"
                className="fp-logo-img"
              />
              <span className="fp-logo-text">
                Seva<span style={{ color: "#15803D" }}>Saarthi</span>
              </span>
            </Link>
          </div>

          <div className="fp-form-container">
            <div className="fp-title-row">
              <Link href="/login">
                <ChevronLeft className="fp-back-icon" size={24} strokeWidth={2.5} />
              </Link>
              <h1 className="fp-title">Forgot Password</h1>
            </div>

            {error && <div className="fp-error">{error}</div>}
            {success && <div className="fp-success">{success}</div>}

            {step === "email" ? (
              <form onSubmit={handleSendOtp}>
                <p className="fp-subtitle">
                  Enter the email address you used to register with SevaSaarthi.
                </p>

                <div className="fp-field">
                  <input
                    type="email"
                    required
                    className="fp-input"
                    placeholder="Please enter your email id"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <button type="submit" className="fp-btn" disabled={loading}>
                  {loading ? "Sending..." : "Send Confirmation"}
                </button>
                <div className="fp-info-text">you'll receive an otp</div>
              </form>
            ) : (
              <form onSubmit={handleResetPassword}>
                <p className="fp-subtitle">
                  We've sent an OTP to <strong>{email}</strong>. Enter it below along with your new password.
                </p>

                <div className="fp-field">
                  <input
                    type="text"
                    required
                    className="fp-input"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                  />
                </div>

                <div className="fp-field">
                  <input
                    type="password"
                    required
                    className="fp-input"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>

                <button type="submit" className="fp-btn" disabled={loading}>
                  {loading ? "Resetting..." : "Reset Password"}
                </button>
              </form>
            )}
          </div>

          <div className="fp-footer">
            Terms &amp; Conditions &bull; Privacy policy
          </div>
        </div>
      </div>
    </>
  );
}
