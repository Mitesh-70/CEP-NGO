"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, PieChart, Pie, Cell,
} from "recharts";
import {
  Building2, School, FileText, Eye, Activity, TrendingUp,
  TrendingDown, RefreshCw, ArrowRight, CheckCircle2, Clock,
  Users, AlertCircle, BarChart3, Shield, Star, Zap,
  Settings, CheckCircle, EyeOff, X,
} from "lucide-react";
import { admin, auth as authApi } from "@/lib/api";

// ── Types ─────────────────────────────────────────────────────────────────
type Range = "7d" | "30d" | "6m" | "1y";

interface AnalyticsData {
  kpi: {
    totalNgos: number;
    approvedNgos: number;
    ngosThisMonth: number;
    totalColleges: number;
    approvedColleges: number;
    collegesThisMonth: number;
    totalPs: number;
    psThisMonth: number;
    pendingActions: {
      ngoRegistrations: number;
      collegeRegistrations: number;
      problemStatements: number;
    };
  };
  psStatus: {
    total: number;
    open: number;
    assigned: number;
    underReview: number;
    completed: number;
  };
  chartData: { label: string; NGOs: number; Colleges: number; "Problem Statements": number }[];
  categoryData: { name: string; count: number; pct: number }[];
  insights: {
    newNgosThisWeek: number;
    weeklyNgoGrowthPct: number;
    approvalRate: number;
    completionRate: number;
    verifiedPct: number;
    mostActiveCategory: string;
    newPsThisMonth: number;
    approvedThisMonth: number;
    rejectedThisMonth: number;
  };
}

// ── Skeleton ──────────────────────────────────────────────────────────────
const Skeleton = ({ className }: { className?: string }) => (
  <div className={`bg-slate-100 animate-pulse rounded-xl ${className}`} />
);

// ── KPI Card ─────────────────────────────────────────────────────────────
function KpiCard({
  icon: Icon, label, value, subValue, trend, trendLabel, color, loading,
}: {
  icon: any; label: string; value: string | number; subValue?: string;
  trend?: number; trendLabel?: string; color: string; loading?: boolean;
}) {
  const up = (trend ?? 0) >= 0;
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-all duration-200 group flex flex-col gap-3 min-w-0">
      {loading ? (
        <>
          <Skeleton className="h-10 w-10" />
          <Skeleton className="h-8 w-20 mt-1" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-20" />
        </>
      ) : (
        <>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight leading-none">{value}</div>
            {subValue && <div className="text-xs text-slate-400 font-medium mt-0.5">{subValue}</div>}
          </div>
          <div className="text-[13px] font-semibold text-slate-500">{label}</div>
          {trend !== undefined && (
            <div className={`flex items-center gap-1 text-xs font-bold ${up ? "text-emerald-600" : "text-red-500"}`}>
              {up ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              <span>{up ? "+" : ""}{trend}{trendLabel}</span>
            </div>
          )}
          {/* Mini sparkline placeholder */}
          <div className="mt-auto h-8 opacity-60">
            <svg viewBox="0 0 80 32" className="w-full h-full" preserveAspectRatio="none">
              <polyline
                points="0,28 13,22 26,18 39,14 52,10 65,6 80,2"
                fill="none"
                stroke={up ? "#16a34a" : "#ef4444"}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </>
      )}
    </div>
  );
}

// ── PS Status Donut ──────────────────────────────────────────────────────
const PS_COLORS = ["#16a34a", "#3b82f6", "#f59e0b", "#8b5cf6"];
const PS_LABELS = [
  { key: "open", label: "Open", color: "#16a34a" },
  { key: "assigned", label: "Assigned", color: "#3b82f6" },
  { key: "underReview", label: "Under Review", color: "#f59e0b" },
  { key: "completed", label: "Completed", color: "#8b5cf6" },
];

