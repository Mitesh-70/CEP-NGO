"use client";

import { useState, useEffect } from "react";
import {
  Plus, ChevronRight, CheckCircle2, Trash2, Leaf, Droplet, GraduationCap,
  Trees, Heart, BookOpen, Filter, ChevronDown, Search, Users, Clock,
  X, Send, Pencil,
} from "lucide-react";
import type { ProblemStatement } from "../_shared/types";

type ProblemStatementWithStatus = ProblemStatement & {
  approvalStatus?: string;
  pendingUpdate?: any;
};

export default function ProblemStatementPage() {
  const [problems, setProblems] = useState<ProblemStatementWithStatus[]>([]);
  const [psLoading, setPsLoading] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Environment");
  const [newLocation, setNewLocation] = useState("Pune City");
  const [newDuration, setNewDuration] = useState("3 Months");
  const [newStudents, setNewStudents] = useState("10 - 15");
  const [newDesc, setNewDesc] = useState("");
  const [newFaculty, setNewFaculty] = useState("1");
  const [newSkills, setNewSkills] = useState("");
  const [newObjective, setNewObjective] = useState("");
  const [newMode, setNewMode] = useState("Offline");
  const [newDeadline, setNewDeadline] = useState("");
  const [newStartDate, setNewStartDate] = useState("");
  const [newBudget, setNewBudget] = useState("");
  const [newReach, setNewReach] = useState("");
  const [newImage, setNewImage] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedProblem, setSelectedProblem] = useState<ProblemStatement | null>(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editId, setEditId] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("Environment");
  const [editLocation, setEditLocation] = useState("Pune City");
  const [editDuration, setEditDuration] = useState("3 Months");
  const [editStudents, setEditStudents] = useState("10 - 15");
  const [editDesc, setEditDesc] = useState("");
  const [editFaculty, setEditFaculty] = useState("1");
  const [editSkills, setEditSkills] = useState("");
  const [editObjective, setEditObjective] = useState("");
  const [editMode, setEditMode] = useState("Offline");
  const [editDeadline, setEditDeadline] = useState("");
  const [editStartDate, setEditStartDate] = useState("");
  const [editBudget, setEditBudget] = useState("");
  const [editReach, setEditReach] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editStatus, setEditStatus] = useState<ProblemStatement["status"]>("OPEN");

  const [psSearchQuery, setPsSearchQuery] = useState("");
  const [psFilter, setPsFilter] = useState<"ALL" | "OPEN" | "UNDER_REVIEW" | "ASSIGNED" | "COMPLETED">("ALL");
  const [psFilterOpen, setPsFilterOpen] = useState(false);
  const [psSort, setPsSort] = useState("LATEST");
  const [psSortOpen, setPsSortOpen] = useState(false);
  const [psPage, setPsPage] = useState(1);

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>, setter: (v: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    try {
      const { auth } = await import("@/lib/api");
      const res = await auth.uploadRegisterLogo(file);
      if (res.success && res.logoUrl) {
        setter(res.logoUrl);
      }
    } catch (err) {
      alert("Failed to upload image.");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const loadProblems = async () => {
    setPsLoading(true);
    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      const data = await psApi.getMyOwn();
      setProblems(
        data.map((ps) => ({
          id: ps.id,
          title: ps.title,
          category: ps.category,
          location: ps.location,
          duration: ps.duration,
          studentsRequired: ps.studentsRequired,
          facultyRequired: ps.facultyRequired,
          status: ps.status as ProblemStatement["status"],
          approvalStatus: ps.approvalStatus,
          pendingUpdate: ps.pendingUpdate,
          description: ps.description,
          datePosted: new Date(ps.datePosted).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
          applicationsCount: ps.applicationsCount,
          extraFields: ps.extraFields || {},
        }))
      );
    } catch (err) {
      console.error("Failed to load problem statements", err);
    } finally {
      setPsLoading(false);
    }
  };

  useEffect(() => {
    loadProblems();
  }, []);

  const handleCreatePS = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDesc) return;

    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      await psApi.create({
        title: newTitle,
        category: newCategory,
        location: newLocation,
        duration: newDuration,
        studentsRequired: newStudents,
        facultyRequired: newFaculty,
        description: newDesc,
        extraFields: {
          objective: newObjective,
          skillsRequired: newSkills,
          mode: newMode,
          applicationDeadline: newDeadline,
          expectedStartDate: newStartDate,
          budget: newBudget,
          projectReach: newReach,
          image: newImage,
        },
      });

      setNewTitle("");
      setNewCategory("Environment");
      setNewLocation("Pune City");
      setNewDuration("3 Months");
      setNewStudents("10 - 15");
      setNewDesc("");
      setNewFaculty("1");
      setNewSkills("");
      setNewObjective("");
      setNewMode("Offline");
      setNewDeadline("");
      setNewStartDate("");
      setNewBudget("");
      setNewReach("");
      setNewImage("");
      setShowCreateModal(false);
      await loadProblems();
    } catch (err) {
      alert("Failed to create problem statement. Please try again.");
    }
  };

  const handleUpdatePS = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editId || !editTitle || !editDesc) return;

    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      const updated = await psApi.update(editId, {
        title: editTitle,
        category: editCategory,
        location: editLocation,
        duration: editDuration,
        studentsRequired: editStudents,
        facultyRequired: editFaculty,
        description: editDesc,
        status: editStatus,
        extraFields: {
          objective: editObjective,
          skillsRequired: editSkills,
          mode: editMode,
          applicationDeadline: editDeadline,
          expectedStartDate: editStartDate,
          budget: editBudget,
          projectReach: editReach,
          image: editImage,
        },
      });

      // The backend returns { success, message, data (pendingUpdate) } because edits require admin approval.
      // So we don't apply the changes directly to the local state.
      setShowEditModal(false);
      alert(updated.message || 'Your changes are pending admin approval.');
      // Refresh the list to get any status updates (e.g., if there's a pending flag we can display)
      loadProblems();
      // We do not update selectedProblem immediately because changes require admin approval.
    } catch (err) {
      alert("Failed to update problem statement. Please try again.");
    }
  };

  const openEditModal = (ps: ProblemStatement) => {
    setEditId(ps.id);
    setEditTitle(ps.title);
    setEditCategory(ps.category);
    setEditLocation(ps.location);
    setEditDuration(ps.duration || "3 Months");
    setEditStudents(ps.studentsRequired || "10 - 15");
    setEditDesc(ps.description);
    setEditFaculty(ps.facultyRequired || "1");
    setEditSkills(ps.extraFields?.skillsRequired || "");
    setEditObjective(ps.extraFields?.objective || "");
    setEditMode(ps.extraFields?.mode || "Offline");
    setEditDeadline(ps.extraFields?.applicationDeadline || "");
    setEditStartDate(ps.extraFields?.expectedStartDate || "");
    setEditBudget(ps.extraFields?.budget || "");
    setEditReach(ps.extraFields?.projectReach || "");
    setEditImage(ps.extraFields?.image || "");
    setEditStatus(ps.status);
    setShowEditModal(true);
  };

  const handleDeleteProblem = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this problem statement?")) return;
    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      await psApi.delete(id);
      setProblems(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      alert("Failed to delete problem statement.");
    }
  };

  const handleReopenProblem = async (id: string) => {
    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      const updated = await psApi.reopen(id);
      setProblems(prev => prev.map(p => p.id === id ? { ...p, status: updated.status as ProblemStatement["status"] } : p));
    } catch (err) {
      alert("Failed to reopen problem statement.");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-150 text-left">
      <div>
        <h2 className="text-3xl font-extrabold text-gray-900">Problem Statements</h2>
        <p className="text-sm text-gray-400 font-semibold mt-1.5">
          Manage and track the problem statements posted by your organization.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          onClick={() => setShowCreateModal(true)}
          className="bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/20 hover:from-emerald-50/70 hover:to-emerald-50/30 transition-all duration-300 border border-slate-100 p-6 rounded-2xl flex items-center justify-between shadow-xs cursor-pointer group"
        >
          <div className="flex items-center gap-5">
            <div className="h-14 w-14 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 transition group-hover:scale-105 shrink-0 select-none">
              <Plus className="h-6.5 w-6.5" />
            </div>
            <div>
              <h4 className="font-extrabold text-gray-900 text-lg group-hover:text-emerald-700 transition">Create New Problem Statement</h4>
              <p className="text-xs text-gray-400 font-bold mt-1">Post a new problem statement.</p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-gray-400 group-hover:translate-x-0.5 transition" />
        </div>

        <div
          onClick={() => { setPsFilter("COMPLETED"); }}
          className="bg-gradient-to-br from-amber-50/50 via-white to-amber-50/20 hover:from-amber-50/70 hover:to-amber-50/30 transition-all duration-300 border border-slate-100 p-6 rounded-2xl flex items-center justify-between shadow-xs cursor-pointer group"
        >
          <div className="flex items-center gap-5">
            <div className="h-14 w-14 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 transition group-hover:scale-105 shrink-0 select-none">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-gray-900 text-lg group-hover:text-amber-700 transition">Completed Problem Statements</h4>
              <p className="text-xs text-gray-400 font-bold mt-1">View completed problem statements.</p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-gray-400 group-hover:translate-x-0.5 transition" />
        </div>
      </div>

      <div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-150 pb-0.5">
          <div className="border-b-2 border-green-700 pb-3 -mb-0.5 shrink-0 flex items-center gap-3">
            <span className="font-extrabold text-gray-900 text-[16px] tracking-tight">
              {psFilter === "ALL" ? "All Problem Statements" :
               psFilter === "COMPLETED" ? "Completed Problem Statements" :
               psFilter === "ASSIGNED" ? "Assigned Problem Statements" :
               psFilter === "OPEN" ? "Open Problem Statements" :
               "Under Review Statements"}
            </span>
            {psFilter !== "ALL" && (
              <button onClick={() => setPsFilter("ALL")} className="text-xs font-extrabold text-white bg-green-700 hover:bg-green-800 px-3.5 py-1.5 rounded-xl transition cursor-pointer select-none shadow-3xs flex items-center gap-1.5">
                Clear Filter
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pb-2 md:pb-0">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={psSearchQuery}
                onChange={e => setPsSearchQuery(e.target.value)}
                placeholder="Search problem statements..."
                className="rounded-xl border border-slate-200 bg-white py-2 pl-9.5 pr-4 text-xs font-semibold text-gray-700 outline-none transition focus:border-green-700 focus:ring-1 focus:ring-green-100 placeholder-slate-400 w-48 sm:w-56"
              />
            </div>

            <div className="relative">
              <button
                onClick={() => { setPsFilterOpen(!psFilterOpen); setPsSortOpen(false); }}
                className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs font-bold text-gray-600 hover:bg-slate-50 transition cursor-pointer select-none"
              >
                <Filter className="h-3.5 w-3.5" />
                <span>Filter</span>
                <ChevronDown className="h-3 w-3" />
              </button>

              {psFilterOpen && (
                <div className="absolute right-0 mt-1.5 w-44 bg-white border border-slate-150 rounded-xl shadow-lg py-1.5 z-40 animate-in fade-in slide-in-from-top-1 duration-100">
                  <button onClick={() => { setPsFilter("ALL"); setPsFilterOpen(false); }} className={`w-full text-left px-4 py-2 text-xs font-bold flex items-center gap-2 hover:bg-slate-50 ${psFilter === "ALL" ? "text-green-700 bg-green-50/30" : "text-gray-600"}`}>
                    <span className="h-2.5 w-2.5 rounded-full bg-green-500 border-2 border-white shadow-3xs"></span>
                    All
                  </button>
                  <button onClick={() => { setPsFilter("OPEN"); setPsFilterOpen(false); }} className={`w-full text-left px-4 py-2 text-xs font-bold flex items-center gap-2 hover:bg-slate-50 ${psFilter === "OPEN" ? "text-green-700 bg-green-50/30" : "text-gray-600"}`}>
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-500 border-2 border-white shadow-3xs"></span>
                    Open
                  </button>
                  <button onClick={() => { setPsFilter("UNDER_REVIEW"); setPsFilterOpen(false); }} className={`w-full text-left px-4 py-2 text-xs font-bold flex items-center gap-2 hover:bg-slate-50 ${psFilter === "UNDER_REVIEW" ? "text-green-700 bg-green-50/30" : "text-gray-600"}`}>
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500 border-2 border-white shadow-3xs"></span>
                    Under Review
                  </button>
                  <button onClick={() => { setPsFilter("ASSIGNED"); setPsFilterOpen(false); }} className={`w-full text-left px-4 py-2 text-xs font-bold flex items-center gap-2 hover:bg-slate-50 ${psFilter === "ASSIGNED" ? "text-green-700 bg-green-50/30" : "text-gray-600"}`}>
                    <span className="h-2.5 w-2.5 rounded-full bg-purple-500 border-2 border-white shadow-3xs"></span>
                    Assigned
                  </button>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => { setPsSortOpen(!psSortOpen); setPsFilterOpen(false); }}
                className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs font-bold text-gray-600 hover:bg-slate-50 transition cursor-pointer select-none"
              >
                <span>{psSort === "LATEST" ? "Latest First" : "Oldest First"}</span>
                <ChevronDown className="h-3 w-3" />
              </button>

              {psSortOpen && (
                <div className="absolute right-0 mt-1.5 w-36 bg-white border border-slate-150 rounded-xl shadow-lg py-1.5 z-40 animate-in fade-in slide-in-from-top-1 duration-100">
                  <button onClick={() => { setPsSort("LATEST"); setPsSortOpen(false); }} className={`w-full text-left px-4 py-2 text-xs font-bold hover:bg-slate-50 ${psSort === "LATEST" ? "text-green-700 bg-green-50/30" : "text-gray-600"}`}>
                    Latest First
                  </button>
                  <button onClick={() => { setPsSort("OLDEST"); setPsSortOpen(false); }} className={`w-full text-left px-4 py-2 text-xs font-bold hover:bg-slate-50 ${psSort === "OLDEST" ? "text-green-700 bg-green-50/30" : "text-gray-600"}`}>
                    Oldest First
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {psLoading ? (
        <div className="flex items-center justify-center py-20 text-slate-400 font-semibold">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">Loading problem statements...</span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {(() => {
            let filtered = problems.filter(p => {
              const matchSearch = p.title.toLowerCase().includes(psSearchQuery.toLowerCase()) || p.description.toLowerCase().includes(psSearchQuery.toLowerCase());
              const matchFilter = psFilter === "ALL" || p.status === psFilter;
              return matchSearch && matchFilter;
            });

            if (psSort === "LATEST") {
              filtered = [...filtered].sort((a, b) => new Date(b.datePosted).getTime() - new Date(a.datePosted).getTime());
            } else {
              filtered = [...filtered].sort((a, b) => new Date(a.datePosted).getTime() - new Date(b.datePosted).getTime());
            }

            if (filtered.length === 0) {
              if (psFilter === "COMPLETED") {
                return (
                  <div className="col-span-full flex flex-col items-center justify-center bg-white border border-slate-100 rounded-2xl p-10 text-center shadow-xs min-h-[400px]">
                    <img 
                      src="/images-website/completed_ngo.svg" 
                      alt="No completed problem statements" 
                      className="w-80 max-w-full h-auto mb-6 object-contain"
                    />
                    <h3 className="text-xl font-bold text-gray-900 mb-2 uppercase tracking-wide">Start Your Success Story</h3>
                    <p className="text-sm text-gray-500 font-medium max-w-sm">Every completed problem statement will be added here as you make an impact.</p>
                  </div>
                );
              } else if (psFilter === "ASSIGNED") {
                return (
                  <div className="col-span-full flex flex-col items-center justify-center bg-white border border-slate-100 rounded-2xl p-10 text-center shadow-xs min-h-[400px]">
                    <img 
                      src="/images-website/assigned_ps_ngo.svg" 
                      alt="No assigned problem statements" 
                      className="w-80 max-w-full h-auto mb-6 object-contain"
                    />
                    <h3 className="text-xl font-bold text-gray-900 mb-2 uppercase tracking-wide">No Assigned Projects Yet</h3>
                    <p className="text-sm text-gray-500 font-medium max-w-sm">Once you assign any problem statement to a team, it will appear here.</p>
                  </div>
                );
              } else if (psFilter === "UNDER_REVIEW") {
                return (
                  <div className="col-span-full flex flex-col items-center justify-center bg-white border border-slate-100 rounded-2xl p-10 text-center shadow-xs min-h-[400px]">
                    <img 
                      src="/images-website/review_ngo_ps.svg" 
                      alt="No problem statements under review" 
                      className="w-80 max-w-full h-auto mb-6 object-contain"
                    />
                    <h3 className="text-xl font-bold text-gray-900 mb-2 uppercase tracking-wide">Awaiting Applications</h3>
                    <p className="text-sm text-gray-500 font-medium max-w-sm">Once your problem statements receive applications from colleges, they'll appear here for your review.</p>
                  </div>
                );
              }
              return (
                <div className="col-span-full py-16 text-center text-gray-400 font-semibold bg-white border border-dashed border-slate-200 rounded-2xl">
                  No problem statements match your filters.
                </div>
              );
            }

            return filtered.map(ps => {
              let IconComp = Leaf;
              let iconBg = "bg-green-50 text-green-700";
              const titleL = ps.title.toLowerCase();
              if (titleL.includes("water")) { IconComp = Droplet; iconBg = "bg-blue-50 text-blue-600"; }
              else if (titleL.includes("digital") || titleL.includes("literacy")) { IconComp = GraduationCap; iconBg = "bg-purple-50 text-purple-600"; }
              else if (titleL.includes("tree") || titleL.includes("plantation")) { IconComp = Trees; iconBg = "bg-amber-50 text-amber-600"; }
              else if (titleL.includes("health") || titleL.includes("mental")) { IconComp = Heart; iconBg = "bg-teal-50 text-teal-600"; }
              else if (titleL.includes("library") || titleL.includes("community")) { IconComp = BookOpen; iconBg = "bg-rose-50 text-rose-600"; }

              return (
                <div
                  key={ps.id}
                  onClick={() => { setSelectedProblem(ps); setShowDetailModal(true); }}
                  className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:shadow-md hover:border-slate-150 hover:scale-[1.01] transition-all duration-300 cursor-pointer"
                >
                  <div>
                    <div className="flex gap-4 items-start mb-4">
                      <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 select-none ${iconBg}`}>
                        <IconComp className="h-5.5 w-5.5" />
                      </div>
                      <div className="leading-snug min-w-0">
                        <h4 className="font-extrabold text-gray-900 text-[17px] leading-snug group-hover:text-green-700 transition truncate max-w-[210px]" title={ps.title}>
                          {ps.title}
                        </h4>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          <span className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold uppercase tracking-wide ${
                            ps.status === "OPEN" ? "bg-green-50 text-green-700 border border-green-100" :
                            ps.status === "UNDER_REVIEW" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                            ps.status === "ASSIGNED" ? "bg-purple-50 text-purple-700 border border-purple-100" :
                            "bg-slate-50 text-slate-700"
                          }`}>
                            {ps.status === "UNDER_REVIEW" ? "Under Review" : ps.status.toLowerCase()}
                          </span>
                          {(ps.approvalStatus === 'REJECTED' || ps.pendingUpdate?.status === 'REJECTED') && (
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-extrabold uppercase tracking-wide bg-red-50 text-red-700 border border-red-100">
                              Rejected Update
                            </span>
                          )}
                          <span className="text-[11px] text-gray-400 font-bold flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {ps.datePosted}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-slate-500 font-semibold leading-relaxed mb-6">{ps.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3.5 border-t border-slate-50 text-sm text-gray-400 font-bold mt-auto select-none" onClick={(e) => e.stopPropagation()}>
                    <span className="flex items-center gap-1.5 text-slate-700 font-bold">
                      <Users className="h-4.5 w-4.5 text-gray-400" />
                      Applications: <span className="text-green-700 font-extrabold text-[15px]">{ps.applicationsCount}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      {ps.status === "ASSIGNED" && (
                        <button onClick={(e) => { e.stopPropagation(); handleReopenProblem(ps.id); }} className="text-xs font-extrabold text-white bg-green-700 hover:bg-green-800 px-3 py-1.5 rounded-xl transition shadow-3xs cursor-pointer select-none" title="Reopen Problem Statement">
                          Reopen
                        </button>
                      )}
                      <button onClick={(e) => { e.stopPropagation(); handleDeleteProblem(ps.id); }} className="text-slate-400 hover:text-red-500 p-1.5 rounded transition cursor-pointer" title="Delete Statement">
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            });
          })()}
        </div>
      )}

      <div className="flex items-center justify-center gap-1.5 pt-4 select-none">
        <button onClick={() => setPsPage(1)} className="h-8.5 w-8.5 rounded-lg border border-slate-100 text-gray-400 flex items-center justify-center hover:bg-slate-50 transition cursor-pointer text-sm font-semibold">&lt;</button>
        <button onClick={() => setPsPage(1)} className={`h-8.5 w-8.5 rounded-lg text-sm font-extrabold flex items-center justify-center transition cursor-pointer ${psPage === 1 ? "bg-green-700 text-white shadow-3xs" : "border border-slate-100 text-gray-600 hover:bg-slate-50"}`}>1</button>
        <button onClick={() => setPsPage(2)} className={`h-8.5 w-8.5 rounded-lg text-sm font-extrabold flex items-center justify-center transition cursor-pointer ${psPage === 2 ? "bg-green-700 text-white shadow-3xs" : "border border-slate-100 text-gray-600 hover:bg-slate-50"}`}>2</button>
        <button onClick={() => setPsPage(3)} className={`h-8.5 w-8.5 rounded-lg text-sm font-extrabold flex items-center justify-center transition cursor-pointer ${psPage === 3 ? "bg-green-700 text-white shadow-3xs" : "border border-slate-100 text-gray-600 hover:bg-slate-50"}`}>3</button>
        <button onClick={() => setPsPage(1)} className="h-8.5 w-8.5 rounded-lg border border-slate-100 text-gray-400 flex items-center justify-center hover:bg-slate-50 transition cursor-pointer text-sm font-semibold">&gt;</button>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={() => setShowCreateModal(false)}></div>
          <div className="relative w-full max-w-[700px] bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 md:p-8 z-10 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowCreateModal(false)} className="absolute top-6 right-6 h-8 w-8 text-gray-400 hover:text-gray-600 flex items-center justify-center rounded-lg border border-slate-100 hover:bg-slate-50 transition cursor-pointer animate-fade-in">
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <CheckCircle2 className="h-5.5 w-5.5 text-green-700" />
              Post a New Problem Statement
            </h3>
            <form onSubmit={handleCreatePS} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Project Title</label>
                  <input type="text" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g. Clean Energy Audits" className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] focus:ring-4 focus:ring-green-700/5 transition-all text-slate-800 bg-white placeholder-slate-400" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Category (Type)</label>
                  <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white">
                    <option>Environment</option><option>Education</option><option>Health</option><option>Women Empowerment</option><option>Rural Development</option><option>Water</option><option>Others</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Location</label>
                  <input type="text" required value={newLocation} onChange={(e) => setNewLocation(e.target.value)} placeholder="e.g. Pune Rural" className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Mode</label>
                  <select value={newMode} onChange={(e) => setNewMode(e.target.value)} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white">
                    <option>Offline</option><option>Online</option><option>Hybrid</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Duration</label>
                  <input type="text" required value={newDuration} onChange={(e) => setNewDuration(e.target.value)} placeholder="e.g. 3 Months" className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Students Req.</label>
                  <input type="text" required value={newStudents} onChange={(e) => setNewStudents(e.target.value)} placeholder="e.g. 10 - 15" className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Faculty Req.</label>
                  <input type="text" required value={newFaculty} onChange={(e) => setNewFaculty(e.target.value)} placeholder="e.g. 1 - 2" className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Expected Start Date</label>
                  <input type="date" required value={newStartDate} onChange={(e) => setNewStartDate(e.target.value)} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Application Deadline</label>
                  <input type="date" required value={newDeadline} onChange={(e) => setNewDeadline(e.target.value)} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Skills Required</label>
                  <input type="text" value={newSkills} onChange={(e) => setNewSkills(e.target.value)} placeholder="e.g. Python, SQL" className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Budget</label>
                  <input type="text" value={newBudget} onChange={(e) => setNewBudget(e.target.value)} placeholder="e.g. ₹50,000" className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Project Reach</label>
                  <input type="text" value={newReach} onChange={(e) => setNewReach(e.target.value)} placeholder="e.g. 5 Villages" className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Objective</label>
                <input type="text" required value={newObjective} onChange={(e) => setNewObjective(e.target.value)} placeholder="e.g. Build community libraries to promote reading..." className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Detailed Description</label>
                <textarea required value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Explain the project objective, key deliverables, and context..." rows={3} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] resize-none text-slate-800 bg-white placeholder-slate-400" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Cover Image (Optional)</label>
                <div className="flex items-center gap-4">
                  {newImage && (
                    <img src={newImage} alt="Cover Preview" className="h-16 w-16 object-cover rounded-xl border border-slate-200" />
                  )}
                  <div className="flex-1">
                    <input type="file" accept="image/*" onChange={(e) => handleUploadCover(e, setNewImage)} disabled={isUploadingImage} className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100 transition disabled:opacity-50" />
                    {isUploadingImage && <p className="text-xs text-green-600 mt-1">Uploading...</p>}
                  </div>
                </div>
              </div>
              <div className="flex gap-4 pt-4 justify-end">
                <button type="button" onClick={() => setShowCreateModal(false)} className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-sm cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-[#15803D] hover:bg-[#116932] text-white font-semibold rounded-xl text-sm cursor-pointer flex items-center gap-1.5">
                  <Send className="h-4.5 w-4.5" /> Publish Statement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedProblem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={() => setShowDetailModal(false)}></div>
          <div className="relative w-full max-w-[650px] bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 md:p-8 z-10 max-h-[90vh] overflow-y-auto text-left">
            <button onClick={() => setShowDetailModal(false)} className="absolute top-6 right-6 h-8 w-8 text-gray-400 hover:text-gray-600 flex items-center justify-center rounded-lg border border-slate-100 hover:bg-slate-50 transition cursor-pointer">
              <X className="h-4 w-4" />
            </button>
            <div className="mb-6">
              <span className={`px-2.5 py-1 rounded-md text-xs font-extrabold uppercase tracking-wide inline-block mb-3 ${
                selectedProblem.status === "OPEN" ? "bg-green-50 text-green-700 border border-green-100" :
                selectedProblem.status === "UNDER_REVIEW" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                selectedProblem.status === "ASSIGNED" ? "bg-purple-50 text-purple-700 border border-purple-100" :
                "bg-slate-50 text-slate-700"
              }`}>
                {selectedProblem.status === "UNDER_REVIEW" ? "Under Review" : selectedProblem.status.toLowerCase()}
              </span>
              {(selectedProblem.approvalStatus === 'REJECTED' || selectedProblem.pendingUpdate?.status === 'REJECTED') && (
                <span className="px-2.5 py-1 rounded-md text-xs font-extrabold uppercase tracking-wide inline-block mb-3 ml-2 bg-red-50 text-red-700 border border-red-100">
                  Rejected Update
                </span>
              )}
              <h3 className="text-2xl font-bold text-gray-900 leading-snug">{selectedProblem.title}</h3>
              <p className="text-xs text-gray-400 font-bold mt-1">Posted on {selectedProblem.datePosted}</p>
            </div>
            <div className="border-t border-slate-100 pt-5 space-y-6">
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Project Objective</span>
                <p className="text-sm text-slate-800 font-semibold leading-relaxed">{selectedProblem.extraFields?.objective || "N/A"}</p>
              </div>
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Description</span>
                <p className="text-sm text-slate-600 font-semibold leading-relaxed">{selectedProblem.description}</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-5 gap-x-4 border-t border-slate-100 pt-5 text-sm">
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Category</span>
                  <span className="font-semibold text-slate-800">{selectedProblem.category}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Location</span>
                  <span className="font-semibold text-slate-800">{selectedProblem.location}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Mode</span>
                  <span className="font-semibold text-slate-800">{selectedProblem.extraFields?.mode || "Offline"}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Duration</span>
                  <span className="font-semibold text-slate-800">{selectedProblem.duration || "N/A"}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Students Needed</span>
                  <span className="font-semibold text-slate-800">{selectedProblem.studentsRequired || "N/A"}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Faculty Needed</span>
                  <span className="font-semibold text-slate-800">{selectedProblem.facultyRequired || "1"}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Expected Start</span>
                  <span className="font-semibold text-slate-800">
                    {selectedProblem.extraFields?.expectedStartDate ? new Date(selectedProblem.extraFields.expectedStartDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "N/A"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">App. Deadline</span>
                  <span className="font-semibold text-slate-800">
                    {selectedProblem.extraFields?.applicationDeadline ? new Date(selectedProblem.extraFields.applicationDeadline).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "N/A"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Reach</span>
                  <span className="font-semibold text-slate-800">{selectedProblem.extraFields?.projectReach || "N/A"}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Budget</span>
                  <span className="font-semibold text-slate-800">{selectedProblem.extraFields?.budget || "N/A"}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Skills Required</span>
                  <span className="font-semibold text-slate-800 truncate max-w-[160px] block" title={selectedProblem.extraFields?.skillsRequired}>{selectedProblem.extraFields?.skillsRequired || "N/A"}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Live Applications</span>
                  <span className="font-semibold text-green-700">{selectedProblem.applicationsCount}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-8 pt-5 border-t border-slate-100 justify-end">
              <button type="button" onClick={() => { setShowDetailModal(false); openEditModal(selectedProblem); }} className="px-5 py-2.5 bg-[#15803D] hover:bg-[#116932] text-white font-semibold rounded-xl text-sm cursor-pointer flex items-center gap-1.5">
                <Pencil className="h-4 w-4" /> Edit Statement
              </button>
              <button type="button" onClick={() => setShowDetailModal(false)} className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-sm cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={() => setShowEditModal(false)}></div>
          <div className="relative w-full max-w-[700px] bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 md:p-8 z-10 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowEditModal(false)} className="absolute top-6 right-6 h-8 w-8 text-gray-400 hover:text-gray-600 flex items-center justify-center rounded-lg border border-slate-100 hover:bg-slate-50 transition cursor-pointer">
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Pencil className="h-5.5 w-5.5 text-green-700" />
              Edit Problem Statement Details
            </h3>
            <form onSubmit={handleUpdatePS} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Project Title</label>
                  <input type="text" required value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] focus:ring-4 focus:ring-green-700/5 transition-all text-slate-800 bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Category</label>
                  <select value={editCategory} onChange={(e) => setEditCategory(e.target.value)} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white">
                    <option>Environment</option><option>Education</option><option>Health</option><option>Women Empowerment</option><option>Rural Development</option><option>Water</option><option>Others</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Location</label>
                  <input type="text" required value={editLocation} onChange={(e) => setEditLocation(e.target.value)} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Mode</label>
                  <select value={editMode} onChange={(e) => setEditMode(e.target.value)} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white">
                    <option>Offline</option><option>Online</option><option>Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Availability Status</label>
                  <select value={editStatus} onChange={(e) => setEditStatus(e.target.value as ProblemStatement["status"])} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white">
                    <option value="OPEN">Open</option><option value="UNDER_REVIEW">Under Review</option><option value="ASSIGNED">Assigned</option><option value="COMPLETED">Completed</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Duration</label>
                  <input type="text" required value={editDuration} onChange={(e) => setEditDuration(e.target.value)} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Students Req.</label>
                  <input type="text" required value={editStudents} onChange={(e) => setEditStudents(e.target.value)} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Faculty Req.</label>
                  <input type="text" required value={editFaculty} onChange={(e) => setEditFaculty(e.target.value)} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Expected Start Date</label>
                  <input type="date" required value={editStartDate} onChange={(e) => setEditStartDate(e.target.value)} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Application Deadline</label>
                  <input type="date" required value={editDeadline} onChange={(e) => setEditDeadline(e.target.value)} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Skills Required</label>
                  <input type="text" value={editSkills} onChange={(e) => setEditSkills(e.target.value)} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Budget</label>
                  <input type="text" value={editBudget} onChange={(e) => setEditBudget(e.target.value)} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Project Reach</label>
                  <input type="text" value={editReach} onChange={(e) => setEditReach(e.target.value)} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Objective</label>
                <input type="text" required value={editObjective} onChange={(e) => setEditObjective(e.target.value)} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Detailed Description</label>
                <textarea required value={editDesc} onChange={(e) => setEditDesc(e.target.value)} rows={3} className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] resize-none text-slate-800 bg-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Cover Image (Optional)</label>
                <div className="flex items-center gap-4">
                  {editImage && (
                    <img src={editImage} alt="Cover Preview" className="h-16 w-16 object-cover rounded-xl border border-slate-200" />
                  )}
                  <div className="flex-1">
                    <input type="file" accept="image/*" onChange={(e) => handleUploadCover(e, setEditImage)} disabled={isUploadingImage} className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100 transition disabled:opacity-50" />
                    {isUploadingImage && <p className="text-xs text-green-600 mt-1">Uploading...</p>}
                  </div>
                </div>
              </div>
              <div className="flex gap-4 pt-4 justify-end">
                <button type="button" onClick={() => setShowEditModal(false)} className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-sm cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-[#15803D] hover:bg-[#116932] text-white font-semibold rounded-xl text-sm cursor-pointer flex items-center gap-1.5">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}