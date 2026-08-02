'use client';

import { useState, useEffect } from 'react';
import { 
  Server, 
  Activity, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Mail, 
  AlertTriangle,
  History,
  Info,
  RefreshCw
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import toast from 'react-hot-toast';

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.toLocaleString('en-US', { month: 'short' })} ${d.getDate()}, ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
}

function formatDateOnly(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.toLocaleString('en-US', { month: 'short' })} ${d.getDate()}, ${d.getFullYear()}`;
}

type Tab = 'SYSTEM' | 'ERROR_LOG' | 'EVENT_STREAM';

export default function AdminAuditLogPage() {
  const [activeTab, setActiveTab] = useState<Tab>('SYSTEM');
  const [loading, setLoading] = useState(true);

  // System Data
  const [systemStatus, setSystemStatus] = useState<any>(null);
  const [incidents, setIncidents] = useState<any[]>([]);
  
  // Event Data
  const [events, setEvents] = useState<any[]>([]);
  const [eventPage, setEventPage] = useState(1);
  const [totalEvents, setTotalEvents] = useState(0);

  // Error Data
  const [errors, setErrors] = useState<any[]>([]);
  const [emailQuota, setEmailQuota] = useState<any>({ brevo: { used: 0, limit: 300 }, resend: { used: 0, limit: 100 } });
  
  // Incident Form
  const [showIncidentForm, setShowIncidentForm] = useState(false);
  const [incidentForm, setIncidentForm] = useState({
    title: '',
    investigating: '',
    identified: '',
    update: '',
    monitoring: '',
    resolved: ''
  });

  const [editingIncidentId, setEditingIncidentId] = useState<string | null>(null);
  const [updateForm, setUpdateForm] = useState({
    investigating: '',
    identified: '',
    update: '',
    monitoring: '',
    resolved: ''
  });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'SYSTEM') {
        const [statusRes, incidentsRes] = await Promise.all([
          apiFetch<any>('/api/admin/monitoring/status'),
          apiFetch<any>('/api/admin/monitoring/incidents')
        ]);
        setSystemStatus(statusRes);
        setIncidents(incidentsRes);
      } else if (activeTab === 'EVENT_STREAM') {
        const res = await apiFetch<any>(`/api/admin/monitoring/events?page=${eventPage}`);
        setEvents(res.events);
        setTotalEvents(res.total);
      } else if (activeTab === 'ERROR_LOG') {
        const [errorsRes, quotaRes] = await Promise.all([
          apiFetch<any>('/api/admin/monitoring/errors'),
          apiFetch<any>('/api/admin/monitoring/email-quota')
        ]);
        setErrors(errorsRes.errors);
        setEmailQuota(quotaRes);
      }
    } catch (err) {
      toast.error('Failed to load monitoring data');
    }
    setLoading(false);
  };

  const handleCreateIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidentForm.title) return toast.error("Title is required");

    const updates = [];
    if (incidentForm.investigating) updates.push({status: 'Investigating', message: incidentForm.investigating});
    if (incidentForm.identified) updates.push({status: 'Identified', message: incidentForm.identified});
    if (incidentForm.update) updates.push({status: 'Update', message: incidentForm.update});
    if (incidentForm.monitoring) updates.push({status: 'Monitoring', message: incidentForm.monitoring});
    if (incidentForm.resolved) updates.push({status: 'Resolved', message: incidentForm.resolved});

    if (updates.length === 0) return toast.error("At least one status message is required");

    const overallStatus = updates[updates.length - 1].status === 'Resolved' ? 'RESOLVED' : 'INVESTIGATING';

    try {
      await apiFetch('/api/admin/monitoring/incidents', {
        method: 'POST',
        body: JSON.stringify({
          title: incidentForm.title,
          status: overallStatus,
          updates
        })
      });
      toast.success('Incident logged');
      setShowIncidentForm(false);
      setIncidentForm({ title: '', investigating: '', identified: '', update: '', monitoring: '', resolved: '' });
      fetchData();
    } catch (err) {
      toast.error('Failed to create incident');
    }
  };

  const handleUpdateIncident = async (id: string, currentStatus: string) => {
    const updates = [];
    if (updateForm.investigating) updates.push({status: 'Investigating', message: updateForm.investigating});
    if (updateForm.identified) updates.push({status: 'Identified', message: updateForm.identified});
    if (updateForm.update) updates.push({status: 'Update', message: updateForm.update});
    if (updateForm.monitoring) updates.push({status: 'Monitoring', message: updateForm.monitoring});
    if (updateForm.resolved) updates.push({status: 'Resolved', message: updateForm.resolved});

    if (updates.length === 0) return toast.error("At least one status message is required");

    const overallStatus = updates[updates.length - 1].status === 'Resolved' ? 'RESOLVED' : currentStatus;

    try {
      await apiFetch(`/api/admin/monitoring/incidents/${id}`, { 
        method: 'PATCH',
        body: JSON.stringify({ status: overallStatus, updates }) 
      });
      toast.success('Incident updated');
      setEditingIncidentId(null);
      setUpdateForm({ investigating: '', identified: '', update: '', monitoring: '', resolved: '' });
      fetchData();
    } catch (err) {
      toast.error('Failed to update incident');
    }
  };

  return (
    <div className="p-8 min-h-screen bg-[#FDFDFD]">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">System Monitoring</h1>
          <p className="text-slate-500 mt-1">Real-time status, logs, and infrastructure health</p>
        </div>
        <button 
          onClick={fetchData}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 text-slate-700 transition-colors shadow-sm"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh Data
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-6 gap-8">
        {[
          { id: 'SYSTEM', label: 'System Status', icon: Server },
          { id: 'ERROR_LOG', label: 'Error Log & Infra', icon: AlertTriangle },
          { id: 'EVENT_STREAM', label: 'Event Stream', icon: Activity },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as Tab)}
            className={`flex items-center gap-2 pb-4 text-sm font-medium transition-colors relative ${
              activeTab === tab.id ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
            {activeTab === tab.id && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full" />
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className="animate-in fade-in duration-300">
          {/* SYSTEM TAB */}
          {activeTab === 'SYSTEM' && (
            <div className="space-y-8">
              {/* Overall Status Banner */}
              <div className={`p-6 rounded-xl border flex items-center justify-between ${
                systemStatus?.currentStatus === 'Operational' 
                  ? 'bg-emerald-50 border-emerald-100 text-emerald-900'
                  : 'bg-amber-50 border-amber-100 text-amber-900'
              }`}>
                <div className="flex items-center gap-4">
                  {systemStatus?.currentStatus === 'Operational' ? (
                    <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                  ) : (
                    <AlertCircle className="w-8 h-8 text-amber-500" />
                  )}
                  <div>
                    <h2 className="text-xl font-semibold">All Systems {systemStatus?.currentStatus}</h2>
                    <p className="text-sm opacity-80 mt-1">Uptime over past 90 days: {systemStatus?.averageUptime}%</p>
                  </div>
                </div>
              </div>

              {/* Uptime Chart (Simulated visually) */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-semibold text-slate-800 mb-6">Website Server Uptime (90 Days)</h3>
                <div className="flex items-end gap-[2px] h-16 w-full group">
                  {systemStatus?.days?.map((day: any, i: number) => (
                    <div 
                      key={i}
                      title={`${day.date}: ${day.uptime}% uptime`}
                      className={`flex-1 rounded-sm cursor-pointer transition-all hover:opacity-80 ${
                        day.uptime >= 99 ? 'bg-emerald-400' : 
                        day.uptime >= 90 ? 'bg-amber-400' : 
                        day.uptime > 0 ? 'bg-orange-400' : 'bg-red-400'
                      }`}
                      style={{ height: '100%' }}
                    />
                  ))}
                </div>
                <div className="flex justify-between mt-4 text-xs font-medium text-slate-500">
                  <span>90 days ago</span>
                  <span className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400"></span> 99%+</span>
                    <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400"></span> {"<"} 99%</span>
                    <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-400"></span> Down</span>
                  </span>
                  <span>Today</span>
                </div>
              </div>

              {/* Incident Reports */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="font-semibold text-slate-800">Past Incident Reports</h3>
                  <button 
                    onClick={() => setShowIncidentForm(!showIncidentForm)}
                    className="text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    + Log New Incident
                  </button>
                </div>

                {showIncidentForm && (
                  <form onSubmit={handleCreateIncident} className="p-6 bg-slate-50 border-b border-slate-100 flex flex-col gap-4">
                    <input 
                      type="text" 
                      placeholder="Incident Title (e.g. Elevated errors across all models)" 
                      className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-semibold text-orange-600 w-full outline-none focus:border-orange-400"
                      value={incidentForm.title}
                      onChange={e => setIncidentForm({...incidentForm, title: e.target.value})}
                    />
                    <div className="grid grid-cols-1 gap-3">
                      <div className="flex items-start gap-2">
                        <label className="w-28 text-sm font-semibold text-slate-700 mt-2">Investigating:</label>
                        <textarea rows={2} className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" placeholder="We are currently investigating this issue..." value={incidentForm.investigating} onChange={e => setIncidentForm({...incidentForm, investigating: e.target.value})} />
                      </div>
                      <div className="flex items-start gap-2">
                        <label className="w-28 text-sm font-semibold text-slate-700 mt-2">Identified:</label>
                        <textarea rows={2} className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" placeholder="We have identified an issue..." value={incidentForm.identified} onChange={e => setIncidentForm({...incidentForm, identified: e.target.value})} />
                      </div>
                      <div className="flex items-start gap-2">
                        <label className="w-28 text-sm font-semibold text-slate-700 mt-2">Monitoring:</label>
                        <textarea rows={2} className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" placeholder="We are monitoring closely..." value={incidentForm.monitoring} onChange={e => setIncidentForm({...incidentForm, monitoring: e.target.value})} />
                      </div>
                      <div className="flex items-start gap-2">
                        <label className="w-28 text-sm font-semibold text-slate-700 mt-2">Update:</label>
                        <textarea rows={2} className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" placeholder="We are continuing to work to fully resolve..." value={incidentForm.update} onChange={e => setIncidentForm({...incidentForm, update: e.target.value})} />
                      </div>
                      <div className="flex items-start gap-2">
                        <label className="w-28 text-sm font-semibold text-slate-700 mt-2">Resolved:</label>
                        <textarea rows={2} className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" placeholder="This issue has been resolved." value={incidentForm.resolved} onChange={e => setIncidentForm({...incidentForm, resolved: e.target.value})} />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 mt-2">
                      <button type="button" onClick={() => setShowIncidentForm(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800">Cancel</button>
                      <button type="submit" className="bg-slate-900 text-white rounded-lg px-6 py-2 text-sm font-medium hover:bg-slate-800">
                        Create Report
                      </button>
                    </div>
                  </form>
                )}

                <div className="divide-y divide-slate-100">
                  {incidents.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 text-sm">No incidents reported.</div>
                  ) : (
                    incidents.map((incident: any) => (
                      <div key={incident.id} className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="font-semibold text-orange-600 text-lg">{incident.title}</h4>
                            <span className="text-xs text-slate-500 font-medium">{formatDateOnly(incident.date)}</span>
                          </div>
                          <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                            incident.status === 'RESOLVED' 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            {incident.status}
                          </span>
                        </div>
                        
                        <div className="space-y-4 pl-4 border-l-2 border-slate-100">
                          {incident.updates?.map((upd: any) => (
                            <div key={upd.id} className="relative">
                              <div className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-slate-300 ring-4 ring-white" />
                              <div className="text-sm font-medium text-slate-900 mb-0.5">{upd.status}</div>
                              <div className="text-sm text-slate-600">{upd.message}</div>
                              <div className="text-xs text-slate-400 mt-1">{formatDate(upd.createdAt)}</div>
                            </div>
                          ))}
                        </div>

                        {editingIncidentId === incident.id ? (
                          <div className="mt-6 border-t border-slate-100 pt-4 animate-in fade-in">
                            <h5 className="text-sm font-semibold text-slate-800 mb-3">Add Updates</h5>
                            <div className="grid grid-cols-1 gap-3">
                              <div className="flex items-start gap-2">
                                <label className="w-28 text-xs font-semibold text-slate-700 mt-2">Investigating:</label>
                                <textarea rows={1} className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-sm" placeholder="Message..." value={updateForm.investigating} onChange={e => setUpdateForm({...updateForm, investigating: e.target.value})} />
                              </div>
                              <div className="flex items-start gap-2">
                                <label className="w-28 text-xs font-semibold text-slate-700 mt-2">Identified:</label>
                                <textarea rows={1} className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-sm" placeholder="Message..." value={updateForm.identified} onChange={e => setUpdateForm({...updateForm, identified: e.target.value})} />
                              </div>
                              <div className="flex items-start gap-2">
                                <label className="w-28 text-xs font-semibold text-slate-700 mt-2">Monitoring:</label>
                                <textarea rows={1} className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-sm" placeholder="Message..." value={updateForm.monitoring} onChange={e => setUpdateForm({...updateForm, monitoring: e.target.value})} />
                              </div>
                              <div className="flex items-start gap-2">
                                <label className="w-28 text-xs font-semibold text-slate-700 mt-2">Update:</label>
                                <textarea rows={1} className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-sm" placeholder="Message..." value={updateForm.update} onChange={e => setUpdateForm({...updateForm, update: e.target.value})} />
                              </div>
                              <div className="flex items-start gap-2">
                                <label className="w-28 text-xs font-semibold text-slate-700 mt-2">Resolved:</label>
                                <textarea rows={1} className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-sm" placeholder="Message..." value={updateForm.resolved} onChange={e => setUpdateForm({...updateForm, resolved: e.target.value})} />
                              </div>
                            </div>
                            <div className="flex justify-end gap-2 mt-4">
                              <button onClick={() => setEditingIncidentId(null)} className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-800">Cancel</button>
                              <button onClick={() => handleUpdateIncident(incident.id, incident.status)} className="bg-slate-900 text-white rounded-md px-4 py-1.5 text-xs font-medium hover:bg-slate-800">
                                Save Updates
                              </button>
                            </div>
                          </div>
                        ) : (
                          incident.status !== 'RESOLVED' && (
                            <div className="mt-6 flex gap-2">
                              <button 
                                onClick={() => {
                                  setEditingIncidentId(incident.id);
                                  setUpdateForm({ investigating: '', identified: '', update: '', monitoring: '', resolved: '' });
                                }}
                                className="px-3 py-1.5 text-xs font-medium bg-white text-slate-700 rounded-md hover:bg-slate-50 border border-slate-200"
                              >
                                + Add Update
                              </button>
                            </div>
                          )
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ERROR LOG TAB */}
          {activeTab === 'ERROR_LOG' && (
            <div className="flex flex-col gap-8">
              
              {/* Email Infrastructure Card - Top */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-semibold text-slate-800 mb-6 flex items-center gap-2">
                  <Mail className="w-5 h-5 text-blue-500" />
                  Email Infrastructure
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
                  {/* Brevo Quota */}
                  <div>
                    <div className="flex justify-between text-sm font-medium mb-2">
                      <span className="text-slate-700">Brevo (Primary)</span>
                      <span className={emailQuota?.brevo?.used >= emailQuota?.brevo?.limit ? 'text-rose-600' : 'text-slate-500'}>
                        {emailQuota?.brevo?.used || 0} / {emailQuota?.brevo?.limit}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div 
                        className={`h-2.5 rounded-full ${((emailQuota?.brevo?.used || 0) / (emailQuota?.brevo?.limit || 1)) > 0.9 ? 'bg-rose-500' : 'bg-blue-600'}`} 
                        style={{ width: `${Math.min(100, ((emailQuota?.brevo?.used || 0) / (emailQuota?.brevo?.limit || 1)) * 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Resend Quota */}
                  <div>
                    <div className="flex justify-between text-sm font-medium mb-2">
                      <span className="text-slate-700">Resend (Fallback)</span>
                      <span className={emailQuota?.resend?.used >= emailQuota?.resend?.limit ? 'text-rose-600' : 'text-slate-500'}>
                        {emailQuota?.resend?.used || 0} / {emailQuota?.resend?.limit}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div 
                        className={`h-2.5 rounded-full ${((emailQuota?.resend?.used || 0) / (emailQuota?.resend?.limit || 1)) > 0.9 ? 'bg-rose-500' : 'bg-amber-500'}`} 
                        style={{ width: `${Math.min(100, ((emailQuota?.resend?.used || 0) / (emailQuota?.resend?.limit || 1)) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-blue-50 text-blue-800 text-xs rounded-lg flex gap-2">
                  <Info className="w-4 h-4 shrink-0" />
                  <p>Quotas automatically reset at midnight. If Brevo limit is reached, system falls back to Resend.</p>
                </div>
              </div>

              {/* Main Error List Table - Bottom */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                  <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-500" />
                    System Errors
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 uppercase text-[11px] font-semibold">
                      <tr>
                        <th className="px-6 py-3">Timestamp</th>
                        <th className="px-6 py-3">Context</th>
                        <th className="px-6 py-3">Error Message</th>
                        <th className="px-6 py-3">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {errors.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                            No errors logged.
                          </td>
                        </tr>
                      ) : (
                        errors.map((error: any) => (
                          <tr key={error.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">
                              {formatDate(error.createdAt)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-100">
                                {error.context}
                              </span>
                            </td>
                            <td className="px-6 py-4 font-medium text-slate-800">
                              {error.message}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {(error.recipient || error.sender || error.providerUsed) ? (
                                <div className="text-xs font-mono text-slate-500 space-y-1">
                                  {error.providerUsed && <div>Provider: {error.providerUsed}</div>}
                                  {error.recipient && <div>To: {error.recipient}</div>}
                                  {error.sender && <div>From: {error.sender}</div>}
                                </div>
                              ) : (
                                <span className="text-slate-400 italic">None</span>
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
          )}

          {/* EVENT STREAM TAB */}
          {activeTab === 'EVENT_STREAM' && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-500" />
                  Live Event Stream
                </h3>
              </div>
              <div className="divide-y divide-slate-100">
                {events.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-sm">No events logged yet.</div>
                ) : (
                  events.map((event: any) => (
                    <div key={event.id} className="p-4 hover:bg-slate-50 transition-colors flex items-start gap-4">
                      <div className="mt-1">
                        {event.type.includes('APPROVED') ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> :
                         event.type.includes('REJECTED') ? <AlertCircle className="w-5 h-5 text-rose-500" /> :
                         event.type.includes('EMAIL') ? <Mail className="w-5 h-5 text-blue-500" /> :
                         <History className="w-5 h-5 text-slate-400" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline mb-1">
                          <span className="font-semibold text-sm text-slate-900">{event.type.replace(/_/g, ' ')}</span>
                          <span className="text-xs text-slate-400 font-medium whitespace-nowrap ml-4">
                            {formatDate(event.createdAt)}
                          </span>
                        </div>
                        
                        <div className="text-sm text-black mb-2">
                          Entity: <span className="font-semibold text-black">{event.entityType || 'SYSTEM'}</span> 
                          {event.entityId && <span className="text-black font-mono text-xs ml-2">ID: {event.entityId}</span>}
                        </div>
                        
                        {event.metadata && (
                          <div className="bg-slate-100 rounded p-2 text-xs font-mono text-black overflow-x-auto whitespace-pre-wrap">
                            {JSON.stringify(event.metadata, null, 2)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
              
              {/* Pagination (Simple) */}
              <div className="p-4 border-t border-slate-100 flex justify-between items-center bg-slate-50">
                <button 
                  disabled={eventPage === 1}
                  onClick={() => setEventPage(p => p - 1)}
                  className="px-3 py-1 text-sm font-medium border border-slate-200 rounded-md bg-white disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="text-sm text-slate-500">Page {eventPage}</span>
                <button 
                  disabled={events.length < 50}
                  onClick={() => setEventPage(p => p + 1)}
                  className="px-3 py-1 text-sm font-medium border border-slate-200 rounded-md bg-white disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
