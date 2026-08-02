"use client";

import { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import CustomDropdown from "@/components/CustomDropdown";
import { admin } from "@/lib/api";
import {
  Building2,
  Search,
  Filter,
  Download,
  CheckCircle,
  XCircle,
  X,
  Globe,
  Mail,
  Phone,
  MapPin,
  Calendar,
  FileText,
  ShieldCheck,
  Building,
  User,
  Check,
  Eye,
  Clock,
} from "lucide-react";

export default function AdminNgosPage() {
  const [tab, setTab] = useState<"pending" | "live">("pending");

  // Pending Registrations state
  const [pendingList, setPendingList] = useState<any[]>([]);
  const [pendingLoading, setPendingLoading] = useState(true);
  const [selectedPending, setSelectedPending] = useState<any | null>(null);

  // Live NGOs state
  const [liveList, setLiveList] = useState<any[]>([]);
  const [liveLoading, setLiveLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Modal states for approve and reject
  const [approveModalItem, setApproveModalItem] = useState<any | null>(null);
  const [rejectModalItem, setRejectModalItem] = useState<any | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  // Fetch Pending Applications
  const fetchPending = () => {
    setPendingLoading(true);
    admin
      .getPendingNgoRegistrations({ status: statusFilter, search })
      .then((res) => setPendingList(res.data || []))
      .catch(console.error)
      .finally(() => setPendingLoading(false));
  };

  // Fetch Live NGOs
  const fetchLive = () => {
    setLiveLoading(true);
    admin
      .getNgos({ status: statusFilter, search })
      .then((res) => setLiveList(res.data || []))
      .catch(console.error)
      .finally(() => setLiveLoading(false));
  };

  useEffect(() => {
    if (tab === "pending") fetchPending();
    else fetchLive();
  }, [tab, statusFilter]);

  const handleExport = async (format: "csv" | "xlsx") => {
    try {
      const blob = await admin.exportNgos(format);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ngos-export.${format}`;
      a.click();
    } catch (err) {
      console.error(err);
      alert("Export failed");
    }
  };

  // Approve Pending Registration
  const confirmApprovePending = async () => {
    if (!approveModalItem) return;
    setActionLoading(true);
    try {
      await admin.approvePendingNgoRegistration(approveModalItem.id);
      setApproveModalItem(null);
      setSelectedPending(null);
      fetchPending();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to approve registration");
    } finally {
      setActionLoading(false);
    }
  };

  // Reject Pending Registration
  const confirmRejectPending = async () => {
    if (!rejectModalItem || !rejectionReason.trim()) return;
    setActionLoading(true);
    try {
      await admin.rejectPendingNgoRegistration(rejectModalItem.id, rejectionReason.trim());
      setRejectModalItem(null);
      setRejectionReason("");
      setSelectedPending(null);
      fetchPending();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to reject registration");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="w-full relative">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
            <Building2 className="h-6 w-6 text-[#15803D]" /> NGO Management
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Review pending registration applications and manage live registered NGOs.
          </p>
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
            className="px-4 py-2 bg-[#15803D] border border-green-700 rounded-xl text-sm font-semibold text-white hover:bg-[#116932] flex items-center gap-2 cursor-pointer"
          >
            <Download className="h-4 w-4" /> Excel
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-6 gap-6">
        <button
          onClick={() => setTab("pending")}
          className={`pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            tab === "pending"
              ? "border-[#15803D] text-[#15803D]"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <Clock className="h-4 w-4" /> Pending Applications
          {pendingList.length > 0 && (
            <span className="ml-1.5 px-2 py-0.5 text-xs bg-orange-100 text-orange-700 rounded-full font-extrabold">
              {pendingList.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab("live")}
          className={`pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            tab === "live"
              ? "border-[#15803D] text-[#15803D]"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <Building2 className="h-4 w-4" /> Registered NGOs
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm mb-6">
        <div className="p-4 flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-50/50 rounded-t-2xl relative z-20">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search NGOs by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (tab === "pending" ? fetchPending() : fetchLive())}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-green-600 focus:ring-2 focus:ring-green-600/10 bg-white"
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

        {/* PENDING APPLICATIONS TABLE */}
        {tab === "pending" && (
          <div className="overflow-x-auto rounded-b-2xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">NGO Details</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Representative</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Submitted On</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingLoading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-500 font-medium">Loading pending applications...</td>
                  </tr>
                ) : pendingList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-500 font-medium">No pending applications found.</td>
                  </tr>
                ) : (
                  pendingList.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedPending(item)}
                      className="hover:bg-slate-50/80 transition cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-slate-100 border border-slate-200 shrink-0 overflow-hidden flex items-center justify-center">
                            {item.logoUrl ? (
                              <img src={item.logoUrl} alt="Logo" className="h-full w-full object-contain" />
                            ) : (
                              <Building className="h-5 w-5 text-slate-400" />
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-gray-900">{item.ngoName || "Unnamed NGO"}</div>
                            <div className="text-xs text-slate-500">{item.orgType || "NGO"} • Reg: {item.registrationNumber}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-slate-800">{item.repName}</div>
                        <div className="text-xs text-slate-500">{item.repEmail}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                            item.status === "APPROVED"
                              ? "bg-green-100 text-green-700"
                              : item.status === "REJECTED"
                              ? "bg-red-100 text-red-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setSelectedPending(item)}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition"
                            title="View Full Details"
                          >
                            <Eye className="h-5 w-5" />
                          </button>
                          {item.status === "PENDING" && (
                            <>
                              <button
                                onClick={() => setApproveModalItem(item)}
                                className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition cursor-pointer"
                                title="Approve Registration"
                              >
                                <CheckCircle className="h-5 w-5" />
                              </button>
                              <button
                                onClick={() => { setRejectModalItem(item); setRejectionReason(""); }}
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                                title="Reject Registration"
                              >
                                <XCircle className="h-5 w-5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* LIVE REGISTERED NGOS TABLE */}
        {tab === "live" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">NGO Name</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Reg. Number</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {liveLoading ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-500">Loading NGOs...</td>
                  </tr>
                ) : liveList.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-500 font-medium">No active NGOs found.</td>
                  </tr>
                ) : (
                  liveList.map((ngo) => (
                    <tr key={ngo.id} className="hover:bg-slate-50/50 transition">
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900">{ngo.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{ngo.domainCategory}</div>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-600">{ngo.registrationNumber}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                            ngo.approvalStatus === "APPROVED"
                              ? "bg-green-100 text-green-700"
                              : ngo.approvalStatus === "REJECTED"
                              ? "bg-red-100 text-red-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {ngo.approvalStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {new Date(ngo.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SLIDE-OVER DETAIL DRAWER FOR PENDING NGO REGISTRATION */}
      {selectedPending && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/40 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
          <div className="w-full max-w-2xl bg-white h-full shadow-2xl overflow-y-auto flex flex-col">
            
            {/* Drawer Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-white border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center p-1">
                  {selectedPending.logoUrl ? (
                    <img src={selectedPending.logoUrl} alt="Logo" className="h-full w-full object-contain" />
                  ) : (
                    <Building className="h-6 w-6 text-slate-400" />
                  )}
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-gray-900">{selectedPending.ngoName}</h2>
                  <p className="text-xs text-slate-500">Submitted on {new Date(selectedPending.createdAt).toLocaleString()}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedPending(null)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Body - Form Sections */}
            <div className="p-6 space-y-8 flex-1">
              
              {/* SECTION 1: ORGANIZATION INFORMATION */}
              <div className="space-y-4">
                <h3 className="text-xs font-extrabold text-[#15803D] uppercase tracking-wider border-b border-green-100 pb-2 flex items-center gap-2">
                  <Building2 className="h-4 w-4" /> Section 1 – Organization Information
                </h3>
                
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 font-medium">NGO Name:</span>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedPending.ngoName}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium">Registration Number:</span>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedPending.registrationNumber}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium">Year of Establishment:</span>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedPending.estYear}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium">Organization Type:</span>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedPending.orgType}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium">Official Email:</span>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedPending.officialEmail}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium">PAN Number:</span>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedPending.panNumber || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium">Website:</span>
                    <p className="font-bold text-green-700 mt-0.5 truncate">
                      {selectedPending.website ? (
                        <a href={selectedPending.website} target="_blank" rel="noreferrer" className="underline">
                          {selectedPending.website}
                        </a>
                      ) : (
                        "N/A"
                      )}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium">Social Media Links:</span>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedPending.socialLinks || "N/A"}</p>
                  </div>
                </div>

                {/* Areas of Work Badges */}
                <div>
                  <span className="text-xs text-slate-400 font-medium">Areas of Work:</span>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {selectedPending.areasOfWork && selectedPending.areasOfWork.length > 0 ? (
                      selectedPending.areasOfWork.map((area: string, idx: number) => (
                        <span key={idx} className="px-2.5 py-1 bg-green-50 text-green-700 font-bold text-[11px] rounded-lg border border-green-200/60">
                          {area}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400">None specified</span>
                    )}
                  </div>
                </div>
              </div>

              {/* SECTION 2: AUTHORIZED REPRESENTATIVE INFORMATION */}
              <div className="space-y-4">
                <h3 className="text-xs font-extrabold text-[#15803D] uppercase tracking-wider border-b border-green-100 pb-2 flex items-center gap-2">
                  <User className="h-4 w-4" /> Section 2 – Representative Information
                </h3>
                
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 font-medium">Representative Name:</span>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedPending.repName}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium">Designation:</span>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedPending.designation}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium">Representative Email:</span>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedPending.repEmail}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium">Mobile Number:</span>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedPending.mobileNumber}</p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400 font-medium">Office Address:</span>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedPending.officeAddress}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium">City:</span>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedPending.city}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium">State & PIN:</span>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedPending.state} - {selectedPending.pinCode}</p>
                  </div>
                </div>
              </div>

              {/* SECTION 3: COLLABORATION PREFERENCES */}
              <div className="space-y-4">
                <h3 className="text-xs font-extrabold text-[#15803D] uppercase tracking-wider border-b border-green-100 pb-2 flex items-center gap-2">
                  <FileText className="h-4 w-4" /> Section 3 – Collaboration Preferences
                </h3>
                
                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-slate-400 font-medium">Preferred Communication Modes:</span>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {selectedPending.communicationPreferences && selectedPending.communicationPreferences.length > 0 ? (
                        selectedPending.communicationPreferences.map((mode: string, idx: number) => (
                          <span key={idx} className="px-2.5 py-1 bg-slate-100 text-slate-700 font-bold text-[11px] rounded-lg border border-slate-200">
                            {mode}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-400">None selected</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-400 font-medium">Simultaneous College Collaboration:</span>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedPending.simultaneousCollab}</p>
                  </div>
                </div>
              </div>

              {/* SECTION 4: CONSENT & DECLARATION */}
              <div className="space-y-4">
                <h3 className="text-xs font-extrabold text-[#15803D] uppercase tracking-wider border-b border-green-100 pb-2 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" /> Section 4 – Consents & Declarations
                </h3>
                
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="font-medium text-slate-700">Truthfulness Declaration:</span>
                    <span className={`font-extrabold flex items-center gap-1 ${selectedPending.consentTruth ? "text-green-700" : "text-red-500"}`}>
                      {selectedPending.consentTruth ? <Check className="h-4 w-4 stroke-[3px]" /> : <X className="h-4 w-4" />}
                      {selectedPending.consentTruth ? "Agreed" : "No"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="font-medium text-slate-700">Profile Display Permission:</span>
                    <span className={`font-extrabold flex items-center gap-1 ${selectedPending.consentDisplay ? "text-green-700" : "text-red-500"}`}>
                      {selectedPending.consentDisplay ? <Check className="h-4 w-4 stroke-[3px]" /> : <X className="h-4 w-4" />}
                      {selectedPending.consentDisplay ? "Authorized" : "No"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="font-medium text-slate-700">Contact Authorization:</span>
                    <span className={`font-extrabold flex items-center gap-1 ${selectedPending.consentContact ? "text-green-700" : "text-red-500"}`}>
                      {selectedPending.consentContact ? <Check className="h-4 w-4 stroke-[3px]" /> : <X className="h-4 w-4" />}
                      {selectedPending.consentContact ? "Authorized" : "No"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="font-medium text-slate-700">Privacy Policy Acknowledgement:</span>
                    <span className={`font-extrabold flex items-center gap-1 ${selectedPending.consentPrivacy ? "text-green-700" : "text-red-500"}`}>
                      {selectedPending.consentPrivacy ? <Check className="h-4 w-4 stroke-[3px]" /> : <X className="h-4 w-4" />}
                      {selectedPending.consentPrivacy ? "Acknowledged" : "No"}
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* Drawer Footer Actions */}
            <div className="p-6 border-t border-slate-100 bg-slate-50/50 sticky bottom-0 flex justify-end gap-3 z-10">
              {selectedPending.status === "PENDING" ? (
                <>
                  <button
                    onClick={() => { setRejectModalItem(selectedPending); setRejectionReason(""); }}
                    disabled={actionLoading}
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <XCircle className="h-4 w-4" /> Reject Application
                  </button>
                  <button
                    onClick={() => setApproveModalItem(selectedPending)}
                    disabled={actionLoading}
                    className="px-5 py-2.5 bg-[#15803D] hover:bg-[#116932] text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle className="h-4 w-4" /> Approve Registration
                  </button>
                </>
              ) : (
                <div className="text-xs font-bold text-slate-500">
                  Status: <span className="uppercase text-slate-800">{selectedPending.status}</span>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Approve Confirmation Modal */}
      {approveModalItem && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-green-600 mb-2">
              <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Approve Registration</h3>
                <p className="text-xs text-slate-500 font-medium">Create active NGO account</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Are you sure you want to approve the registration for <strong className="text-slate-900 font-semibold">"{approveModalItem.ngoName}"</strong>? This will create their active account and send confirmation details.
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
                onClick={confirmApprovePending}
                className="px-5 py-2 bg-[#15803D] hover:bg-[#116932] text-white rounded-xl text-sm font-semibold shadow-sm transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {actionLoading ? "Approving..." : "Approve NGO"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Confirmation & Reason Modal */}
      {rejectModalItem && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-red-600 mb-2">
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Reject Application</h3>
                <p className="text-xs text-slate-500 font-medium">Provide a reason for rejection</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Rejecting <strong className="text-slate-900 font-semibold">"{rejectModalItem.ngoName}"</strong> will notify the applicant with your feedback.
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
                onClick={confirmRejectPending}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold shadow-sm transition flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {actionLoading ? "Rejecting..." : "Reject Registration"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
