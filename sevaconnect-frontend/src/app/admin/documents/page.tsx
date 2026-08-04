"use client";

import { useState, useEffect } from "react";
import { admin, documentApi } from "@/lib/api";
import { CheckCircle, XCircle, FileText, Search, Filter, Eye, Download, Archive } from "lucide-react";
import CustomDropdown from "@/components/CustomDropdown";

export default function AdminDocumentsPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  // Modal states
  const [approveModalItem, setApproveModalItem] = useState<any | null>(null);
  const [rejectModalItem, setRejectModalItem] = useState<any | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchDocuments = () => {
    setLoading(true);
    admin.getDocuments({ status: statusFilter, search })
      .then(res => setDocuments(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDocuments();
  }, [statusFilter]);

  const confirmApprove = async () => {
    if (!approveModalItem) return;
    setActionLoading(true);
    try {
      await admin.approveDocument(approveModalItem.id);
      setApproveModalItem(null);
      fetchDocuments();
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to approve document');
    } finally {
      setActionLoading(false);
    }
  };

  const confirmReject = async () => {
    if (!rejectModalItem || !rejectionReason.trim()) return;
    setActionLoading(true);
    try {
      await admin.rejectDocument(rejectModalItem.id, rejectionReason.trim());
      setRejectModalItem(null);
      setRejectionReason("");
      fetchDocuments();
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to reject document');
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportActiveDocuments = async () => {
    try {
      const blob = await admin.exportActiveDocuments();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `active-documents.zip`;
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
            <FileText className="h-6 w-6 text-amber-500" /> Document Management
          </h1>
          <p className="text-slate-500 mt-1 text-sm">Review uploaded NGO and College documents.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportActiveDocuments}
            className="px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-semibold hover:bg-amber-600 flex items-center gap-2 cursor-pointer transition"
          >
            <Archive className="h-4 w-4" /> Export Folder (ZIP)
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm mb-6">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-50/50 rounded-t-2xl relative z-20">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search Documents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchDocuments()}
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
                { label: "Pending", value: "PENDING_VERIFICATION" },
                { label: "Approved", value: "ACTIVE" },
                { label: "Rejected", value: "SUSPENDED" }
              ]}
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-b-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Document / Submitter</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">Loading...</td></tr>
              ) : documents.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">No documents found.</td></tr>
              ) : documents.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-900">{doc.name}</div>
                    <div className="text-sm text-slate-500 mt-1">
                      {doc.ngo ? doc.ngo.name : (doc.college ? doc.college.name : 'Unknown')}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-md uppercase tracking-wider">
                      {doc.ngo ? 'NGO' : 'COLLEGE'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${
                      doc.verificationStatus === 'ACTIVE' ? 'bg-green-50 text-green-700' :
                      doc.verificationStatus === 'SUSPENDED' ? 'bg-red-50 text-red-700' :
                      'bg-amber-50 text-amber-700'
                    }`}>
                      {doc.verificationStatus === 'ACTIVE' && <CheckCircle className="w-3.5 h-3.5" />}
                      {doc.verificationStatus === 'SUSPENDED' && <XCircle className="w-3.5 h-3.5" />}
                      {doc.verificationStatus === 'PENDING_VERIFICATION' && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />}
                      {doc.verificationStatus.replace('_VERIFICATION', '')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={async () => {
                          try {
                            const res = await documentApi.getDocumentViewUrl(doc.id, false);
                            window.open(res.url, '_blank');
                          } catch (err) {
                            console.error(err);
                            alert('Failed to load preview');
                          }
                        }}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        title="Preview"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                      <button
                        onClick={async () => {
                          try {
                            const res = await documentApi.getDocumentViewUrl(doc.id, true);
                            window.location.assign(res.url);
                          } catch (err) {
                            console.error(err);
                            alert('Failed to download document');
                          }
                        }}
                        className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                        title="Download"
                      >
                        <Download className="w-5 h-5" />
                      </button>
                      {doc.verificationStatus === 'PENDING_VERIFICATION' && (
                        <>
                          <button
                            onClick={() => setApproveModalItem(doc)}
                            className="p-2 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors cursor-pointer"
                            title="Approve"
                          >
                            <CheckCircle className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => { setRejectModalItem(doc); setRejectionReason(""); }}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Reject"
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Approve Confirmation Modal */}
      {approveModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-green-600 mb-2">
              <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Approve Document</h3>
                <p className="text-xs text-slate-500 font-medium">Verify uploaded document</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Are you sure you want to approve <strong className="text-slate-900 font-semibold">"{approveModalItem.name}"</strong>?
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <button
                disabled={actionLoading}
                onClick={() => setApproveModalItem(null)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-semibold cursor-pointer transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                disabled={actionLoading}
                onClick={confirmApprove}
                className="px-5 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold shadow-sm transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {actionLoading ? "Approving..." : "Approve Document"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Confirmation Modal */}
      {rejectModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-red-600 mb-2">
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Reject Document</h3>
                <p className="text-xs text-slate-500 font-medium">Provide a reason for rejection</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Rejecting <strong className="text-slate-900 font-semibold">"{rejectModalItem.name}"</strong> will flag this document for review.
            </p>
            <div className="mt-4">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Reason for rejection <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                placeholder="Enter reason for rejection..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/10 placeholder:text-slate-400"
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                disabled={actionLoading}
                onClick={() => { setRejectModalItem(null); setRejectionReason(""); }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-semibold cursor-pointer transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                disabled={actionLoading || !rejectionReason.trim()}
                onClick={confirmReject}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold shadow-sm transition flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {actionLoading ? "Rejecting..." : "Reject Document"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
