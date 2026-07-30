"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePortal } from "../_shared/PortalContext";
import { formatRelativeTime } from "../_shared/utils";
import { User, Users, ImageIcon, Folder, MessageSquare, Clock, FileText } from "lucide-react";
import { getCachedNgoDashboardSync } from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const { authorized } = usePortal();
  const cached = getCachedNgoDashboardSync();
  const [dashboardData, setDashboardData] = useState<any>(cached || null);
  const [dashboardLoading, setDashboardLoading] = useState(!cached);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  const loadDashboard = () => {
    import("@/lib/api").then(({ ngo }) => {
      ngo.getDashboard()
        .then((res) => {
          setDashboardData(res.data);
          setDashboardLoading(false);
          setDashboardError(null);
        })
        .catch((err) => {
          setDashboardLoading(false);
          if (err.message?.includes("401") || err.message?.includes("Unauthorized") || err.message?.includes("expired")) {
            localStorage.removeItem("isLoggedIn");
            localStorage.removeItem("userRole");
            router.push("/login");
          } else if (err.message?.includes("403") || err.message?.includes("Forbidden")) {
            setDashboardError("Access Denied");
          } else {
            setDashboardError(err.message || "Unable to load dashboard.");
          }
        });
    });
  };

  useEffect(() => {
    if (authorized) loadDashboard();
  }, [authorized]);

  useEffect(() => {
    if (!authorized) return;
    const interval = setInterval(loadDashboard, 10000);
    return () => clearInterval(interval);
  }, [authorized]);

  if (dashboardLoading) {
    return (
      <div className="space-y-8 animate-pulse flex-grow flex flex-col justify-between">
        <div className="space-y-8">
          <div className="bg-white border border-slate-100 rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div className="space-y-3 w-full sm:w-2/3">
              <div className="h-8 bg-slate-200 rounded-lg w-1/2"></div>
              <div className="h-4 bg-slate-100 rounded-lg w-3/4"></div>
            </div>
            <div className="h-14 bg-slate-100 rounded-xl w-44 shrink-0"></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white border border-slate-100 rounded-2xl p-6 flex items-center gap-5">
                <div className="w-14 h-14 bg-slate-100 rounded-xl shrink-0"></div>
                <div className="space-y-2 w-full">
                  <div className="h-7 bg-slate-200 rounded-lg w-1/3"></div>
                  <div className="h-4 bg-slate-100 rounded-lg w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-white border border-slate-100 rounded-2xl p-6 space-y-6">
            <div className="flex justify-between items-center">
              <div className="h-6 bg-slate-200 rounded-lg w-1/4"></div>
              <div className="h-8 bg-slate-100 rounded-lg w-20"></div>
            </div>
            <div className="space-y-6 pl-8 border-l-2 border-slate-100">
              {[1, 2, 3].map((i) => (
                <div key={i} className="relative space-y-2">
                  <div className="absolute -left-[45px] top-0.5 h-7 w-7 rounded-full bg-slate-200 border-2 border-white"></div>
                  <div className="h-5 bg-slate-200 rounded-lg w-2/3"></div>
                  <div className="h-4 bg-slate-100 rounded-lg w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (dashboardError) {
    return (
      <div className="bg-white border border-slate-100 rounded-2xl p-8 text-center space-y-4 max-w-md mx-auto my-12 shadow-xs">
        <div className="text-red-500 font-bold text-lg">
          {dashboardError === "Access Denied" ? "Access Denied" : "Unable to load dashboard"}
        </div>
        <p className="text-sm text-gray-500 font-semibold leading-relaxed">
          {dashboardError === "Access Denied" ? "You do not have permission to view this dashboard." : "Please check your network connection and try again."}
        </p>
        {dashboardError !== "Access Denied" && (
          <button onClick={loadDashboard} className="px-5 py-2.5 bg-green-700 hover:bg-green-800 text-white text-sm font-bold rounded-xl transition cursor-pointer">
            Retry Connection
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-200 flex-grow flex flex-col justify-between">
      <div className="space-y-8">
        {dashboardData?.ngo?.approvalStatus === "PENDING" && (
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

        {dashboardData?.ngo?.pendingUpdate && (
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

        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">
              Welcome back, <span className="text-green-700">{dashboardData?.ngo?.name || "NGO Partner"}</span>! 👋
            </h2>
            <p className="text-base text-gray-500 mt-1.5 font-semibold">Here&apos;s what&apos;s happening with your organization today.</p>
          </div>
          <a href="/ngo-portal/profile" className="flex items-center justify-between gap-5 border border-slate-100 hover:border-slate-200 hover:bg-slate-50 rounded-xl p-3.5 bg-[#fcfdfc] transition cursor-pointer shrink-0 w-full sm:w-auto">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 bg-green-50 rounded-lg flex items-center justify-center text-green-700">
                <User className="h-6 w-6" />
              </div>
              <div className="text-left">
                <h4 className="text-sm font-bold text-gray-800 leading-tight">
                  {dashboardData?.ngo?.profileCompletion === 100 ? "Profile Complete" : `${dashboardData?.ngo?.profileCompletion ?? 0}% Complete`}
                </h4>
                <p className="text-xs text-gray-400 font-semibold mt-0.5">
                  {dashboardData?.ngo?.profileCompletion === 100 ? "Your profile is up to date" : "Keep your organization information up to date"}
                </p>
              </div>
            </div>
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <a href="/ngo-portal/problem-statement" className="bg-white border border-slate-100 hover:border-green-200 hover:shadow-xs transition duration-150 rounded-2xl p-6 shadow-xs flex items-center gap-5 cursor-pointer">
            <div className="w-14 h-14 bg-green-60 rounded-xl flex items-center justify-center text-green-700 shrink-0"><Users className="h-7 w-7" /></div>
            <div>
              <h3 className="text-4xl font-extrabold text-gray-900">{dashboardData?.stats?.problemStatements ?? 0}</h3>
              <p className="text-sm font-bold text-gray-500 mt-0.5">Problem Statements</p>
              <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-md mt-2 inline-block">Active</span>
            </div>
          </a>
          <a href="/ngo-portal/gallery" className="bg-white border border-slate-100 hover:border-blue-200 hover:shadow-xs transition duration-150 rounded-2xl p-6 shadow-xs flex items-center gap-5 cursor-pointer">
            <div className="w-14 h-14 bg-blue-60 rounded-xl flex items-center justify-center text-blue-600 shrink-0"><ImageIcon className="h-7 w-7" /></div>
            <div>
              <h3 className="text-4xl font-extrabold text-gray-900">{dashboardData?.stats?.galleryPosts ?? 0}</h3>
              <p className="text-sm font-bold text-gray-500 mt-0.5">Gallery Posts</p>
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md mt-2 inline-block">Published</span>
            </div>
          </a>
          <a href="/ngo-portal/documents" className="bg-white border border-slate-100 hover:border-amber-200 hover:shadow-xs transition duration-150 rounded-2xl p-6 shadow-xs flex items-center gap-5 cursor-pointer">
            <div className="w-14 h-14 bg-amber-60 rounded-xl flex items-center justify-center text-amber-600 shrink-0"><Folder className="h-7 w-7" /></div>
            <div>
              <h3 className="text-4xl font-extrabold text-gray-900">{dashboardData?.stats?.documents ?? 0}</h3>
              <p className="text-sm font-bold text-gray-500 mt-0.5">Documents</p>
              <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md mt-2 inline-block">Uploaded</span>
            </div>
          </a>
          <a href="/ngo-portal/chat" className="bg-white border border-slate-100 hover:border-purple-200 hover:shadow-xs transition duration-150 rounded-2xl p-6 shadow-xs flex items-center gap-5 cursor-pointer">
            <div className="w-14 h-14 bg-purple-60 rounded-xl flex items-center justify-center text-purple-600 shrink-0"><MessageSquare className="h-7 w-7" /></div>
            <div>
              <h3 className="text-4xl font-extrabold text-gray-900">{dashboardData?.stats?.unreadMessages ?? 0}</h3>
              <p className="text-sm font-bold text-gray-500 mt-0.5">Messages</p>
              <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md mt-2 inline-block">Unread</span>
            </div>
          </a>
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Clock className="h-5.5 w-5.5 text-gray-500" />
              <h3 className="text-lg font-bold text-gray-900">Recent Activity</h3>
            </div>
          </div>
          {(dashboardData?.recentActivity || []).length === 0 ? (
            <div className="py-8 text-center text-gray-400 font-bold text-sm border border-dashed border-slate-100 rounded-xl select-none">
              No recent activity yet.
            </div>
          ) : (
            <div className="relative pl-8 border-l-2 border-slate-100 space-y-6">
              {dashboardData.recentActivity.map((act: any) => (
                <div key={act.id} className="relative group">
                  <span className={`absolute -left-[45px] top-0.5 h-7 w-7 rounded-full border-2 border-white flex items-center justify-center shadow-xs shrink-0 ${
                    act.type === "problem" ? "bg-green-50 text-green-700" :
                    act.type === "gallery" ? "bg-blue-50 text-blue-600" :
                    act.type === "document" ? "bg-amber-50 text-amber-600" :
                    "bg-purple-50 text-purple-600"
                  }`}>
                    {act.type === "problem" ? <FileText className="h-4 w-4" /> :
                     act.type === "gallery" ? <ImageIcon className="h-4 w-4" /> :
                     act.type === "document" ? <Folder className="h-4 w-4" /> :
                     <MessageSquare className="h-4 w-4" />}
                  </span>
                  <div className="flex justify-between items-start gap-4">
                    <div className="min-w-0 flex-1">
                      <span className="text-[15px] font-bold text-gray-800 leading-snug block truncate">{act.title}</span>
                      <p className={`text-sm mt-0.5 leading-snug font-semibold truncate ${
                        act.type === "problem" ? "text-green-700" :
                        act.type === "gallery" ? "text-blue-600" :
                        act.type === "document" ? "text-amber-600" :
                        "text-purple-600"
                      }`}>{act.description}</p>
                    </div>
                    <span className="text-xs font-bold text-slate-400 tracking-wide uppercase shrink-0">{formatRelativeTime(act.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-[#f0f9f0] border border-green-100/50 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden mt-8 shrink-0">
        <div className="max-w-lg z-10 text-center md:text-left">
          <h3 className="text-xl font-bold text-gray-900">Together, We Create Impact</h3>
          <p className="text-sm text-slate-500 leading-relaxed font-semibold mt-2">
            Collaborate with educational institutions and build solutions that bring real change to the community.
          </p>
        </div>
        <div className="w-full md:w-64 h-24 relative select-none z-0 shrink-0">
          <svg className="w-full h-full text-green-700/20" viewBox="0 0 250 100" fill="currentColor">
            <circle cx="60" cy="50" r="14" />
            <line x1="60" y1="64" x2="60" y2="90" stroke="currentColor" strokeWidth="6" />
            <line x1="60" y1="70" x2="45" y2="85" stroke="currentColor" strokeWidth="4" />
            <line x1="60" y1="70" x2="75" y2="85" stroke="currentColor" strokeWidth="4" />
            <circle cx="190" cy="50" r="14" />
            <line x1="190" y1="64" x2="190" y2="90" stroke="currentColor" strokeWidth="6" />
            <line x1="190" y1="70" x2="175" y2="85" stroke="currentColor" strokeWidth="4" />
            <line x1="190" y1="70" x2="205" y2="85" stroke="currentColor" strokeWidth="4" />
            <path d="M 85,60 H 110 V 85 H 85 Z" className="text-green-700/35" />
            <circle cx="110" cy="72.5" r="5" className="text-[#f0f9f0]" />
            <circle cx="97.5" cy="60" r="5" className="text-green-700/35" />
            <path d="M 125,60 H 150 V 85 H 125 Z" className="text-green-700/35" />
            <circle cx="125" cy="72.5" r="5" className="text-green-700/35" />
            <circle cx="137.5" cy="60" r="5" className="text-[#f0f9f0]" />
          </svg>
        </div>
      </div>
    </div>
  );
}