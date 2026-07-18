"use client";

import { useState, useEffect } from "react";
import { admin } from "@/lib/api";
import { Building2, Search, Filter, Download, MoreVertical, CheckCircle, XCircle } from "lucide-react";

export default function AdminNgosPage() {
  const [ngos, setNgos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  const fetchNgos = () => {
    setLoading(true);
    admin.getNgos({ status: statusFilter, search })
      .then(res => setNgos(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchNgos();
  }, [statusFilter]);

  const handleExport = async (format: 'csv' | 'xlsx') => {
    try {
      const blob = await admin.exportNgos(format);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ngos-export.${format}`;
      a.click();
    } catch (err) {
      console.error(err);
      alert('Export failed');
    }
  };

  const handleApprove = async (id: string) => {
    if (!confirm('Approve this NGO?')) return;
    try {
      await admin.approveNgo(id);
      fetchNgos();
    } catch (err) {
      console.error(err);
      alert('Failed to approve');
    }
  };

  const handleReject = async (id: string) => {
    const reason = prompt('Reason for rejection:');
    if (!reason) return;
    try {
      await admin.rejectNgo(id, reason);
      fetchNgos();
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
            <Building2 className="h-6 w-6 text-[#15803D]" /> NGO Management
          </h1>
          <p className="text-slate-500 mt-1 text-sm">Review, approve, and manage registered NGOs.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => handleExport('csv')} className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2">
            <Download className="h-4 w-4" /> CSV
          </button>
          <button onClick={() => handleExport('xlsx')} className="px-4 py-2 bg-[#15803D] border border-green-700 rounded-xl text-sm font-semibold text-white hover:bg-[#116932] flex items-center gap-2">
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
              placeholder="Search NGOs by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchNgos()}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#15803D] focus:ring-2 focus:ring-green-700/10"
            />
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:border-[#15803D]"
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
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">NGO Name</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Reg. Number</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Joined</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">Loading NGOs...</td></tr>
              ) : ngos.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500 font-medium">No NGOs found.</td></tr>
              ) : (
                ngos.map((ngo) => (
                  <tr key={ngo.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{ngo.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{ngo.domainCategory}</div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-600">{ngo.registrationNumber}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                        ngo.approvalStatus === 'APPROVED' ? 'bg-green-100 text-green-700' :
                        ngo.approvalStatus === 'REJECTED' ? 'bg-red-100 text-red-700' :
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {ngo.approvalStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">{new Date(ngo.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      {ngo.approvalStatus === 'PENDING' && (
                        <div className="flex justify-end gap-2">
                          <button onClick={() => handleApprove(ngo.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition" title="Approve">
                            <CheckCircle className="h-5 w-5" />
                          </button>
                          <button onClick={() => handleReject(ngo.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition" title="Reject">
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
