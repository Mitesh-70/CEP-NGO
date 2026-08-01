"use client";

import { useState, useEffect } from "react";
import { admin } from "@/lib/api";
import { CheckCircle2 as CheckCircle, XCircle, FileText, Search, Filter, Eye, Download } from "lucide-react";
import CustomDropdown from "@/components/CustomDropdown";

export default function AdminProblemStatementsPage() {
  const [problemStatements, setProblemStatements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  const fetchProblemStatements = () => {
    setLoading(true);
    admin.getProblemStatements({ status: statusFilter, search })
      .then(res => setProblemStatements(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProblemStatements();
  }, [statusFilter]);

  const handleApprove = async (id: string) => {
    if (!confirm('Approve this Problem Statement?')) return;
    try {
      await admin.approveProblemStatement(id);
      fetchProblemStatements();
    } catch (err) {
      console.error(err);
      alert('Failed to approve');
    }
  };

  const handleReject = async (id: string) => {
    const reason = prompt('Reason for rejection:');
    if (!reason) return;
    try {
      await admin.rejectProblemStatement(id, reason);
      fetchProblemStatements();
    } catch (err) {
      console.error(err);
      alert('Failed to reject');
    }
  };

  const handleExport = async (format: "csv" | "xlsx") => {
    try {
      const blob = await admin.exportProblemStatements(format, statusFilter || "ALL");
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `problem-statements-export.${format}`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      alert("Export failed: " + err.message);
    }
  };

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
            <FileText className="h-6 w-6 text-amber-500" /> Problem Statements
          </h1>
          <p className="text-slate-500 mt-1 text-sm">Review and approve problem statements before they are published.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleExport("csv")}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
          >
            <Download className="h-4 w-4" /> CSV
          </button>
          <button
            onClick={() => handleExport("xlsx")}
            className="px-4 py-2 bg-[#107C41] text-white rounded-xl text-sm font-semibold hover:bg-[#0c6132] flex items-center gap-2 cursor-pointer transition"
          >
            <Download className="h-4 w-4" /> Excel
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-50/50">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search Problem Statements..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchProblemStatements()}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/10"
            />
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <Filter className="h-4 w-4 text-slate-400" />
            <CustomDropdown
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
              options={[
                { label: "All Statuses", value: "" },
                { label: "Pending", value: "PENDING" },
                { label: "Approved", value: "APPROVED" },
                { label: "Rejected", value: "REJECTED" }
              ]}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Title / NGO</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">Loading...</td></tr>
              ) : problemStatements.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500 font-medium">No problem statements found.</td></tr>
              ) : (
                problemStatements.map((ps) => (
                  <tr key={ps.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{ps.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{ps.ngo?.name}</div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-600">{ps.category}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                        ps.approvalStatus === 'APPROVED' ? 'bg-green-100 text-green-700' :
                        ps.approvalStatus === 'REJECTED' ? 'bg-red-100 text-red-700' :
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {ps.approvalStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">{new Date(ps.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      {ps.approvalStatus === 'PENDING' && (
                        <div className="flex justify-end gap-2">
                          <button onClick={() => handleApprove(ps.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition" title="Approve">
                            <CheckCircle className="h-5 w-5" />
                          </button>
                          <button onClick={() => handleReject(ps.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition" title="Reject">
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