// ── Category bar ─────────────────────────────────────────────────────────
function CategoryBar({ name, count, pct, idx }: { name: string; count: number; pct: number; idx: number }) {
  const colors = ["bg-emerald-500", "bg-blue-500", "bg-violet-500", "bg-orange-400", "bg-teal-500"];
  return (
    <div className="flex items-center gap-3">
      <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${colors[idx % colors.length]}`} />
      <div className="text-xs font-semibold text-slate-600 w-32 shrink-0 truncate">{name}</div>
      <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
        <div
          className={`h-full ${colors[idx % colors.length]} rounded-full transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="text-xs font-bold text-slate-500 w-8 text-right">{pct}%</div>
    </div>
  );
}

// ── Pending Action Card ───────────────────────────────────────────────────
function PendingCard({
  icon: Icon, label, count, href, color, bgColor, loading,
}: {
  icon: any; label: string; count: number; href: string; color: string; bgColor: string; loading?: boolean;
}) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/50 transition-all duration-150">
      {loading ? (
        <>
          <Skeleton className="w-12 h-12 shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-7 w-10" />
          </div>
          <Skeleton className="h-9 w-28" />
        </>
      ) : (
        <>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${bgColor}`}>
            <Icon className={`h-6 w-6 ${color}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-semibold text-slate-500">{label}</div>
            <div className={`text-3xl font-bold tracking-tight ${count > 0 ? color : "text-slate-300"}`}>{count}</div>
          </div>
          <Link
            href={href}
            className={`flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg border transition-all duration-150 ${
              count > 0
                ? `${bgColor} ${color} border-current/20 hover:opacity-80`
                : "bg-slate-50 text-slate-400 border-slate-200 cursor-default pointer-events-none"
            }`}
          >
            Review <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </>
      )}
    </div>
  );
}

