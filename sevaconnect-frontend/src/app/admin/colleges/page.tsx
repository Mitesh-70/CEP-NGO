"use client";

import { useState, useEffect } from "react";
import { admin } from "@/lib/api";
import { School, Search, Filter, CheckCircle, XCircle } from "lucide-react";

export default function AdminCollegesPage() {
  const [colleges, setColleges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  const fetchColleges = () => {
    setLoading(true);
    admin.getColleges({ status: statusFilter, search })
      .then(res => setColleges(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchColleges();
  }, [statusFilter]);

  const handleApprove = async (id: string) => {
    if (!confirm('Approve this College?')) return;
    try {
      await admin.approveCollege(id);
      fetchColleges();
    } catch (err) {
      console.error(err);
      alert('Failed to approve');
    }
  };

  const handleReject = async (id: string) => {
    const reason = prompt('Reason for rejection:');
    if (!reason) return;
    try {
      await admin.rejectCollege(id, reason);
      fetchColleges();
    } catch (err) {
      console.error(err);
      alert('Failed to reject');
    }
  };

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
            <School className="h-6 w-6 text-blue-600" /> College Management
          </h1>
          <p className="text-slate-500 mt-1 text-sm">Review, approve, and manage registered Colleges.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-50/50">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search Colleges by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchColleges()}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10"
            />
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:border-blue-600"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">College Name</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">University</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Joined</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">Loading Colleges...</td></tr>
              ) : colleges.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500 font-medium">No Colleges found.</td></tr>
              ) : (
                colleges.map((college) => (
                  <tr key={college.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{college.name}</div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-600">{college.affiliatedUniversity}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                        college.approvalStatus === 'APPROVED' ? 'bg-green-100 text-green-700' :
                        college.approvalStatus === 'REJECTED' ? 'bg-red-100 text-red-700' :
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {college.approvalStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">{new Date(college.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      {college.approvalStatus === 'PENDING' && (
                        <div className="flex justify-end gap-2">
                          <button onClick={() => handleApprove(college.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition" title="Approve">
                            <CheckCircle className="h-5 w-5" />
                          </button>
                          <button onClick={() => handleReject(college.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition" title="Reject">
                            <XCircle className="h-5 w-5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
