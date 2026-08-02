"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileText, Users, Award, MessageSquare, Clock,
  User, ChevronRight, CheckCircle, Folder, Settings, Eye, EyeOff, X,
} from "lucide-react";
import { getCachedCollegeDashboardSync, colleges as collegeApi, auth as authApi } from "@/lib/api";

interface AppliedProblem {
  id: string;
  title: string;
  ngo: string;
  status: "Applied" | "Under Review" | "Assigned" | "Completed";
}

interface Activity {
  id: string;
  text: string;
  target: string;
  time: string;
  type: "apply" | "message" | "document" | "update";
}

const STATIC_ACTIVITIES: Activity[] = [
  { id: "act-1", text: "You applied for a new problem statement", target: '"Waste Management Awareness in Rural Areas"', time: "2h ago", type: "apply" },
  { id: "act-2", text: "New message from Green Earth Foundation", target: "Regarding your application", time: "5h ago", type: "message" },
  { id: "act-3", text: "Document uploaded", target: "NOC Certificate.pdf", time: "1d ago", type: "document" },
  { id: "act-4", text: "Your project status updated", target: "Digital Literacy for Underprivileged Children", time: "2d ago", type: "update" },
];

export default function CollegeDashboardPage() {
  const router = useRouter();
  const cached = getCachedCollegeDashboardSync();
  const [appliedProblems, setAppliedProblems] = useState<AppliedProblem[]>(cached?.appliedProblems || []);
  const [dashboardData, setDashboardData] = useState<any>(cached || null);
  const activities = STATIC_ACTIVITIES;

  const [dashboardLoading, setDashboardLoading] = useState(!cached);

  // Change password modal state
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [pwCurrent, setPwCurrent] = useState("");
  const [pwNew, setPwNew] = useState("");
  const [pwConfirm, setPwConfirm] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState(false);

  const handleChangePassword = async () => {
    setPwError(null);
    if (!pwCurrent) { setPwError("Please enter your current password."); return; }
    if (pwNew.length < 6) { setPwError("New password must be at least 6 characters."); return; }
    if (pwNew !== pwConfirm) { setPwError("Passwords do not match."); return; }
    setPwLoading(true);
    try {
      await authApi.changePassword(pwCurrent, pwNew);
      setPwSuccess(true);
      setPwCurrent(""); setPwNew(""); setPwConfirm("");
      setTimeout(() => { setShowPasswordModal(false); setPwSuccess(false); }, 1800);
    } catch (err: any) {
      setPwError(err.message || "Failed to change password.");
    } finally {
      setPwLoading(false);
    }
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await collegeApi.getDashboard(true) as any;
        const data = res.data || res;
        
        // Decrypt message activities
        const myUserId = localStorage.getItem("myUserId") || "";
        if (data.activities && myUserId) {
          const { decryptText } = await import("@/lib/crypto");
          const { getRoomKey } = await import("../_shared/utils");
          
          data.activities = await Promise.all(
            data.activities.map(async (act: any) => {
              if (act.type === 'message' && act.target.startsWith('E2EE:') && act.senderId) {
                const key = getRoomKey(myUserId, act.senderId);
                const decrypted = await decryptText(act.target, key);
                return { ...act, target: decrypted.substring(0, 40) + (decrypted.length > 40 ? '...' : '') };
              }
              return act;
            })
          );
        }

        setDashboardData(data);
        setAppliedProblems(data.appliedProblems || []);
        setDashboardLoading(false);
      } catch (err: any) {
        console.error("Failed to load dashboard:", err);
        if (err.message?.includes("401")) {
          router.push("/login");
        }
        setDashboardLoading(false);
      }
    };
    fetchDashboard();
  }, [router]);

  if (dashboardLoading) {
    return (
      <div className="space-y-8 animate-pulse flex-grow flex flex-col justify-between">
        <div className="space-y-8">
          <div className="bg-white border border-slate-100 rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div className="space-y-3 w-full sm:w-2/3">
              <div className="h-8 bg-slate-200 rounded-lg w-1/2"></div>
              <div className="h-4 bg-slate-100 rounded-lg w-3/4"></div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-slate-100 rounded-2xl"></div>)}
          </div>
        </div>
      </div>
    );
  }

  const liveActivities = dashboardData?.activities || [];
  const metrics = dashboardData?.metrics || { appliedCount: 0, inProgressCount: 0, completedCount: 0, unreadMessagesCount: 0 };


  return (
    <div className="space-y-8 animate-in fade-in duration-200 flex-grow flex flex-col justify-between">
      <div className="space-y-8">
        {dashboardData?.college?.approvalStatus === "PENDING" && (
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className="h-10 w-10 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center shrink-0">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-amber-800 font-bold text-sm">Your Registration is Pending Approval</h4>
              <p className="text-amber-700 text-sm mt-0.5">An administrator is reviewing your registration details. Some features may be restricted.</p>
            </div>
          </div>
        )}

        {dashboardData?.college?.pendingUpdate && (
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className="h-10 w-10 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center shrink-0">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-blue-800 font-bold text-sm">Profile Update Under Review</h4>
              <p className="text-blue-700 text-sm mt-0.5">Your recent profile changes are awaiting admin approval.</p>
            </div>
          </div>
        )}

        {/* Welcome Section — minimal, no boxes */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 px-1">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">
              Welcome back, <span className="text-blue-700">College Partner</span>! 👋
            </h2>
            <p className="text-base text-gray-500 mt-1.5 font-semibold">
              Here&apos;s what&apos;s happening with your institute today.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {/* Profile icon + name — no box */}
            <Link
              href="/college-portal/profile"
              className="flex items-center gap-2.5 text-gray-700 hover:text-blue-700 transition cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-100 transition">
                <User className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold">College Partner</span>
            </Link>
            {/* Gear icon — Change Password, no box */}
            <button
              onClick={() => { setShowPasswordModal(true); setPwError(null); setPwSuccess(false); }}
              title="Change Password"
              className="text-gray-400 hover:text-blue-700 transition cursor-pointer"
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5">
            <div className="w-14 h-14 bg-green-60 rounded-xl flex items-center justify-center text-green-700 shrink-0"><FileText className="h-7 w-7" /></div>
            <div>
              <h3 className="text-4xl font-extrabold text-gray-900">{metrics.appliedCount}</h3>
              <p className="text-sm font-bold text-gray-500 mt-0.5">Applied PS</p>
              <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-md mt-2 inline-block">Total</span>
            </div>
          </div>
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5">
            <div className="w-14 h-14 bg-blue-60 rounded-xl flex items-center justify-center shrink-0">
              <img src="/images-website/progress_icon.svg" alt="In Progress" className="h-8 w-8 object-contain" />
            </div>
            <div>
              <h3 className="text-4xl font-extrabold text-gray-900">{metrics.inProgressCount}</h3>
              <p className="text-sm font-bold text-gray-500 mt-0.5">In Progress</p>
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md mt-2 inline-block">Projects</span>
            </div>
          </div>
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5">
            <div className="w-14 h-18 bg-amber-60 rounded-xl flex justify-center shrink-0">
              <img src="/images-website/completed_icon.svg" alt="Completed" className="h-14 w-14 object-contain" />
            </div>
            <div>
              <h3 className="text-4xl font-extrabold text-gray-900">{metrics.completedCount}</h3>
              <p className="text-sm font-bold text-gray-500 mt-0.5">Completed</p>
              <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md mt-2 inline-block">Projects</span>
            </div>
          </div>
          <Link href="/college-portal/chat" className="bg-white border border-slate-100 hover:border-purple-200 hover:shadow-xs transition duration-150 rounded-2xl p-6 shadow-xs flex items-center gap-5 cursor-pointer">
            <div className="w-14 h-14 bg-purple-60 rounded-xl flex items-center justify-center text-purple-600 shrink-0"><MessageSquare className="h-7 w-7" /></div>
            <div>
              <h3 className="text-4xl font-extrabold text-gray-900">{metrics.unreadMessagesCount}</h3>
              <p className="text-sm font-bold text-gray-500 mt-0.5">Unread</p>
              <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md mt-2 inline-block">Messages</span>
            </div>
          </Link>
        </div>

        {/* Main Grid: Applied PS + Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Applied Problem Statements */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-gray-500" />
                <h3 className="text-lg font-bold text-gray-900">My Applied Problem Statements</h3>
              </div>
              <Link href="/college-portal/problem-statements" className="text-xs font-bold text-blue-700 hover:underline bg-[#fcfdfc] border border-slate-100 rounded-lg px-3 py-1.5">
                View All
              </Link>
            </div>
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-white shadow-xs overflow-hidden">
              {appliedProblems.length === 0 ? (
                <div className="p-8 text-center text-gray-400 text-sm font-semibold">No problem statements found.</div>
              ) : appliedProblems.map(ap => (
                <div key={ap.id} className="p-4 flex items-center justify-between hover:bg-slate-50/40 transition">
                  <div className="flex items-center gap-3.5">
                    <div className="h-9 w-9 bg-green-50 rounded-lg flex items-center justify-center text-green-700">
                      <CheckCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm leading-snug">{ap.title}</h4>
                      <p className="text-xs text-gray-400 font-semibold mt-0.5">NGO: {ap.ngo}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${
                      ap.status === "Under Review" ? "bg-blue-50 text-blue-700 border border-blue-100" :
                      ap.status === "Assigned" ? "bg-green-50 text-green-700 border border-green-100" :
                      ap.status === "Completed" ? "bg-purple-50 text-purple-700 border border-purple-100" :
                      "bg-amber-50 text-amber-700 border border-amber-100"
                    }`}>{ap.status}</span>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* Recent Activity List */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs lg:col-span-5">
            <div className="flex items-center gap-2 mb-6">
              <Clock className="h-5 w-5 text-gray-600" />
              <h3 className="text-lg font-bold text-gray-900">Recent Activity</h3>
            </div>
            <div className="relative border-l-2 border-slate-100 ml-4 space-y-8 pb-4">
              {liveActivities.length === 0 ? (
                <div className="pl-6 text-gray-500 text-sm">No recent activity found.</div>
              ) : (
                liveActivities.map((activity: any, index: number) => {
                  let icon, bgColor, textColor;
                  switch (activity.type) {
                    case "apply": icon = <FileText className="h-4 w-4" />; bgColor = "bg-green-50"; textColor = "text-green-600"; break;
                    case "message": icon = <MessageSquare className="h-4 w-4" />; bgColor = "bg-blue-50"; textColor = "text-blue-600"; break;
                    case "document": icon = <Folder className="h-4 w-4" />; bgColor = "bg-amber-50"; textColor = "text-amber-600"; break;
                    case "update": icon = <CheckCircle className="h-4 w-4" />; bgColor = "bg-purple-50"; textColor = "text-purple-600"; break;
                    default: icon = <Clock className="h-4 w-4" />; bgColor = "bg-gray-50"; textColor = "text-gray-600";
                  }

                  return (
                    <div key={activity.id} className="relative pl-8 animate-in slide-in-from-left-4 duration-300" style={{ animationDelay: `${index * 100}ms` }}>
                      <span className={`absolute -left-[17px] top-1 h-8 w-8 rounded-full border-4 border-white ${bgColor} flex items-center justify-center ${textColor}`}>
                        {icon}
                      </span>
                      <div className="flex justify-between items-start gap-4">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-gray-900 truncate">{activity.text}</p>
                          <p className={`text-sm mt-0.5 font-bold truncate ${textColor}`}>{activity.target}</p>
                        </div>
                        <span className="text-xs font-bold text-gray-400 shrink-0 uppercase tracking-wide">
                          {new Date(activity.time).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Banner */}
      <div className="bg-[#f0f4ff] border border-blue-100/50 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden mt-8 shrink-0">
        <div className="max-w-lg z-10 text-center md:text-left">
          <h3 className="text-xl font-bold text-gray-900">Learn, Collaborate. Create Impact.</h3>
          <p className="text-sm text-slate-500 leading-relaxed font-semibold mt-2">
            Partner with NGOs and work on meaningful projects that build a better tomorrow.
          </p>
        </div>
        <div className="w-full md:w-64 h-24 relative select-none z-0 shrink-0">
          <svg className="w-full h-full text-blue-700/20" viewBox="0 0 250 100" fill="currentColor">
            <path d="M 50,85 H 200 V 90 H 50 Z" />
            <path d="M 60,40 H 190 V 45 H 60 Z" />
            <rect x="70" y="45" width="8" height="40" />
            <rect x="95" y="45" width="8" height="40" />
            <rect x="120" y="45" width="8" height="40" />
            <rect x="145" y="45" width="8" height="40" />
            <rect x="170" y="45" width="8" height="40" />
            <polygon points="125,15 55,40 195,40" />
            <circle cx="125" cy="8" r="4" />
          </svg>
        </div>
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowPasswordModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Change Password</h2>
            <p className="text-sm text-gray-500 mb-6">Enter your current password and set a new one.</p>

            {pwSuccess ? (
              <div className="flex flex-col items-center gap-3 py-6">
                <CheckCircle className="h-12 w-12 text-green-500" />
                <p className="text-green-700 font-bold text-base">Password changed successfully!</p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Current Password */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Current Password</label>
                  <div className="relative">
                    <input
                      type={showCurrent ? "text" : "password"}
                      value={pwCurrent}
                      onChange={e => setPwCurrent(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                      placeholder="Enter current password"
                    />
                    <button type="button" onClick={() => setShowCurrent(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer">
                      {showCurrent ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
                {/* New Password */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">New Password</label>
                  <div className="relative">
                    <input
                      type={showNew ? "text" : "password"}
                      value={pwNew}
                      onChange={e => setPwNew(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                      placeholder="At least 6 characters"
                    />
                    <button type="button" onClick={() => setShowNew(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer">
                      {showNew ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Confirm New Password</label>
                  <div className="relative">
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={pwConfirm}
                      onChange={e => setPwConfirm(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleChangePassword()}
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                      placeholder="Repeat new password"
                    />
                    <button type="button" onClick={() => setShowConfirm(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer">
                      {showConfirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                {pwError && (
                  <p className="text-sm text-red-600 font-semibold">{pwError}</p>
                )}

                <button
                  onClick={handleChangePassword}
                  disabled={pwLoading}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition cursor-pointer"
                >
                  {pwLoading ? "Changing..." : "Change Password"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
