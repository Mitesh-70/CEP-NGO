"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { 
  Calendar, Download, Search, Filter, Edit2, Trash2, Eye, 
  ChevronLeft, ChevronRight, AlertCircle, ChevronDown, CheckCircle2, X
} from "lucide-react";
import { adminUsers } from "@/lib/api";
import { toast } from "react-hot-toast";


export default function AdminUsersPage() {
  
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  
  const [activeTab, setActiveTab] = useState<"ALL" | "INACTIVE">("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<any>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<any>(null);
  
  // Edit Form State
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    organizationName: ""
  });
  const [saving, setSaving] = useState(false);

  const statusOptions = [
    { label: "All Status", value: "ALL" },
    { label: "Active", value: "ACTIVE" },
    { label: "Pending", value: "PENDING_VERIFICATION" },
    { label: "Suspended", value: "SUSPENDED" }
  ];

  const roleOptions = [
    { label: "All User Types", value: "ALL" },
    { label: "NGO", value: "NGO_REP" },
    { label: "College", value: "COLLEGE_REP" },
    { label: "Admin", value: "ADMIN" }
  ];

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminUsers.getUsers({
        page,
        limit,
        search,
        role: roleFilter,
        status: statusFilter,
        inactiveOnly: activeTab === "INACTIVE"
      });
      setUsers(res.users || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, roleFilter, statusFilter, activeTab, toast]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);



  const handleExport = async () => {
    try {
      toast.success("Your download will begin shortly.");
      const blob = await adminUsers.exportUsers({
        search: debouncedSearch,
        role: roleFilter,
        status: statusFilter,
        inactiveOnly: activeTab === "INACTIVE"
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `users-export-${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      toast.error("Could not export user data.");
    }
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;
    try {
      await adminUsers.deleteUser(userToDelete.id);
      toast.success("User and associated data permanently deleted.");
      setUsers(prev => prev.filter(u => u.id !== userToDelete.id));
      setDeleteModalOpen(false);
      setUserToDelete(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to delete user");
    }
  };

  const openEditModal = (user: any) => {
    setUserToEdit(user);
    setEditForm({
      name: user.name || "",
      email: user.email || "",
      organizationName: user.organizationName && user.organizationName !== "-" ? user.organizationName : ""
    });
    setEditModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userToEdit) return;
    
    try {
      setSaving(true);
      await adminUsers.editUser(userToEdit.id, editForm);
      toast.success("User updated successfully.");
      setUsers(prev => prev.map(u => {
        if (u.id === userToEdit.id) {
          return {
            ...u,
            name: editForm.name,
            email: editForm.email,
            organizationName: editForm.organizationName || u.organizationName
          };
        }
        return u;
      }));
      setEditModalOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to update user");
    } finally {
      setSaving(false);
    }
  };

  const getInitials = (name: string) => {
    if (!name) return "?";
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const getAvatarColor = (name: string) => {
    const colors = ['bg-green-100 text-green-700', 'bg-blue-100 text-blue-700', 'bg-purple-100 text-purple-700', 'bg-orange-100 text-orange-700', 'bg-pink-100 text-pink-700'];
    const index = name ? name.charCodeAt(0) % colors.length : 0;
    return colors[index];
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'NGO_REP': return <span className="px-2.5 py-1 bg-green-50 text-green-700 rounded-md text-xs font-semibold">NGO</span>;
      case 'COLLEGE_REP': return <span className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-semibold">College</span>;
      case 'ADMIN': return <span className="px-2.5 py-1 bg-purple-50 text-purple-700 rounded-md text-xs font-semibold">Admin</span>;
      default: return <span className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-md text-xs font-semibold">{role}</span>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE': 
        return (
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
            <span className="text-sm font-medium text-slate-700">Active</span>
          </div>
        );
      case 'SUSPENDED':
      case 'INACTIVE':
        return (
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
            <span className="text-sm font-medium text-slate-700">Suspended</span>
          </div>
        );
      case 'PENDING_VERIFICATION':
        return (
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-orange-400" />
            <span className="text-sm font-medium text-slate-700">Idle</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
            <span className="text-sm font-medium text-slate-700">{status}</span>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-8 flex flex-col gap-6 font-sans">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Users</h1>
          <p className="text-sm text-slate-500 mt-1">Manage and monitor all active users on the platform.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm text-slate-700 shadow-sm cursor-pointer hover:bg-slate-50">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span className="font-medium">12 Jul 2025 - 12 Jul 2025</span>
            <ChevronDown className="w-4 h-4 text-slate-400 ml-1" />
          </div>
          
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 bg-[#008f5a] hover:bg-[#007a4d] text-white rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            Export Data
          </button>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        
        {/* Tabs */}
        <div className="flex items-center border-b border-slate-100 px-6 pt-2 gap-8">
          <button 
            onClick={() => { setActiveTab("ALL"); setPage(1); }}
            className={`py-4 text-sm font-semibold border-b-2 transition-colors ${activeTab === 'ALL' ? 'border-[#008f5a] text-[#008f5a]' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            All Users
          </button>
          <button 
            onClick={() => { setActiveTab("INACTIVE"); setPage(1); }}
            className={`py-4 text-sm font-semibold border-b-2 transition-colors ${activeTab === 'INACTIVE' ? 'border-[#008f5a] text-[#008f5a]' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            Inactive Users
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-4 px-6 flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="relative w-full lg:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Search by name or email..."
              onChange={(e) => setSearch(e.target.value)}
              value={search}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#008f5a]/20 focus:border-[#008f5a] transition-all"
            />
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0">
            <div className="relative shrink-0">
              <select 
                value={roleFilter}
                onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
                className="appearance-none bg-white border border-slate-200 rounded-lg pl-9 pr-10 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#008f5a]/20 focus:border-[#008f5a] min-w-[160px]"
              >
                {roleOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <UsersIcon className="w-4 h-4 text-slate-400" />
              </div>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>

            <div className="relative shrink-0">
              <select 
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                className="appearance-none bg-white border border-slate-200 rounded-lg pl-9 pr-10 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#008f5a]/20 focus:border-[#008f5a] min-w-[140px]"
              >
                {statusOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <CheckCircle2 className="w-4 h-4 text-slate-400" />
              </div>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50/50">
                <th className="py-3 px-6 text-xs font-semibold text-slate-500 w-16">#</th>
                <th className="py-3 px-6 text-xs font-semibold text-slate-500">Representative Name</th>
                <th className="py-3 px-6 text-xs font-semibold text-slate-500">Email</th>
                <th className="py-3 px-6 text-xs font-semibold text-slate-500">Organization</th>
                <th className="py-3 px-6 text-xs font-semibold text-slate-500">User Type</th>
                <th className="py-3 px-6 text-xs font-semibold text-slate-500">Last Active</th>
                <th className="py-3 px-6 text-xs font-semibold text-slate-500">Status</th>
                <th className="py-3 px-6 text-xs font-semibold text-slate-500 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: limit }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-4 px-6"><div className="h-4 bg-slate-100 rounded w-4"></div></td>
                    <td className="py-4 px-6 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 shrink-0"></div>
                      <div className="h-4 bg-slate-100 rounded w-32"></div>
                    </td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-100 rounded w-48"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-100 rounded w-40"></div></td>
                    <td className="py-4 px-6"><div className="h-6 bg-slate-100 rounded w-16"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-100 rounded w-32"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-100 rounded w-20"></div></td>
                    <td className="py-4 px-6 text-right"><div className="h-8 bg-slate-100 rounded w-16 inline-block"></div></td>
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 mb-4">
                      <Search className="w-8 h-8 text-slate-300" />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900">No users found</h3>
                    <p className="text-sm text-slate-500 mt-1">We couldn't find any users matching your criteria.</p>
                  </td>
                </tr>
              ) : (
                users.map((user, idx) => {
                  const sNo = (page - 1) * limit + idx + 1;
                  return (
                    <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="py-4 px-6 text-sm font-medium text-slate-900">{sNo}</td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          {user.profileImage ? (
                            <img src={user.profileImage} alt={user.name} className="w-8 h-8 rounded-full object-cover shadow-sm" />
                          ) : (
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-sm ${getAvatarColor(user.name)}`}>
                              {getInitials(user.name)}
                            </div>
                          )}
                          <span className="text-sm font-semibold text-slate-800">{user.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-sm text-slate-600">{user.email}</td>
                      <td className="py-4 px-6 text-sm font-medium text-slate-700">{user.organizationName}</td>
                      <td className="py-4 px-6">
                        {getRoleBadge(user.role)}
                      </td>
                      <td className="py-4 px-6 text-sm text-slate-600">
                        {new Date(user.lastActive).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}, {new Date(user.lastActive).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-4 px-6">
                        {getStatusBadge(user.status)}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-end gap-2 opacity-100 lg:opacity-60 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => openEditModal(user)}
                            className="p-1.5 text-[#008f5a] hover:bg-[#008f5a]/10 rounded-md transition-colors border border-transparent hover:border-[#008f5a]/20" 
                            title="Edit User"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-md transition-colors border border-transparent hover:border-red-200" 
                            title="Delete User"
                            onClick={() => { setUserToDelete(user); setDeleteModalOpen(true); }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && users.length > 0 && (
          <div className="border-t border-slate-100 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm text-slate-500 font-medium">
              Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of <span className="font-bold text-slate-800">{total}</span> users
            </div>
            <div className="flex items-center gap-1">
              <button 
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
                let pageNum = i + 1;
                // Simple pagination logic for showing current page neighborhood
                if (totalPages > 5 && page > 3) {
                  pageNum = page - 2 + i;
                  if (pageNum > totalPages) return null;
                }
                return (
                  <button 
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`w-9 h-9 rounded-lg text-sm font-semibold transition-colors ${
                      page === pageNum 
                      ? 'bg-[#008f5a] text-white shadow-sm' 
                      : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              
              {totalPages > 5 && page < totalPages - 2 && (
                <span className="w-9 h-9 flex items-center justify-center text-slate-400">...</span>
              )}
              
              {totalPages > 5 && page < totalPages - 2 && (
                <button 
                  onClick={() => setPage(totalPages)}
                  className="w-9 h-9 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  {totalPages}
                </button>
              )}

              <button 
                disabled={page === totalPages || total === 0}
                onClick={() => setPage(p => p + 1)}
                className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">Delete User Account</h2>
              <p className="text-sm text-slate-500 mb-6">
                Are you sure you want to permanently delete <span className="font-semibold text-slate-800">{userToDelete.name}</span>? 
                Their account and all associated organization data, problem statements, and applications will be permanently erased. This action cannot be reversed.
              </p>
              
              <div className="flex items-center justify-end gap-3">
                <button 
                  onClick={() => { setDeleteModalOpen(false); setUserToDelete(null); }}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDelete}
                  className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm transition-colors"
                >
                  Permanently Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Edit User Modal */}
      {editModalOpen && userToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/50">
              <h2 className="text-lg font-bold text-slate-900">Edit User Details</h2>
              <button 
                onClick={() => { setEditModalOpen(false); setUserToEdit(null); }}
                className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleEditSubmit} className="p-6 flex flex-col gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Representative Name</label>
                <input 
                  type="text"
                  required
                  value={editForm.name}
                  onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#008f5a]/20 focus:border-[#008f5a] transition-all"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Email Address</label>
                <input 
                  type="email"
                  required
                  value={editForm.email}
                  onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#008f5a]/20 focus:border-[#008f5a] transition-all"
                />
              </div>
              
              {userToEdit.role !== 'ADMIN' && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Organization Name</label>
                  <input 
                    type="text"
                    required
                    value={editForm.organizationName}
                    onChange={e => setEditForm({ ...editForm, organizationName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#008f5a]/20 focus:border-[#008f5a] transition-all"
                  />
                </div>
              )}
              
              <div className="flex items-center justify-end gap-3 mt-2">
                <button 
                  type="button"
                  onClick={() => { setEditModalOpen(false); setUserToEdit(null); }}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#008f5a] hover:bg-[#007a4d] rounded-lg shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Inline UsersIcon to save imports
function UsersIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}
