"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Building2,
  Leaf,
  ChevronRight,
} from "lucide-react";
import { auth } from "@/lib/api";

type Role = "NGO_REP" | "COLLEGE_REP";

export default function RegisterPage() {
  const router = useRouter();

  const [role, setRole] = useState<Role>("NGO_REP");
  const [step, setStep] = useState<1 | 2>(1);

  // Step 1 — account fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Step 2 — profile fields (NGO)
  const [ngoName, setNgoName] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [domainCategory, setDomainCategory] = useState("Environment");

  // Step 2 — profile fields (College)
  const [collegeName, setCollegeName] = useState("");
  const [affiliatedUniversity, setAffiliatedUniversity] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const ngoDomains = [
    "Environment",
    "Education",
    "Health",
    "Women Empowerment",
    "Rural Development",
    "Child Welfare",
    "Livelihood",
    "Others",
  ];

  // ── Step 1 validation & advance ────────────────────────────────────────
  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setStep(2);
  };

  // ── Final submit ────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await auth.register({
        email: email.trim(),
        password,
        role,
        ...(role === "NGO_REP"
          ? { ngoName, registrationNumber, domainCategory }
          : { collegeName, affiliatedUniversity }),
      });
      setSuccess(true);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ── Success screen ──────────────────────────────────────────────────────
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4faf4] p-6 font-sans">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 max-w-md w-full p-10 text-center">
          <div className="h-16 w-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-5">
            <Leaf className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900">You&apos;re registered!</h2>
          <p className="text-sm text-gray-500 mt-2 mb-6 leading-relaxed">
            Your {role === "NGO_REP" ? "NGO" : "College"} account has been created
            successfully. You can now log in.
          </p>
          <button
            onClick={() => router.push("/login")}
            className="w-full py-3.5 bg-[#15803D] hover:bg-[#116932] text-white font-semibold rounded-xl transition-all cursor-pointer"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 md:p-8 bg-[#f4faf4] font-sans">
      <div className="w-full max-w-[1000px] min-h-[600px] bg-white rounded-[32px] overflow-hidden shadow-[0_20px_50px_-15px_rgba(0,0,0,0.06)] flex flex-col md:flex-row border border-slate-100">

        {/* ── Left Panel ──────────────────────────────────────────────── */}
        <div className="hidden md:flex md:w-1/2 bg-[#f4faf4] flex-col justify-between p-10 md:p-12 relative overflow-hidden border-r border-slate-100/50">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <div className="h-10 w-10 overflow-hidden shrink-0">
                <img
                  src="/images-website/logo.png"
                  alt="SevaSaarthi"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-xl font-bold text-gray-900 tracking-tight">
                Seva<span className="text-green-700">Saarthi</span>
              </span>
            </Link>

            <div className="mt-14">
              <h1 className="text-[36px] font-extrabold text-gray-900 leading-tight">
                Join as an NGO or College
              </h1>
              <p className="text-[15px] text-gray-500 mt-3 leading-relaxed max-w-[320px]">
                Create your account and start collaborating on community
                problem statements.
              </p>
            </div>

            {/* Role picker (left panel visual) */}
            <div className="mt-10 space-y-3">
              {(["NGO_REP", "COLLEGE_REP"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => { setRole(r); setStep(1); setError(null); }}
                  className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    role === r
                      ? "border-green-600 bg-green-50"
                      : "border-slate-200 bg-white hover:border-green-300"
                  }`}
                >
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                    role === r ? "bg-green-600 text-white" : "bg-slate-100 text-slate-500"
                  }`}>
                    {r === "NGO_REP" ? (
                      <Leaf className="h-5 w-5" />
                    ) : (
                      <Building2 className="h-5 w-5" />
                    )}
                  </div>
                  <div className="text-left">
                    <p className={`text-sm font-bold ${role === r ? "text-green-800" : "text-gray-700"}`}>
                      {r === "NGO_REP" ? "NGO Representative" : "College Representative"}
                    </p>
                    <p className="text-xs text-gray-400 font-medium mt-0.5">
                      {r === "NGO_REP"
                        ? "Post problem statements, manage applications"
                        : "Browse & apply for NGO problem statements"}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-auto h-[200px] w-full relative overflow-hidden origin-bottom translate-y-[20px] scale-[1.08]">
            <img
              src="/images-website/home.png"
              alt="Illustration"
              className="absolute bottom-0 left-0 w-full h-full object-contain object-bottom pointer-events-none select-none"
            />
          </div>
        </div>

        {/* ── Right Panel: Form ────────────────────────────────────────── */}
        <div className="w-full md:w-1/2 flex flex-col justify-center px-6 py-12 md:px-14 bg-white">
          <div className="w-full max-w-[400px] mx-auto">

            {/* Step indicator */}
            <div className="flex items-center gap-2 mb-7">
              <div className={`h-2 flex-1 rounded-full transition-all ${step >= 1 ? "bg-green-600" : "bg-slate-200"}`} />
              <div className={`h-2 flex-1 rounded-full transition-all ${step >= 2 ? "bg-green-600" : "bg-slate-200"}`} />
            </div>

            <h2 className="text-2xl font-extrabold text-gray-900 leading-tight">
              {step === 1 ? "Create your account" : `Your ${role === "NGO_REP" ? "NGO" : "College"} details`}
            </h2>
            <p className="text-sm text-gray-500 mt-1.5 mb-7">
              {step === 1
                ? "Step 1 of 2 — Account credentials"
                : "Step 2 of 2 — Organisation information"}
            </p>

            {/* ── STEP 1 FORM ─────────────────────────────────────────── */}
            {step === 1 && (
              <form onSubmit={handleStep1} className="space-y-4">
                {/* Mobile role picker */}
                <div className="flex md:hidden gap-2 mb-2">
                  {(["NGO_REP", "COLLEGE_REP"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border-2 transition cursor-pointer ${
                        role === r
                          ? "border-green-600 bg-green-50 text-green-700"
                          : "border-slate-200 text-gray-500"
                      }`}
                    >
                      {r === "NGO_REP" ? "NGO Rep" : "College Rep"}
                    </button>
                  ))}
                </div>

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
                    placeholder="Email address"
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
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (min 6 characters)"
                    className="w-full text-sm py-3.5 pl-12 pr-12 rounded-xl border border-gray-200 focus:outline-none focus:border-[#15803D] focus:ring-4 focus:ring-green-700/5 transition-all text-slate-800 bg-white placeholder-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>

                {/* Confirm Password */}
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                    <Lock className="h-5 w-5" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="w-full text-sm py-3.5 pl-12 pr-4 rounded-xl border border-gray-200 focus:outline-none focus:border-[#15803D] focus:ring-4 focus:ring-green-700/5 transition-all text-slate-800 bg-white placeholder-slate-400"
                  />
                </div>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-[13px] text-red-600 font-medium animate-in fade-in duration-200">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#15803D] hover:bg-[#116932] text-white font-semibold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  Continue <ChevronRight className="h-4 w-4" />
                </button>
              </form>
            )}

            {/* ── STEP 2 FORM ─────────────────────────────────────────── */}
            {step === 2 && (
              <form onSubmit={handleSubmit} className="space-y-4">
                {role === "NGO_REP" ? (
                  <>
                    <input
                      type="text"
                      required
                      value={ngoName}
                      onChange={(e) => setNgoName(e.target.value)}
                      placeholder="NGO Name *"
                      className="w-full text-sm py-3.5 px-4 rounded-xl border border-gray-200 focus:outline-none focus:border-[#15803D] focus:ring-4 focus:ring-green-700/5 transition-all text-slate-800 bg-white placeholder-slate-400"
                    />
                    <input
                      type="text"
                      value={registrationNumber}
                      onChange={(e) => setRegistrationNumber(e.target.value)}
                      placeholder="Registration Number (optional)"
                      className="w-full text-sm py-3.5 px-4 rounded-xl border border-gray-200 focus:outline-none focus:border-[#15803D] focus:ring-4 focus:ring-green-700/5 transition-all text-slate-800 bg-white placeholder-slate-400"
                    />
                    <select
                      value={domainCategory}
                      onChange={(e) => setDomainCategory(e.target.value)}
                      className="w-full text-sm py-3.5 px-4 rounded-xl border border-gray-200 focus:outline-none focus:border-[#15803D] transition-all text-slate-700 bg-white"
                    >
                      {ngoDomains.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </>
                ) : (
                  <>
                    <input
                      type="text"
                      required
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      placeholder="College / University Name *"
                      className="w-full text-sm py-3.5 px-4 rounded-xl border border-gray-200 focus:outline-none focus:border-[#15803D] focus:ring-4 focus:ring-green-700/5 transition-all text-slate-800 bg-white placeholder-slate-400"
                    />
                    <input
                      type="text"
                      value={affiliatedUniversity}
                      onChange={(e) => setAffiliatedUniversity(e.target.value)}
                      placeholder="Affiliated University (optional)"
                      className="w-full text-sm py-3.5 px-4 rounded-xl border border-gray-200 focus:outline-none focus:border-[#15803D] focus:ring-4 focus:ring-green-700/5 transition-all text-slate-800 bg-white placeholder-slate-400"
                    />
                  </>
                )}

                {error && (
                  <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-[13px] text-red-600 font-medium animate-in fade-in duration-200">
                    {error}
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => { setStep(1); setError(null); }}
                    className="flex-1 py-3.5 border border-slate-200 text-gray-700 font-semibold rounded-xl hover:bg-slate-50 transition cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3.5 bg-[#15803D] hover:bg-[#116932] text-white font-semibold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                  >
                    {loading ? (
                      <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    ) : (
                      "Create Account"
                    )}
                  </button>
                </div>
              </form>
            )}

            <p className="text-[14px] text-gray-600 text-center font-medium mt-6">
              Already have an account?{" "}
              <Link href="/login" className="text-[#15803D] font-bold hover:underline">
                Login here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
