"use client";

import { useEffect, useState } from "react";
import { admin } from "@/lib/api";
import { Users, Building2, School, FileText, Activity } from "lucide-react";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    admin.getStats()
      .then(res => setStats(res))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex h-64 items-center justify-center">Loading dashboard...</div>;
  }

  if (!stats) return <div className="text-red-500">Failed to load stats</div>;

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Admin Dashboard</h1>
        <p className="text-slate-500 mt-1">Platform overview and statistics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total NGOs" total={stats.ngos.total} approved={stats.ngos.approved} pending={stats.ngos.pending} icon={Building2} color="green" />
        <StatCard title="Total Colleges" total={stats.colleges.total} approved={stats.colleges.approved} pending={stats.colleges.pending} icon={School} color="blue" />
        <StatCard title="Problem Statements" total={stats.problemStatements.total} approved={stats.problemStatements.approved} pending={stats.problemStatements.pending} icon={FileText} color="amber" />
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-bold text-slate-500">Total Users</p>
              <h3 className="text-3xl font-extrabold text-gray-900 mt-2">{stats.users.total}</h3>
            </div>
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl"><Users className="h-6 w-6" /></div>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-50">
            <p className="text-sm text-slate-500"><span className="text-purple-600 font-bold">{stats.todaysRegistrations}</span> registered today</p>
          </div>
        </div>
      </div>
      
      {/* Pending Items Quick View */}
      <div className="mt-10">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Activity className="h-5 w-5 text-slate-400" /> Action Required
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <ActionCard title="Pending NGOs" count={stats.ngos.pending} href="/admin/ngos?status=PENDING" />
           <ActionCard title="Pending Colleges" count={stats.colleges.pending} href="/admin/colleges?status=PENDING" />
           <ActionCard title="Pending Problem Statements" count={stats.problemStatements.pending} href="/admin/problem-statements?status=PENDING" />
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, total, approved, pending, icon: Icon, color }: any) {
  const colors = {
    green: "bg-green-50 text-green-600",
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
  };
  const colorClass = colors[color as keyof typeof colors] || colors.green;

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-bold text-slate-500">{title}</p>
          <h3 className="text-3xl font-extrabold text-gray-900 mt-2">{total}</h3>
        </div>
        <div className={`p-3 rounded-xl ${colorClass}`}><Icon className="h-6 w-6" /></div>
      </div>
      <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between text-sm">
        <span className="text-slate-500"><span className="font-bold text-gray-700">{approved}</span> Approved</span>
        <span className="text-slate-500"><span className="font-bold text-orange-500">{pending}</span> Pending</span>
      </div>
    </div>
  );
}

function ActionCard({ title, count, href }: { title: string, count: number, href: string }) {
  return (
    <a href={href} className="block bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:border-[#15803D] hover:shadow-md transition">
      <div className="flex justify-between items-center">
        <span className="font-bold text-gray-700">{title}</span>
        <span className={`px-3 py-1 rounded-full text-sm font-extrabold ${count > 0 ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-500'}`}>
          {count}
        </span>
      </div>
    </a>
  );
}
