"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { auth } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  console.log("Rendering login page...");

  // If already logged in (via stored role), redirect straight to portal
  useEffect(() => {
    const role = localStorage.getItem("userRole");
    if (role === "ADMIN") router.replace("/admin/dashboard");
    else if (role === "NGO") router.replace("/ngo-portal");
    else if (role === "COLLEGE") router.replace("/college-portal");
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { role } = await auth.login(email.trim(), password);

      // Map backend role → friendly label stored locally for fast nav-bar rendering
      let localRole = "COLLEGE";
      if (role === "NGO_REP") localRole = "NGO";
      else if (role === "ADMIN") localRole = "ADMIN";
      
      localStorage.setItem("userRole", localRole);
      localStorage.setItem("isLoggedIn", "true");

      if (localRole === "ADMIN") router.push("/admin/dashboard");
      else if (localRole === "NGO") router.push("/ngo-portal");
      else router.push("/college-portal");
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 md:p-8 bg-[#f4faf4] font-sans">
      {/* Split Screen Container */}
      <div className="w-full max-w-[1000px] min-h-[600px] bg-white rounded-[32px] overflow-hidden shadow-[0_20px_50px_-15px_rgba(0,0,0,0.06)] flex flex-col md:flex-row border border-slate-100">

        {/* ── Left Panel: Branding ────────────────────────────────────── */}
        <div className="hidden md:flex md:w-1/2 bg-[#f4faf4] flex-col justify-between p-10 md:p-12 relative overflow-hidden border-r border-slate-100/50">
          <div>
            {/* Logo */}
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden shrink-0 select-none">
                <img
                  src="/images-website/logo.png"
                  alt="SevaSaarthi Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-xl font-bold text-gray-900 tracking-tight">
                Seva<span className="text-green-700">Saarthi</span>
              </span>
            </div>

            {/* Tagline */}
            <div className="mt-16">
              <h1 className="text-[40px] font-extrabold text-gray-900 leading-tight">
                Welcome Back!
              </h1>
              <p className="text-[15px] text-gray-500 mt-3 leading-relaxed max-w-[320px]">
                Login to continue your journey towards meaningful impact.
              </p>
            </div>
          </div>

          {/* Illustration */}
          <div className="mt-auto h-[280px] w-full relative overflow-hidden origin-bottom translate-y-[20px] scale-[1.08]">
            <img
              src="/images-website/home.png"
              alt="People planting trees"
              className="absolute bottom-0 left-0 w-full h-full object-contain object-bottom pointer-events-none select-none"
            />
          </div>
        </div>

        {/* ── Right Panel: Form ───────────────────────────────────────── */}
        <div className="w-full md:w-1/2 flex flex-col justify-center px-6 py-12 md:px-16 bg-white">
          <div className="w-full max-w-[380px] mx-auto">

            {/* Mobile logo */}
            <div className="flex md:hidden items-center justify-center gap-2 mb-8">
              <img
                src="/images-website/logo.png"
                alt="SevaSaarthi Logo"
                className="h-9 w-9 object-contain"
              />
              <span className="text-xl font-bold text-gray-900 tracking-tight">
                Seva<span className="text-green-700">Saarthi</span>
              </span>
            </div>

            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 text-center leading-tight">
              Login to <span className="text-[#15803D]">SevaSaarthi</span>
            </h2>
            <p className="text-sm text-gray-500 mt-2 text-center">
              Access your account and continue making a difference.
            </p>

            <form onSubmit={handleSubmit} className="w-full mt-8 space-y-4">
              {/* Email */}
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                  <Mail className="h-5 w-5" />
                </span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full text-sm py-3.5 pl-12 pr-4 rounded-xl border border-gray-200 focus:outline-none focus:border-[#15803D] focus:ring-4 focus:ring-green-700/5 transition-all text-slate-800 bg-white placeholder-slate-400"
                />
              </div>

              {/* Password */}
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                  <Lock className="h-5 w-5" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full text-sm py-3.5 pl-12 pr-12 rounded-xl border border-gray-200 focus:outline-none focus:border-[#15803D] focus:ring-4 focus:ring-green-700/5 transition-all text-slate-800 bg-white placeholder-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>

              {/* Forgot password */}
              <div className="flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-[13px] font-bold text-[#15803D] hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* Error */}
              {error && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-[13px] text-red-600 font-medium animate-in fade-in duration-200">
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-[#15803D] hover:bg-[#116932] active:scale-[0.99] text-white font-semibold rounded-xl transition-all shadow-sm hover:shadow-md hover:shadow-green-900/10 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    Logging in…
                  </>
                ) : (
                  "Login"
                )}
              </button>
            </form>

            {/* Register link */}
            <p className="text-[14px] text-gray-600 text-center font-medium mt-6">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="text-[#15803D] font-bold hover:underline"
              >
                Register here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
