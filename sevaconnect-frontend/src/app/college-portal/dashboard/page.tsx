"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileText, Users, Award, MessageSquare, Clock,
  User, ChevronRight, CheckCircle, Folder,
} from "lucide-react";

interface AppliedProblem {
  id: string;
  title: string;
  ngo: string;
  status: "Applied" | "Under Review" | "Assigned";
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
  const [appliedProblems, setAppliedProblems] = useState<AppliedProblem[]>([]);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const activities = STATIC_ACTIVITIES;

  useEffect(() => {
    import("@/lib/api").then(({ problemStatements: psApi }) => {
      psApi.getAll()
        .then((data: any[]) => {
          const mapStatus = (s: string): AppliedProblem["status"] => {
            if (s === "UNDER_REVIEW") return "Under Review";
            if (s === "ASSIGNED") return "Assigned";
            return "Applied";
          };
          setAppliedProblems(data.slice(0, 5).map((ps: any) => ({
            id: ps.id,
            title: ps.title,
            ngo: ps.ngo || "NGO Partner",
            status: mapStatus(ps.status),
          })));
        })
        .catch(() => {});
      
      import("@/lib/api").then(({ colleges }) => {
        colleges.getProfile().then(res => setDashboardData({ college: res.data })).catch(() => {});
      });
    });
  }, []);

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

        {/* Welcome Card */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">
              Welcome back, <span className="text-blue-700">College Partner</span>! 👋
            </h2>
            <p className="text-base text-gray-500 mt-1.5 font-semibold">
              Here&apos;s what&apos;s happening with your institute today.
            </p>
          </div>
          <Link
            href="/college-portal/profile"
            className="flex items-center justify-between gap-5 border border-slate-100 hover:border-slate-200 hover:bg-slate-50 rounded-xl p-3.5 bg-[#fcfdfc] transition cursor-pointer shrink-0 w-full sm:w-auto"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 bg-blue-50 rounded-lg flex items-center justify-center text-blue-700">
                <User className="h-6 w-6" />
              </div>
              <div className="text-left">
                <h4 className="text-sm font-bold text-gray-800 leading-tight">Update Profile</h4>
                <p className="text-xs text-gray-400 font-semibold mt-0.5">Keep your institute information up to date</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-gray-400" />
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5">
            <div className="w-14 h-14 bg-green-60 rounded-xl flex items-center justify-center text-green-700 shrink-0"><FileText className="h-7 w-7" /></div>
            <div>
              <h3 className="text-4xl font-extrabold text-gray-900">{appliedProblems.length}</h3>
              <p className="text-sm font-bold text-gray-500 mt-0.5">Applied PS</p>
              <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-md mt-2 inline-block">Total</span>
            </div>
          </div>
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5">
            <div className="w-14 h-14 bg-blue-60 rounded-xl flex items-center justify-center shrink-0">
              <img src="/images-website/progress_icon.svg" alt="In Progress" className="h-8 w-8 object-contain" />
            </div>
            <div>
              <h3 className="text-4xl font-extrabold text-gray-900">3</h3>
              <p className="text-sm font-bold text-gray-500 mt-0.5">In Progress</p>
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md mt-2 inline-block">Projects</span>
            </div>
          </div>
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5">
            <div className="w-14 h-18 bg-amber-60 rounded-xl flex justify-center shrink-0">
              <img src="/images-website/completed_icon.svg" alt="Completed" className="h-14 w-14 object-contain" />
            </div>
            <div>
              <h3 className="text-4xl font-extrabold text-gray-900">2</h3>
              <p className="text-sm font-bold text-gray-500 mt-0.5">Completed</p>
              <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md mt-2 inline-block">Projects</span>
            </div>
          </div>
          <Link href="/college-portal/chat" className="bg-white border border-slate-100 hover:border-purple-200 hover:shadow-xs transition duration-150 rounded-2xl p-6 shadow-xs flex items-center gap-5 cursor-pointer">
            <div className="w-14 h-14 bg-purple-60 rounded-xl flex items-center justify-center text-purple-600 shrink-0"><MessageSquare className="h-7 w-7" /></div>
            <div>
              <h3 className="text-4xl font-extrabold text-gray-900">5</h3>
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
                      "bg-amber-50 text-amber-700 border border-amber-100"
                    }`}>{ap.status}</span>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-gray-500" />
                <h3 className="text-lg font-bold text-gray-900">Recent Activity</h3>
              </div>
            </div>
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex-grow">
              <div className="relative pl-8 border-l-2 border-slate-100 space-y-6">
                {activities.map(act => (
                  <div key={act.id} className="relative">
                    <span className={`absolute -left-[45px] top-0.5 h-7 w-7 rounded-full border-2 border-white flex items-center justify-center shadow-xs shrink-0 ${
                      act.type === "apply" ? "bg-green-50 text-green-700" :
                      act.type === "message" ? "bg-blue-50 text-blue-600" :
                      act.type === "document" ? "bg-amber-50 text-amber-600" :
                      "bg-purple-50 text-purple-600"
                    }`}>
                      {act.type === "apply" ? <FileText className="h-4 w-4" /> :
                       act.type === "message" ? <MessageSquare className="h-4 w-4" /> :
                       act.type === "document" ? <Folder className="h-4 w-4" /> :
                       <CheckCircle className="h-4 w-4" />}
                    </span>
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <span className="text-[15px] font-bold text-gray-800 leading-snug">{act.text}</span>
                        <p className={`text-sm mt-0.5 leading-snug font-semibold ${
                          act.type === "apply" ? "text-green-700" :
                          act.type === "message" ? "text-blue-600" :
                          act.type === "document" ? "text-amber-600" :
                          "text-purple-600"
                        }`}>{act.target}</p>
                      </div>
                      <span className="text-xs font-bold text-slate-400 tracking-wide uppercase shrink-0">{act.time}</span>
                    </div>
                  </div>
                ))}
              </div>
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
    </div>
  );
}
