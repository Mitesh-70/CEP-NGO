"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";
import { auth } from "@/lib/api";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "otp" | "reset">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === "otp" && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await auth.forgotPassword(email.trim());
      setStep("otp");
      setTimer(30);
      setSuccess(`Enter the OTP sent to ${email.trim()}`);
    } catch (err: any) {
      if (err.message === "USER NOT REGISTERED!") {
        setError("USER NOT REGISTERED!");
      } else {
        setError(err.message || "Failed to send OTP.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (timer > 0) return;
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      await auth.forgotPassword(email.trim());
      setTimer(30);
      setSuccess(`Enter the OTP sent to ${email.trim()}`);
    } catch (err: any) {
      setError(err.message || "Failed to resend OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await auth.verifyOtp(email.trim(), otp.trim());
      setStep("reset");
      setSuccess(null);
      setError(null);
    } catch (err: any) {
      setError(err.message || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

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
          mix-blend-mode: multiply;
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
          width: 72px;
          height: 72px;
          object-fit: contain;
        }

        .fp-logo-text {
          font-size: 36px;
          font-weight: 800;
          color: #1a1a1a;
          letter-spacing: -0.5px;
        }

        .fp-form-container {
          width: 100%;
          max-width: 480px;
          margin-top: 50px;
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
          font-size: 24px;
          font-weight: 700;
          color: #111827;
          margin: 0;
        }

        .fp-subtitle {
          font-size: 20px;
          color: #374151;
          margin-bottom: 32px;
          font-weight: 500;
        }

        .fp-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-bottom: 24px;
          position: relative;
        }

        .fp-input {
          width: 100%;
          background: #ffffff;
          border: 1px solid #3b82f6; 
          border-radius: 9999px;
          padding: 16px 28px;
          font-size: 18px;
          color: #111827;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .fp-input::placeholder {
          color: #9ca3af;
        }

        .fp-input:focus {
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
        }

        .fp-password-toggle {
          position: absolute;
          right: 20px;
          top: 50%;
          transform: translateY(-50%);
          color: #6b7280;
          cursor: pointer;
          background: none;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 4px;
        }

        .fp-password-toggle:hover {
          color: #374151;
        }

        .fp-btn {
          width: 100%;
          padding: 16px 0;
          background: #2196F3;
          color: #fff;
          font-weight: 600;
          font-size: 18px;
          border-radius: 9999px;
          border: none;
          cursor: pointer;
          transition: background 0.2s;
          margin-bottom: 16px;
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
          font-size: 16px;
          color: #6b7280;
          margin-top: 8px;
        }

        .fp-error {
          padding: 14px;
          background: #fef2f2;
          color: #dc2626;
          border-radius: 8px;
          font-size: 15px;
          margin-bottom: 24px;
          text-align: center;
          font-weight: 600;
        }

        .fp-success {
          padding: 14px;
          background: #f0fdf4;
          color: #16a34a;
          border-radius: 8px;
          font-size: 15px;
          margin-bottom: 24px;
          text-align: center;
          font-weight: 600;
        }

        .fp-footer {
          position: absolute;
          bottom: 40px;
          width: 100%;
          text-align: center;
          font-size: 14px;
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
                <ChevronLeft className="fp-back-icon" size={32} strokeWidth={2.5} />
              </Link>
              <h1 className="fp-title">Forgot Password</h1>
            </div>

            {error && <div className="fp-error">{error}</div>}
            {success && <div className="fp-success">{success}</div>}

            {step === "email" && (
              <form onSubmit={handleSendOtp}>
                <p className="fp-subtitle">
                  Enter your SevaSaarthi account mail id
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
                <div className="fp-info-text">You'll receive an OTP on this email</div>
              </form>
            )}

            {step === "otp" && (
              <form onSubmit={handleVerifyOtp}>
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

                <button type="submit" className="fp-btn" disabled={loading}>
                  {loading ? "Verifying..." : "Confirm Identity"}
                </button>

                <div className="text-center mt-2 text-sm text-gray-600 font-medium">
                  {timer > 0 ? (
                    <span>Resend OTP in {timer}s</span>
                  ) : (
                    <button 
                      type="button" 
                      onClick={handleResendOtp}
                      disabled={loading}
                      className="text-black hover:text-gray-800 underline bg-transparent border-none cursor-pointer"
                    >
                      Resend OTP
                    </button>
                  )}
                </div>
              </form>
            )}

            {step === "reset" && (
              <form onSubmit={handleResetPassword}>
                <div className="fp-field">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    className="fp-input"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <button 
                    type="button" 
                    className="fp-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>

                <div className="fp-field">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    className="fp-input"
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <button 
                    type="button" 
                    className="fp-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                  {confirmPassword.length > 0 && newPassword !== confirmPassword && (
                    <div className="text-red-500 text-sm mt-1 pl-2 font-medium">Passwords don't match</div>
                  )}
                </div>

                <button type="submit" className="fp-btn" disabled={loading}>
                  {loading ? "Resetting..." : "Confirm Password"}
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