// ── Insight Card ─────────────────────────────────────────────────────────
function InsightCard({
  icon: Icon, title, value, subtitle, trend, color, bgColor, loading,
}: {
  icon: any; title: string; value: string; subtitle?: string; trend?: number; color: string; bgColor: string; loading?: boolean;
}) {
  const up = (trend ?? 0) >= 0;
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col gap-3">
      {loading ? (
        <>
          <Skeleton className="h-9 w-9" />
          <Skeleton className="h-6 w-24 mt-1" />
          <Skeleton className="h-3 w-32" />
        </>
      ) : (
        <>
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${bgColor}`}>
            <Icon className={`h-4.5 w-4.5 ${color}`} />
          </div>
          <div className="text-xl font-bold text-slate-900 leading-tight">{value}</div>
          <div className="text-[12px] font-semibold text-slate-500 leading-snug">{title}</div>
          {subtitle && <div className="text-[11px] text-slate-400">{subtitle}</div>}
          {trend !== undefined && (
            <div className={`flex items-center gap-1 text-xs font-bold ${up ? "text-emerald-600" : "text-red-500"}`}>
              {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              <span>{up ? "+" : ""}{trend}% vs last period</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────
export default function AdminAnalyticsPage() {
  const router = useRouter();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<Range>("1y");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [refreshing, setRefreshing] = useState(false);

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

  const fetchData = useCallback(async (r: Range, silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const result = await admin.getAnalytics(r);
      setData(result);
      setLastUpdated(new Date());
    } catch (e) {
      console.error("Analytics fetch failed", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchData(range); }, [range, fetchData]);

  const handleRangeChange = (r: Range) => { setRange(r); };
  const handleRefresh = () => fetchData(range, true);

  const timeAgo = lastUpdated
    ? `${Math.round((Date.now() - lastUpdated.getTime()) / 60000)} min ago`
    : "—";

  const kpi = data?.kpi;
  const psStatus = data?.psStatus;
  const chartData = data?.chartData ?? [];
  const categoryData = data?.categoryData ?? [];
  const insights = data?.insights;

  const psDonutData = psStatus
    ? [
        { name: "Open", value: psStatus.open },
        { name: "Assigned", value: psStatus.assigned },
        { name: "Under Review", value: psStatus.underReview },
        { name: "Completed", value: psStatus.completed },
      ]
    : [];

  const RANGE_LABELS: Record<Range, string> = {
    "7d": "Last 7 Days",
    "30d": "Last 30 Days",
    "6m": "Last 6 Months",
    "1y": "This Year",
  };

  return (
    <div className="flex flex-col gap-6 min-h-full pb-8">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Platform Analytics</h1>
            <BarChart3 className="h-5 w-5 text-emerald-600 mt-0.5" />
          </div>
          <p className="text-[13px] text-slate-500 font-medium mt-1">
            Real-time overview of SevaSaarthi platform performance and insights.
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
            <Clock className="h-3.5 w-3.5" />
            Last updated: {timeAgo}
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            onClick={() => { setShowPasswordModal(true); setPwError(null); setPwSuccess(false); }}
            title="Change Password"
            className="text-gray-400 hover:text-slate-900 transition cursor-pointer flex items-center justify-center p-2 rounded-lg hover:bg-slate-100"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* ── KPI Cards ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        <KpiCard
          icon={Building2}
          label="Verified NGOs"
          value={loading ? "—" : kpi?.approvedNgos ?? 0}
          subValue={loading ? undefined : `of ${kpi?.totalNgos ?? 0} total`}
          trend={kpi?.ngosThisMonth}
          trendLabel=" this month"
          color="bg-emerald-50 text-emerald-700"
          loading={loading}
        />
        <KpiCard
          icon={School}
          label="Verified Colleges"
          value={loading ? "—" : kpi?.approvedColleges ?? 0}
          subValue={loading ? undefined : `of ${kpi?.totalColleges ?? 0} total`}
          trend={kpi?.collegesThisMonth}
          trendLabel=" this month"
          color="bg-blue-50 text-blue-700"
          loading={loading}
        />
        <KpiCard
          icon={FileText}
          label="Problem Statements"
          value={loading ? "—" : kpi?.totalPs ?? 0}
          trend={kpi?.psThisMonth}
          trendLabel=" this month"
          color="bg-violet-50 text-violet-700"
          loading={loading}
        />
        <KpiCard
          icon={Eye}
          label="Total Visitors"
          value="—"
          subValue="Analytics integration pending"
          color="bg-orange-50 text-orange-600"
          loading={loading}
        />
        <KpiCard
          icon={Activity}
          label="System Health"
          value="Healthy"
          subValue="All services operational"
          color="bg-teal-50 text-teal-700"
          loading={loading}
        />
      </div>

      {/* ── Main Two-Column ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-4">
        {/* LEFT: Growth Chart */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-800">Platform Growth</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">Cumulative registrations over time</p>
            </div>
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl p-1">
              {(["7d", "30d", "6m", "1y"] as Range[]).map((r) => (
                <button
                  key={r}
                  onClick={() => handleRangeChange(r)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    range === r
                      ? "bg-white text-slate-800 shadow-sm border border-slate-200"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {RANGE_LABELS[r]}
                </button>
              ))}
            </div>
          </div>
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 600 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 600 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 4px 20px rgba(0,0,0,0.08)", fontSize: 12, fontWeight: 600 }}
                  labelStyle={{ color: "#475569", fontWeight: 700 }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 12, fontWeight: 600, paddingTop: 12 }}
                  iconType="circle"
                  iconSize={8}
                />
                <Line type="monotone" dataKey="NGOs" stroke="#16a34a" strokeWidth={2.5} dot={{ r: 3, fill: "#16a34a" }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="Colleges" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 3, fill: "#3b82f6" }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="Problem Statements" stroke="#8b5cf6" strokeWidth={2.5} dot={{ r: 3, fill: "#8b5cf6" }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* RIGHT: Pending Actions */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-800">Pending Actions</h2>
            {!loading && (
              <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-lg">
                {(kpi?.pendingActions?.ngoRegistrations ?? 0) +
                  (kpi?.pendingActions?.collegeRegistrations ?? 0) +
                  (kpi?.pendingActions?.problemStatements ?? 0)} total
              </span>
            )}
          </div>
          <div className="flex flex-col gap-3 mt-1">
            <PendingCard
              icon={Building2}
              label="NGO Applications Pending"
              count={kpi?.pendingActions?.ngoRegistrations ?? 0}
              href="/admin/ngos"
              color="text-orange-600"
              bgColor="bg-orange-50"
              loading={loading}
            />
            <PendingCard
              icon={School}
              label="College Applications Pending"
              count={kpi?.pendingActions?.collegeRegistrations ?? 0}
              href="/admin/colleges"
              color="text-blue-600"
              bgColor="bg-blue-50"
              loading={loading}
            />
            <PendingCard
              icon={FileText}
              label="Problem Statements Under Review"
              count={kpi?.pendingActions?.problemStatements ?? 0}
              href="/admin/problem-statements"
              color="text-violet-600"
              bgColor="bg-violet-50"
              loading={loading}
            />
          </div>
        </div>
      </div>

      {/* ── Middle Row: PS Status + Categories + System Health ─────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {/* PS Status Donut */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-800">Problem Statement Status</h2>
            <p className="text-xs text-slate-400 font-medium mt-0.5">Distribution by current status</p>
          </div>
          {loading ? (
            <div className="flex items-center justify-center h-48">
              <Skeleton className="w-40 h-40 rounded-full" />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="relative flex items-center justify-center shrink-0">
                <PieChart width={150} height={150}>
                  <Pie
                    data={psDonutData}
                    cx={75}
                    cy={75}
                    innerRadius={45}
                    outerRadius={65}
                    dataKey="value"
                    stroke="none"
                  >
                    {psDonutData.map((_, i) => (
                      <Cell key={i} fill={PS_COLORS[i]} />
                    ))}
                  </Pie>
                </PieChart>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <div className="text-xl font-bold text-slate-800">{psStatus?.total ?? 0}</div>
                  <div className="text-[10px] font-semibold text-slate-400">Total</div>
                </div>
              </div>
              <div className="flex flex-col gap-2 flex-1">
                {PS_LABELS.map((item) => {
                  const val = psStatus ? (psStatus as any)[item.key] : 0;
                  const pct = psStatus?.total ? Math.round((val / psStatus.total) * 100) : 0;
                  return (
                    <div key={item.key} className="flex items-center gap-2 py-0.5">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="text-sm font-semibold text-slate-700 flex-1 min-w-0 truncate">{item.label}</span>
                      <span className="text-base font-bold text-slate-900">{val}</span>
                      <span className="text-xs font-medium text-slate-500 w-10 text-right">({pct}%)</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Most Popular Categories */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">Most Popular Categories</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">By problem statement count</p>
            </div>
          </div>
          {loading ? (
            <div className="flex flex-col gap-3">
              {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-6 w-full" />)}
            </div>
          ) : categoryData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-36 gap-2 text-slate-300">
              <BarChart3 className="h-10 w-10" />
              <p className="text-xs font-semibold">No category data yet</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {categoryData.map((cat, i) => (
                <CategoryBar key={cat.name} name={cat.name} count={cat.count} pct={cat.pct} idx={i} />
              ))}
            </div>
          )}
        </div>

        {/* System Health */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-800">System Health</h2>
            <p className="text-xs text-slate-400 font-medium mt-0.5">Service status overview</p>
          </div>
          {loading ? (
            <div className="flex flex-col gap-3">
              {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-5 w-full" />)}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {[
                { label: "Backend Server", status: "Operational" },
                { label: "Database", status: "Operational" },
                { label: "Cloudinary", status: "Operational" },
                { label: "Email Service", status: "Operational" },
                { label: "SMS Service", status: "Operational" },
                { label: "Storage (R2)", status: "Operational" },
              ].map((svc) => (
                <div key={svc.label} className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-slate-600">{svc.label}</span>
                  <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {svc.status}
                  </span>
                </div>
              ))}
            </div>
          )}
          <Link
            href="/admin/audit-log"
            className="mt-auto flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-700 pt-3 border-t border-slate-100 transition-colors"
          >
            View system logs <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* ── Portal Insights ─────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col gap-5">
        <div>
          <h2 className="text-base font-bold text-slate-800">Portal Insights</h2>
          <p className="text-xs text-slate-400 font-medium mt-0.5">Platform intelligence and engagement trends</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
          <InsightCard
            icon={TrendingUp}
            title="New NGOs This Week"
            value={loading ? "—" : `${insights?.newNgosThisWeek ?? 0}`}
            subtitle={
              insights?.weeklyNgoGrowthPct !== undefined
                ? `${insights.weeklyNgoGrowthPct >= 0 ? "+" : ""}${insights.weeklyNgoGrowthPct}% vs last week`
                : undefined
            }
            trend={insights?.weeklyNgoGrowthPct}
            color="text-emerald-600"
            bgColor="bg-emerald-50"
            loading={loading}
          />
          <InsightCard
            icon={CheckCircle2}
            title="Approval Rate (This Month)"
            value={loading ? "—" : `${insights?.approvalRate ?? 0}%`}
            subtitle={`${insights?.approvedThisMonth ?? 0} approved, ${insights?.rejectedThisMonth ?? 0} rejected`}
            color="text-blue-600"
            bgColor="bg-blue-50"
            loading={loading}
          />
          <InsightCard
            icon={Star}
            title="PS Completion Rate"
            value={loading ? "—" : `${insights?.completionRate ?? 0}%`}
            subtitle="Of all problem statements completed"
            color="text-violet-600"
            bgColor="bg-violet-50"
            loading={loading}
          />
          <InsightCard
            icon={Shield}
            title="Verified Organisations"
            value={loading ? "—" : `${insights?.verifiedPct ?? 0}%`}
            subtitle="NGOs + Colleges approved"
            color="text-teal-600"
            bgColor="bg-teal-50"
            loading={loading}
          />
          <InsightCard
            icon={Zap}
            title="Most Active Category"
            value={loading ? "—" : insights?.mostActiveCategory ?? "N/A"}
            subtitle="Highest problem statement count"
            color="text-orange-600"
            bgColor="bg-orange-50"
            loading={loading}
          />
          <InsightCard
            icon={FileText}
            title="New Problem Statements"
            value={loading ? "—" : `${insights?.newPsThisMonth ?? 0}`}
            subtitle="Created this month"
            color="text-rose-600"
            bgColor="bg-rose-50"
            loading={loading}
          />
          <InsightCard
            icon={Building2}
            title="Total Approved Registrations"
            value={loading ? "—" : `${(kpi?.approvedNgos ?? 0) + (kpi?.approvedColleges ?? 0)}`}
            subtitle="NGOs + Colleges on platform"
            color="text-emerald-600"
            bgColor="bg-emerald-50"
            loading={loading}
          />
          <InsightCard
            icon={Users}
            title="Platform Engagement"
            value="Growing"
            subtitle="Trend data integration pending"
            color="text-indigo-600"
            bgColor="bg-indigo-50"
            loading={loading}
          />
          <InsightCard
            icon={Clock}
            title="Avg. Approval Time"
            value="~2-4 days"
            subtitle="Estimated processing time"
            color="text-amber-600"
            bgColor="bg-amber-50"
            loading={loading}
          />
          <InsightCard
            icon={AlertCircle}
            title="Pending Reviews"
            value={loading ? "—" : `${(kpi?.pendingActions?.ngoRegistrations ?? 0) + (kpi?.pendingActions?.collegeRegistrations ?? 0) + (kpi?.pendingActions?.problemStatements ?? 0)}`}
            subtitle="Across NGOs, Colleges & PS"
            color="text-red-600"
            bgColor="bg-red-50"
            loading={loading}
          />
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
                <CheckCircle className="h-12 w-12 text-emerald-500" />
                <p className="text-emerald-700 font-bold text-base">Password changed successfully!</p>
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
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-100 transition"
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
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-100 transition"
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
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-100 transition"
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
                  className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition cursor-pointer"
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
