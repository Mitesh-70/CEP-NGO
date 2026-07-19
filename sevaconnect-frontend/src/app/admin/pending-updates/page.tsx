"use client";

import { useState, useEffect } from "react";
import { admin } from "@/lib/api";
import { CheckSquare, Filter, CheckCircle, XCircle } from "lucide-react";

export default function AdminPendingUpdatesPage() {
  const [updates, setUpdates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("");
  const [selectedUpdate, setSelectedUpdate] = useState<any>(null);

  const renderDiff = (oldData: any, newData: any) => {
    if (!newData) return null;
    const keys = Object.keys(newData);
    
    const diffs = keys.map(key => {
      const newVal = newData[key];
      const oldVal = oldData?.[key];
      
      // Treat undefined/null and empty string as equivalent when checking if something changed
      const normOld = (oldVal === undefined || oldVal === null) ? "" : oldVal;
      const normNew = (newVal === undefined || newVal === null) ? "" : newVal;
      
      if (typeof newVal === 'object' && newVal !== null && !Array.isArray(newVal)) {
        const childDiffs = renderDiff(oldVal || {}, newVal);
        if (!childDiffs) return null; // Skip if no children have changes
        
        return (
          <div key={key} className="border border-slate-100 rounded-lg p-3 bg-white">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{key}</span>
            <div className="mt-2 pl-2 border-l-2 border-slate-200">
              {childDiffs}
            </div>
          </div>
        );
      }
      
      // Skip if no change
      if (JSON.stringify(normOld) === JSON.stringify(normNew)) return null;
      
      return (
        <div key={key} className="grid grid-cols-2 gap-4 text-sm bg-white p-3 rounded-lg border border-slate-100 shadow-sm">
          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase mb-1">{key} (Current)</span>
            <div className="text-red-600 bg-red-50 p-2 rounded line-through decoration-red-300 break-words">
              {normOld !== "" ? JSON.stringify(oldVal).replace(/"/g, '') : 'None'}
            </div>
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase mb-1">{key} (Proposed)</span>
            <div className="text-green-700 bg-green-50 p-2 rounded font-medium break-words">
              {normNew !== "" ? JSON.stringify(newVal).replace(/"/g, '') : 'None'}
            </div>
          </div>
        </div>
      );
    }).filter(Boolean);

    if (diffs.length === 0) return null;
    return <div className="space-y-3">{diffs}</div>;
  };

  const fetchUpdates = () => {
    setLoading(true);
    admin.getPendingUpdates(typeFilter)
      .then(res => setUpdates(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUpdates();
  }, [typeFilter]);

  const handleApprove = async (type: string, id: string) => {
    if (!confirm('Approve this update?')) return;
    try {
      await admin.approvePendingUpdate(type, id);
      fetchUpdates();
    } catch (err) {
      console.error(err);
      alert('Failed to approve');
    }
  };

  const handleReject = async (type: string, id: string) => {
    const reason = prompt('Reason for rejection:');
    if (!reason) return;
    try {
      await admin.rejectPendingUpdate(type, id, reason);
      fetchUpdates();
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
            <CheckSquare className="h-6 w-6 text-purple-600" /> Pending Updates
          </h1>
          <p className="text-slate-500 mt-1 text-sm">Review proposed changes to profiles and problem statements.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:border-purple-600"
            >
              <option value="">All Types</option>
              <option value="NGO">NGO Updates</option>
              <option value="COLLEGE">College Updates</option>
              <option value="PS">Problem Statement Updates</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Entity Name</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Requested On</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={4} className="p-8 text-center text-slate-500">Loading...</td></tr>
              ) : updates.length === 0 ? (
                <tr><td colSpan={4} className="p-8 text-center text-slate-500 font-medium">No pending updates found.</td></tr>
              ) : (
                updates.map((update) => (
                  <tr key={update.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700">
                        {update.updateType}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{update.entityName}</div>
                      <button onClick={() => setSelectedUpdate(update)} className="text-xs text-purple-600 font-bold hover:underline mt-1">View Proposed Changes</button>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">{new Date(update.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleApprove(update.updateType, update.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition" title="Approve">
                          <CheckCircle className="h-5 w-5" />
                        </button>
                        <button onClick={() => handleReject(update.updateType, update.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition" title="Reject">
                          <XCircle className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedUpdate && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-2xl">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <CheckSquare className="h-5 w-5 text-purple-600" /> Proposed Changes
              </h2>
              <button onClick={() => setSelectedUpdate(null)} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 bg-slate-50/30">
              {renderDiff(
                selectedUpdate.updateType === 'NGO' ? selectedUpdate.ngo :
                selectedUpdate.updateType === 'COLLEGE' ? selectedUpdate.college :
                selectedUpdate.problemStatement,
                selectedUpdate.proposedData
              )}
            </div>
            <div className="p-6 border-t border-slate-100 bg-slate-50/80 flex justify-end gap-3 rounded-b-2xl">
              <button onClick={() => setSelectedUpdate(null)} className="px-4 py-2 font-bold text-slate-500 hover:text-slate-800 transition">Close</button>
              <button 
                onClick={() => { 
                  handleReject(selectedUpdate.updateType, selectedUpdate.id); 
                  setSelectedUpdate(null); 
                }} 
                className="px-5 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl font-bold transition"
              >
                Reject
              </button>
              <button 
                onClick={() => { 
                  handleApprove(selectedUpdate.updateType, selectedUpdate.id); 
                  setSelectedUpdate(null); 
                }} 
                className="px-5 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold shadow-md shadow-green-200 transition"
              >
                Approve Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
