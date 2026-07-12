"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Leaf, Mail, Lock, Eye, EyeOff } from "lucide-react";

// Cookie helper functions
const setCookie = (name: string, value: string, days?: number) => {
  let expires = "";
  if (days) {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    expires = "; expires=" + date.toUTCString();
  }
  document.cookie = `${name}=${value || ""}${expires}; path=/; SameSite=Strict`;
};

const getCookie = (name: string) => {
  const nameEQ = name + "=";
  const ca = document.cookie.split(";");
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === " ") c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
  }
  return null;
};

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Auto-login if cookies exist
  useEffect(() => {
    const savedLoggedIn = getCookie("isLoggedIn") === "true";
    const savedRole = getCookie("userRole");

    if (savedLoggedIn && savedRole) {
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("userRole", savedRole);
      if (savedRole === "NGO") {
        router.push("/ngo-portal");
      } else if (savedRole === "COLLEGE") {
        router.push("/college-portal");
      }
    }
  }, [router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const trimmedUsername = username.trim().toLowerCase();

    const handleSuccessfulLogin = (role: "NGO" | "COLLEGE", redirectPath: string) => {
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("userRole", role);

      if (rememberMe) {
        setCookie("isLoggedIn", "true", 30);
        setCookie("userRole", role, 30);
        setCookie("rememberMe", "true", 30);
      } else {
        setCookie("isLoggedIn", "true");
        setCookie("userRole", role);
        setCookie("rememberMe", "false");
      }

      setLoading(false);
      router.push(redirectPath);
    };

    // Verify mock credentials
    if (
      (trimmedUsername === "ngo" || trimmedUsername === "ngo@sevasaarthi.org") &&
      password === "ngo123"
    ) {
      setTimeout(() => {
        handleSuccessfulLogin("NGO", "/ngo-portal");
      }, 800);
    } else if (
      (trimmedUsername === "college" || trimmedUsername === "college@sevasaarthi.org") &&
      password === "college123"
    ) {
      setTimeout(() => {
        handleSuccessfulLogin("COLLEGE", "/college-portal");
      }, 800);
    } else {
      setTimeout(() => {
        setError("Invalid credentials. Use 'ngo' / 'ngo123' or 'college' / 'college123'.");
        setLoading(false);
      }, 500);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 md:p-8 bg-[#f4faf4] font-sans">
      {/* Split Screen Login Container */}
      <div className="w-full max-w-[1000px] min-h-[600px] bg-white rounded-[32px] overflow-hidden shadow-[0_20px_50px_-15px_rgba(0,0,0,0.06)] flex flex-col md:flex-row border border-slate-100">
        
        {/* Left Panel: Branding & Illustration (Visible on medium screens and above) */}
        <div className="hidden md:flex md:w-1/2 bg-[#f4faf4] flex-col justify-between p-10 md:p-12 relative overflow-hidden border-r border-slate-100/50">
          <div>
            {/* Logo */}
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden shrink-0 select-none">
                <img src="/images-website/logo.png" alt="SevaSaarthi Logo" className="w-full h-full object-contain" />
              </div>
              <span className="text-xl font-bold text-gray-900 tracking-tight">
                Seva<span className="text-green-700">Saarthi</span>
              </span>
            </div>

            {/* Typography */}
            <div className="mt-16">
              <h1 className="text-[40px] font-extrabold text-gray-900 leading-tight">
                Welcome Back!
              </h1>
              <p className="text-[15px] text-gray-500 mt-3 leading-relaxed max-w-[320px]">
                Login to continue your journey towards meaningful impact.
              </p>
            </div>
          </div>

          {/* Tree Planting Illustration Background */}
          <div className="mt-auto h-[280px] w-full relative overflow-hidden origin-bottom translate-y-[20px] scale-[1.08]">
            <img
              src="/images-website/home.png"
              alt="People planting trees"
              className="absolute bottom-0 left-0 w-full h-full object-contain object-bottom pointer-events-none select-none"
            />
          </div>
        </div>

        {/* Right Panel: Login Form */}
        <div className="w-full md:w-1/2 flex flex-col justify-center px-6 py-12 md:px-16 bg-white">
          <div className="w-full max-w-[380px] mx-auto">
            
            {/* Header for Mobile display (logo only appears here if on mobile screen) */}
            <div className="flex md:hidden items-center justify-center gap-2 mb-8">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-700">
                <Leaf className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 tracking-tight">
                Seva<span className="text-green-700">Saarthi</span>
              </span>
            </div>

            {/* Portal Title & Subtitle */}
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 text-center leading-tight">
              Login to <span className="text-[#15803D]">SevaSaarthi</span>
            </h2>
            <p className="text-sm text-gray-500 mt-2 text-center">
              Access your account and continue making a difference.
            </p>

            {/* Credentials Form */}
            <form onSubmit={handleSubmit} className="w-full mt-8">
              {/* Email Input */}
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                  <Mail className="h-5 w-5" />
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full text-sm py-3.5 pl-12 pr-4 rounded-xl border border-gray-200 focus:outline-none focus:border-[#15803D] focus:ring-4 focus:ring-green-700/5 transition-all text-slate-800 bg-white placeholder-slate-400"
                />
              </div>

              {/* Password Input */}
              <div className="relative mt-4">
                <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                  <Lock className="h-5 w-5" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full text-sm py-3.5 pl-12 pr-12 rounded-xl border border-gray-200 focus:outline-none focus:border-[#15803D] focus:ring-4 focus:ring-green-700/5 transition-all text-slate-800 bg-white placeholder-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>

              {/* Remember me & Forgot Password link */}
              <div className="flex items-center justify-between mt-4">
                <label className="flex items-center gap-2 text-[13px] text-gray-600 font-medium cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4.5 w-4.5 rounded border-gray-300 accent-[#15803D] cursor-pointer"
                  />
                  Remember me
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[13px] font-bold text-[#15803D] hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* Validation error display */}
              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl text-[13px] text-red-600 leading-normal font-medium animate-in fade-in duration-200">
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-[#15803D] hover:bg-[#116932] active:scale-[0.99] text-white font-semibold rounded-xl transition-all shadow-sm hover:shadow-md hover:shadow-green-900/10 flex items-center justify-center gap-2 mt-6 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
              >
                {loading ? "Logging in..." : "Login"}
              </button>
            </form>

            {/* Footer Registration Link */}
            <div className="text-[14px] text-gray-600 text-center font-medium mt-6">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="text-[#15803D] font-bold hover:underline"
              >
                Register here
              </Link>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
