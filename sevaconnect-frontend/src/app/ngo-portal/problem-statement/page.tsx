"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  ChevronRight,
  CheckCircle2,
  Trash2,
  Leaf,
  Droplet,
  GraduationCap,
  Trees,
  Heart,
  BookOpen,
  Filter,
  ChevronDown,
  Search,
  Users,
  Clock,
  X,
  Send,
  Pencil,
  MapPin,
} from "lucide-react";
import type { ProblemStatement } from "../_shared/types";

const CheckCircle = CheckCircle2;

type ProblemStatementWithStatus = ProblemStatement & {
  approvalStatus?: string;
  pendingUpdate?: any;
};

import { getCachedNgoProblemStatementsSync } from "@/lib/api";

function CardImage({
  src,
  alt,
  icon: Icon,
  fallbackBg,
}: {
  src: string;
  alt: string;
  icon: any;
  fallbackBg: string;
}) {
  const [error, setError] = useState(false);
  return error || !src ? (
    <div
      className={`relative flex h-full w-full items-center justify-center bg-gradient-to-br ${fallbackBg}`}
    >
      <Icon className="h-10 w-10 text-white/95" />
    </div>
  ) : (
    <img
      src={src}
      alt={alt}
      onError={() => setError(true)}
      className="h-full w-full object-cover"
    />
  );
}

const categoryStyles: Record<string, string> = {
  Environment: "bg-green-50 text-green-700",
  Education: "bg-orange-50 text-orange-600",
  Health: "bg-red-50 text-red-600",
  "Women Empowerment": "bg-purple-50 text-purple-600",
};

const categoryIcons: Record<string, any> = {
  Environment: Droplet,
  Education: GraduationCap,
  Health: Heart,
  "Women Empowerment": Users,
  "Rural Development": Trees,
  Water: Droplet,
  Others: BookOpen,
};

const categoryBgs: Record<string, string> = {
  Environment: "from-sky-400 to-blue-600",
  Education: "from-orange-300 to-amber-500",
  Health: "from-rose-400 to-red-500",
  "Women Empowerment": "from-fuchsia-400 to-purple-600",
  "Rural Development": "from-lime-400 to-green-600",
  Water: "from-sky-400 to-blue-600",
  Others: "from-amber-300 to-orange-500",
};

export default function ProblemStatementPage() {
  const cached = getCachedNgoProblemStatementsSync();
  const initProblems = cached ? cached.map((ps: any) => ({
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
    datePosted: new Date(ps.datePosted).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    applicationsCount: ps.applicationsCount,
    extraFields: ps.extraFields || {},
  })) : [];

  const [problems, setProblems] = useState<ProblemStatementWithStatus[]>(initProblems);
  const [psLoading, setPsLoading] = useState(!cached);

  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const handleUploadCover = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (v: string) => void,
  ) => {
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

  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedProblem, setSelectedProblem] =
    useState<ProblemStatement | null>(null);

  const [isLoadingApplicants, setIsLoadingApplicants] = useState(false);
  const [applicants, setApplicants] = useState<any[]>([]);
  const [reviewMessage, setReviewMessage] = useState<{
    id: string;
    message: string;
  } | null>(null);
  const [isApproving, setIsApproving] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"APPLICATIONS" | "ASSIGNED">(
    "APPLICATIONS",
  );

  useEffect(() => {
    if (showDetailModal && selectedProblem) {
      const fetchApps = async () => {
        setIsLoadingApplicants(true);
        try {
          const { problemStatements: psApi } = await import("@/lib/api");
          const apps = await psApi.getApplications(selectedProblem.id);
          setApplicants(apps);
        } catch (err) {
          console.error("Failed to fetch applications", err);
        } finally {
          setIsLoadingApplicants(false);
        }
      };
      fetchApps();
    } else {
      setApplicants([]);
      setReviewMessage(null);
    }
  }, [showDetailModal, selectedProblem]);

  const router = useRouter();

  const [psSearchQuery, setPsSearchQuery] = useState("");
  const [psFilter, setPsFilter] = useState<
    "ALL" | "OPEN" | "UNDER_REVIEW" | "ASSIGNED" | "COMPLETED"
  >("ALL");
  const [psFilterOpen, setPsFilterOpen] = useState(false);
  const [psSort, setPsSort] = useState("LATEST");
  const [psSortOpen, setPsSortOpen] = useState(false);
  const sortDropdownRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
        setPsSortOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside, true);
    document.addEventListener("touchstart", handleClickOutside, true);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside, true);
      document.removeEventListener("touchstart", handleClickOutside, true);
    };
  }, []);

  const [psPage, setPsPage] = useState(1);

  const [ngoName, setNgoName] = useState("");

  const [approveApplicationItem, setApproveApplicationItem] = useState<any | null>(null);
  const [isApprovingApplication, setIsApprovingApplication] = useState(false);

  const confirmApproveApplication = async () => {
    if (!selectedProblem || !approveApplicationItem) return;

    setIsApprovingApplication(true);
    setIsApproving(approveApplicationItem.id);
    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      await psApi.approveApplication(selectedProblem.id, approveApplicationItem.id);

      // Update local state
      setApplicants((prev) =>
        prev.map((a) => (a.id === approveApplicationItem.id ? { ...a, status: "ASSIGNED" } : a)),
      );
      setSelectedProblem((prev) =>
        prev ? { ...prev, status: "ASSIGNED" } : null,
      );
      setProblems((prev) =>
        prev.map((p) =>
          p.id === selectedProblem.id ? { ...p, status: "ASSIGNED" } : p,
        ),
      );

      setReviewMessage(null);
      setApproveApplicationItem(null);
    } catch (err: any) {
      alert(err?.message || "Failed to approve application. Please try again.");
    } finally {
      setIsApproving(null);
      setIsApprovingApplication(false);
    }
  };

  const handleAssignProblem = async (psId: string) => {
    if (!window.confirm("Are you sure you want to mark this problem statement as Assigned? This will stop further applications.")) return;
    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      await psApi.assign(psId);
      setProblems((prev) => prev.map((p) => (p.id === psId ? { ...p, status: "ASSIGNED" } : p)));
      if (selectedProblem?.id === psId) {
        setSelectedProblem({ ...selectedProblem, status: "ASSIGNED" });
      }
    } catch (err) {
      alert("Failed to mark as assigned.");
    }
  };

  const loadProblems = async () => {
    setPsLoading(true);
    try {
      const { problemStatements: psApi, auth } = await import("@/lib/api");
      const data = await psApi.getMyOwn();
      const meResponse = await auth.me();
      if (meResponse && meResponse.name) {
        setNgoName(meResponse.name);
      }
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
          datePosted: new Date(ps.datePosted).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          applicationsCount: ps.applicationsCount,
          extraFields: ps.extraFields || {},
        })),
      );
    } catch (err) {
      console.error("Failed to load problem statements", err);
    } finally {
      setPsLoading(false);
    }
  };

  useEffect(() => {
    if (!cached) {
      loadProblems();
    } else {
      import("@/lib/api").then(({ auth }) => {
        auth.me().then(res => {
          if (res && res.name) setNgoName(res.name);
        }).catch(() => {});
      });
    }
  }, []);

  const [deleteModalItem, setDeleteModalItem] = useState<ProblemStatementWithStatus | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const confirmDeleteProblem = async () => {
    if (!deleteModalItem) return;
    setIsDeleting(true);
    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      await psApi.delete(deleteModalItem.id);
      setProblems((prev) => prev.filter((p) => p.id !== deleteModalItem.id));
      setDeleteModalItem(null);
    } catch (err: any) {
      alert(err?.message || "Failed to delete problem statement.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleReopenProblem = async (id: string) => {
    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      const updated = await psApi.reopen(id);
      setProblems((prev) =>
        prev.map((p) =>
          p.id === id
            ? { ...p, status: updated.status as ProblemStatement["status"], applicationsCount: updated.applicationsCount }
            : p,
        ),
      );
    } catch (err) {
      alert("Failed to reopen problem statement.");
    }
  };

  const [completeModalItem, setCompleteModalItem] = useState<ProblemStatementWithStatus | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);

  const confirmCompleteProblem = async () => {
    if (!completeModalItem) return;
    setIsCompleting(true);
    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      const updated = await psApi.complete(completeModalItem.id);
      setProblems((prev) =>
        prev.map((p) =>
          p.id === completeModalItem.id
            ? { ...p, status: updated.status as ProblemStatement["status"] }
            : p,
        ),
      );
      setCompleteModalItem(null);
    } catch (err: any) {
      alert(err?.message || "Failed to mark problem statement as completed.");
    } finally {
      setIsCompleting(false);
    }
  };

  const formatReviewMessage = (app: any) => {
    if (!app.initialMessage) return "No application message provided.";

    const studentsMatch = app.initialMessage.match(/team of (\d+) students/);
    const students = studentsMatch ? studentsMatch[1] : "[Students]";

    let customMessage = "";
    const parts = app.initialMessage.split("Suggested Start Date:");
    if (parts.length > 1) {
      const afterDate = parts[1].split("\n\nWe look forward");
      if (afterDate.length > 0) {
        customMessage = afterDate[0].split("\n\n").slice(1).join("\n\n").trim();
      }
    }

    const collegeName = app.college?.name || "[College_name]";
    const collegeEmail = app.college?.email || "[College_email]";
    const collegePhone = app.college?.phone || "[Representative_phone]";
    const title = selectedProblem?.title || "[Problem Statement Title]";

    return `Greetings,\n\nWe are pleased to inform you that a team of ${students} students from our institution is interested in working on your problem statement titled "${title}" as part of our project/internship initiative. ${customMessage}\n\nThank You.\n\nBest Regards,\n${collegeName}\nEmail: ${collegeEmail}\nPhone: ${collegePhone}`;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-150 text-left">
      <div>
        <h2 className="text-3xl font-extrabold text-gray-900">
          Problem Statements
        </h2>
        <p className="text-sm text-gray-400 font-semibold mt-1.5">
          Manage and track the problem statements posted by your organization.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          href="/ngo-portal/problem-statement/create"
          className="bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/20 hover:from-emerald-50/70 hover:to-emerald-50/30 transition-all duration-300 border border-slate-100 p-6 rounded-2xl flex items-center justify-between shadow-xs cursor-pointer group"
        >
          <div className="flex items-center gap-5">
            <div className="h-14 w-14 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 transition group-hover:scale-105 shrink-0 select-none">
              <Plus className="h-6.5 w-6.5" />
            </div>
            <div>
              <h4 className="font-extrabold text-gray-900 text-lg group-hover:text-emerald-700 transition">
                Create New Problem Statement
              </h4>
              <p className="text-xs text-gray-400 font-bold mt-1">
                Post a new problem statement.
              </p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-gray-400 group-hover:translate-x-0.5 transition" />
        </Link>

        <div
          onClick={() => {
            setPsFilter("COMPLETED");
          }}
          className="bg-gradient-to-br from-amber-50/50 via-white to-amber-50/20 hover:from-amber-50/70 hover:to-amber-50/30 transition-all duration-300 border border-slate-100 p-6 rounded-2xl flex items-center justify-between shadow-xs cursor-pointer group"
        >
          <div className="flex items-center gap-5">
            <div className="h-14 w-14 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 transition group-hover:scale-105 shrink-0 select-none">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-gray-900 text-lg group-hover:text-amber-700 transition">
                Completed Problem Statements
              </h4>
              <p className="text-xs text-gray-400 font-bold mt-1">
                View completed problem statements.
              </p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-gray-400 group-hover:translate-x-0.5 transition" />
        </div>
      </div>

      <div className="flex flex-col gap-5 border-b border-slate-150 pb-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-grow max-w-2xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={psSearchQuery}
              onChange={(e) => setPsSearchQuery(e.target.value)}
              placeholder="Search problem statements..."
              className="w-full rounded-full border border-slate-200 bg-white py-3 pl-11 pr-5 text-sm font-semibold text-gray-700 outline-none transition focus:border-green-700 focus:ring-1 focus:ring-green-100 placeholder-slate-400 shadow-sm"
            />
          </div>

          <div className="relative shrink-0" ref={sortDropdownRef}>
            <button
              onClick={() => {
                setPsSortOpen(!psSortOpen);
                setPsFilterOpen(false);
              }}
              className="flex items-center gap-2 px-4 py-3 border border-slate-200 rounded-full bg-white text-sm font-bold text-gray-600 hover:bg-slate-50 transition cursor-pointer select-none shadow-sm"
            >
              <span>
                {psSort === "LATEST" ? "Newest First" : "Oldest First"}
              </span>
              <ChevronDown className="h-4 w-4" />
            </button>

            {psSortOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white border border-slate-150 rounded-xl shadow-lg py-1.5 z-40 animate-in fade-in slide-in-from-top-1 duration-100">
                <button
                  onClick={() => {
                    setPsSort("LATEST");
                    setPsSortOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm font-bold hover:bg-slate-50 ${psSort === "LATEST" ? "text-green-700 bg-green-50/30" : "text-gray-600"}`}
                >
                  Newest First
                </button>
                <button
                  onClick={() => {
                    setPsSort("OLDEST");
                    setPsSortOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm font-bold hover:bg-slate-50 ${psSort === "OLDEST" ? "text-green-700 bg-green-50/30" : "text-gray-600"}`}
                >
                  Oldest First
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex w-full items-center overflow-x-auto pb-1 scrollbar-hide">
          {[
            { id: "ALL", label: "All", activeColor: "bg-green-100 text-green-700 border-green-200 shadow-3xs" },
            { id: "OPEN", label: "Open", activeColor: "bg-blue-100 text-blue-700 border-blue-200 shadow-3xs" },
            { id: "UNDER_REVIEW", label: "Under Review", activeColor: "bg-amber-100 text-amber-700 border-amber-200 shadow-3xs" },
            { id: "ASSIGNED", label: "Assigned", activeColor: "bg-purple-100 text-purple-700 border-purple-200 shadow-3xs" },
          ].map((tab) => {
            const isActive = psFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { setPsFilter(tab.id as any); setPsPage(1); }}
                className={`flex-1 py-2.5 px-4 rounded-lg border text-[15px] font-bold transition-all whitespace-nowrap cursor-pointer select-none text-center ${
                  isActive ? tab.activeColor : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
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
        (() => {
          let filtered = problems.filter((p) => {
            const matchSearch =
              p.title.toLowerCase().includes(psSearchQuery.toLowerCase()) ||
              p.description
                .toLowerCase()
                .includes(psSearchQuery.toLowerCase());
            const matchFilter = psFilter === "ALL" || p.status === psFilter;
            return matchSearch && matchFilter;
          });

          if (psSort === "LATEST") {
            filtered = [...filtered].sort(
              (a, b) =>
                new Date(b.datePosted).getTime() -
                new Date(a.datePosted).getTime(),
            );
          } else {
            filtered = [...filtered].sort(
              (a, b) =>
                new Date(a.datePosted).getTime() -
                new Date(b.datePosted).getTime(),
            );
          }

          if (filtered.length === 0) {
            return (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {psFilter === "COMPLETED" ? (
                  <div className="col-span-full flex flex-col items-center justify-center bg-white border border-slate-100 rounded-2xl p-10 text-center shadow-xs min-h-[400px]">
                    <img src="/images-website/completed_ngo.svg" alt="No completed problem statements" className="w-80 max-w-full h-auto mb-6 object-contain" />
                    <h3 className="text-xl font-bold text-gray-900 mb-2 uppercase tracking-wide">Start Your Success Story</h3>
                    <p className="text-sm text-gray-500 font-medium max-w-sm">Every completed problem statement will be added here as you make an impact.</p>
                  </div>
                ) : psFilter === "ASSIGNED" ? (
                  <div className="col-span-full flex flex-col items-center justify-center bg-white border border-slate-100 rounded-2xl p-10 text-center shadow-xs min-h-[400px]">
                    <img src="/images-website/assigned_ps_ngo.svg" alt="No assigned problem statements" className="w-80 max-w-full h-auto mb-6 object-contain" />
                    <h3 className="text-xl font-bold text-gray-900 mb-2 uppercase tracking-wide">No Assigned Projects Yet</h3>
                    <p className="text-sm text-gray-500 font-medium max-w-sm">Once you assign any problem statement to a team, it will appear here.</p>
                  </div>
                ) : psFilter === "UNDER_REVIEW" ? (
                  <div className="col-span-full flex flex-col items-center justify-center bg-white border border-slate-100 rounded-2xl p-10 text-center shadow-xs min-h-[400px]">
                    <img src="/images-website/review_ngo_ps.svg" alt="No problem statements under review" className="w-80 max-w-full h-auto mb-6 object-contain" />
                    <h3 className="text-xl font-bold text-gray-900 mb-2 uppercase tracking-wide">Awaiting Applications</h3>
                    <p className="text-sm text-gray-500 font-medium max-w-sm">Once your problem statements receive applications from colleges, they'll appear here for your review.</p>
                  </div>
                ) : (
                  <div className="col-span-full py-16 text-center text-gray-400 font-semibold bg-white border border-dashed border-slate-200 rounded-2xl">
                    No problem statements match your filters.
                  </div>
                )}
              </div>
            );
          }

          const pageSize = 12;
          const totalPages = Math.ceil(filtered.length / pageSize);
          const paginated = filtered.slice((psPage - 1) * pageSize, psPage * pageSize);

          return (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {paginated.map((ps) => {
                  return (
                    <div key={ps.id} onClick={() => { setSelectedProblem(ps); setShowDetailModal(true); }} className="overflow-hidden rounded-xl border border-gray-100 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 duration-200 cursor-pointer flex flex-col justify-between">
                      <div className="relative h-32 w-full overflow-hidden bg-gray-50">
                        <CardImage src={ps.extraFields?.image || ""} alt={ps.title} icon={categoryIcons[ps.category] || BookOpen} fallbackBg={categoryBgs[ps.category] || "from-green-400 to-green-600"} />
                      </div>
                      <div className="p-4 flex flex-col flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <span className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${categoryStyles[ps.category] ?? "bg-gray-50 text-gray-600"}`}>
                            {ps.category}
                          </span>
                        </div>
                        <h3 className="text-[14px] font-bold leading-snug text-gray-900 min-h-[40px] line-clamp-2">
                          {ps.title}
                        </h3>

                        <div className="mt-2 flex items-center gap-1 text-sm text-gray-500 mb-2">
                          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100 shrink-0">
                            <CheckCircle2 className="h-3 w-3 text-green-700" />
                          </div>
                          <span className="text-xs font-semibold text-gray-700 truncate">
                            {ngoName || "Your NGO"}
                          </span>
                        </div>

                        <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 mb-4 flex-1">
                          {ps.description}
                        </p>

                        <div className="mt-auto pt-3 border-t border-gray-100">
                          <div className="flex items-center justify-between mb-2">
                            <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                              <Users className="h-4 w-4 text-gray-400" />
                              {ps.studentsRequired} Students Req.
                            </p>
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wide ${ps.status === "OPEN" ? "bg-green-50 text-green-700 border border-green-100" : ps.status === "UNDER_REVIEW" ? "bg-amber-50 text-amber-700 border border-amber-100" : ps.status === "ASSIGNED" ? "bg-purple-50 text-purple-700 border border-purple-100" : "bg-slate-50 text-slate-700"}`}>
                              {ps.status === "UNDER_REVIEW" ? "Under Review" : ps.status.toLowerCase()}
                            </span>
                          </div>

                          <div className="flex items-center justify-between border-t border-dashed border-gray-100 pt-2">
                            <span className="flex items-center gap-1.5 text-slate-700 font-bold text-[11px]">
                              <Users className="h-3 w-3 text-gray-400" />
                              Apps:{" "}
                              <span className="text-green-700 font-extrabold">
                                {ps.applicationsCount}
                              </span>
                            </span>
                            <div className="flex items-center gap-2">
                              {ps.status === "ASSIGNED" && (
                                <button onClick={(e) => { e.stopPropagation(); setCompleteModalItem(ps); }} className="text-[10px] font-extrabold text-white bg-blue-600 hover:bg-blue-700 px-2 py-1 rounded-md transition shadow-3xs cursor-pointer select-none mr-1" title="Mark Problem Statement as Completed">
                                  Mark Completed
                                </button>
                              )}
                              {ps.status === "COMPLETED" && (
                                <button onClick={(e) => { e.stopPropagation(); handleReopenProblem(ps.id); }} className="text-[10px] font-extrabold text-white bg-green-700 hover:bg-green-800 px-2 py-1 rounded-md transition shadow-3xs cursor-pointer select-none" title="Reopen Problem Statement">
                                  Reopen
                                </button>
                              )}
                              <button onClick={(e) => { e.stopPropagation(); setDeleteModalItem(ps); }} className="text-slate-400 hover:text-red-500 p-1 rounded transition cursor-pointer" title="Delete Statement">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-1.5 pt-8 select-none">
                  <button
                    onClick={() => setPsPage(Math.max(1, psPage - 1))}
                    disabled={psPage === 1}
                    className="h-8.5 w-8.5 rounded-lg border border-slate-100 text-gray-400 flex items-center justify-center hover:bg-slate-50 transition cursor-pointer text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    &lt;
                  </button>
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const pageNum = idx + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPsPage(pageNum)}
                        className={`h-8.5 w-8.5 rounded-lg text-sm font-extrabold flex items-center justify-center transition cursor-pointer ${psPage === pageNum ? "bg-green-700 text-white shadow-3xs" : "border border-slate-100 text-gray-600 hover:bg-slate-50"}`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setPsPage(Math.min(totalPages, psPage + 1))}
                    disabled={psPage === totalPages}
                    className="h-8.5 w-8.5 rounded-lg border border-slate-100 text-gray-400 flex items-center justify-center hover:bg-slate-50 transition cursor-pointer text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    &gt;
                  </button>
                </div>
              )}
            </>
          );
        })()
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedProblem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setShowDetailModal(false)}
          ></div>
          <div className="relative w-full max-w-[650px] bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 md:p-8 z-10 max-h-[90vh] overflow-y-auto text-left">
            <button
              onClick={() => setShowDetailModal(false)}
              className="absolute top-6 right-6 h-8 w-8 text-gray-400 hover:text-gray-600 flex items-center justify-center rounded-lg border border-slate-100 hover:bg-slate-50 transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="mb-6">
              {(selectedProblem.status === "OPEN" || selectedProblem.status === "UNDER_REVIEW") ? (
                <button
                  onClick={() => handleAssignProblem(selectedProblem.id)}
                  className="px-2.5 py-1.5 rounded-md text-xs font-extrabold uppercase tracking-wide bg-blue-600 hover:bg-blue-700 text-white transition shadow-sm cursor-pointer inline-block mb-3"
                  title="Mark as Assigned to stop new applications"
                >
                  Mark Assigned
                </button>
              ) : (
                <span
                  className={`px-2.5 py-1 rounded-md text-xs font-extrabold uppercase tracking-wide inline-block mb-3 ${
                    selectedProblem.status === "ASSIGNED"
                      ? "bg-purple-50 text-purple-700 border border-purple-100"
                      : "bg-slate-50 text-slate-700"
                  }`}
                >
                  {selectedProblem.status.toLowerCase()}
                </span>
              )}
              {(selectedProblem.approvalStatus === "REJECTED" ||
                selectedProblem.pendingUpdate?.status === "REJECTED") && (
                <span className="px-2.5 py-1 rounded-md text-xs font-extrabold uppercase tracking-wide inline-block mb-3 ml-2 bg-red-50 text-red-700 border border-red-100">
                  Rejected Update
                </span>
              )}
              <h3 className="text-2xl font-bold text-gray-900 leading-snug">
                {selectedProblem.title}
              </h3>
              <p className="text-xs text-gray-400 font-bold mt-1">
                Posted on {selectedProblem.datePosted}
              </p>
            </div>
            <div className="border-t border-slate-100 pt-5 space-y-6">
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Project Objective
                </span>
                <p className="text-sm text-slate-800 font-semibold leading-relaxed">
                  {selectedProblem.extraFields?.objective || "N/A"}
                </p>
              </div>
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Description
                </span>
                <p className="text-sm text-slate-600 font-semibold leading-relaxed">
                  {selectedProblem.description}
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-5 gap-x-4 border-t border-slate-100 pt-5 text-sm">
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                    Category
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedProblem.category}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                    Location
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedProblem.location}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                    Mode
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedProblem.extraFields?.mode || "Offline"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                    Duration
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedProblem.duration || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                    Students Needed
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedProblem.studentsRequired || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                    Faculty Needed
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedProblem.facultyRequired || "1"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                    Expected Start
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedProblem.extraFields?.expectedStartDate
                      ? new Date(
                          selectedProblem.extraFields.expectedStartDate,
                        ).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "N/A"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                    App. Deadline
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedProblem.extraFields?.applicationDeadline
                      ? new Date(
                          selectedProblem.extraFields.applicationDeadline,
                        ).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "N/A"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                    Reach
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedProblem.extraFields?.projectReach || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                    Budget
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedProblem.extraFields?.budget || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                    Skills Required
                  </span>
                  <span
                    className="font-semibold text-slate-800 truncate max-w-[160px] block"
                    title={
                      Array.isArray(selectedProblem.extraFields?.skillsRequired)
                        ? selectedProblem.extraFields.skillsRequired.join(", ")
                        : selectedProblem.extraFields?.skillsRequired
                    }
                  >
                    {Array.isArray(selectedProblem.extraFields?.skillsRequired)
                      ? selectedProblem.extraFields.skillsRequired.join(", ")
                      : selectedProblem.extraFields?.skillsRequired || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                    Live Applications
                  </span>
                  <span className="font-semibold text-green-700">
                    {selectedProblem.applicationsCount}
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-5 mt-5">
              {applicants.length > 0 ? (
                <div className="flex border-b border-gray-200 mb-6 mt-2">
                  <button 
                    onClick={() => { setActiveTab('APPLICATIONS'); setReviewMessage(null); }} 
                    className={`flex-1 pb-3 text-base font-bold transition-colors border-b-2 text-center ${activeTab === 'APPLICATIONS' ? 'text-green-700 border-green-700' : 'text-slate-500 border-transparent hover:text-slate-700 hover:border-slate-200'}`}
                  >
                    Applications
                  </button>
                  <button 
                    onClick={() => { setActiveTab('ASSIGNED'); setReviewMessage(null); }} 
                    className={`flex-1 pb-3 text-base font-bold transition-colors border-b-2 text-center ${activeTab === 'ASSIGNED' ? 'text-green-700 border-green-700' : 'text-slate-500 border-transparent hover:text-slate-700 hover:border-slate-200'}`}
                  >
                    Assigned
                  </button>
                </div>
              ) : (
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                  Colleges Applied
                </span>
              )}

              {isLoadingApplicants ? (
                <div className="text-sm text-slate-500 font-semibold py-4 text-center">
                  Loading applications...
                </div>
              ) : applicants.length === 0 ? (
                <div className="text-sm text-slate-500 font-semibold py-4 text-center border border-dashed border-slate-200 rounded-xl">
                  No colleges have applied yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {applicants.filter((app) =>
                    activeTab === "APPLICATIONS"
                      ? app.status !== "ASSIGNED"
                      : app.status === "ASSIGNED",
                  ).length === 0 ? (
                    <div className="text-sm text-slate-500 font-semibold py-4 text-center border border-dashed border-slate-200 rounded-xl">
                      No {activeTab.toLowerCase()} to show.
                    </div>
                  ) : (
                    applicants
                      .filter((app) =>
                        activeTab === "APPLICATIONS"
                          ? app.status !== "ASSIGNED"
                          : app.status === "ASSIGNED",
                      )
                      .map((app) => (
                        <div
                          key={app.id}
                          className={`flex items-center justify-between ${activeTab === "APPLICATIONS" ? "p-3 border border-slate-100 rounded-xl hover:border-slate-200 hover:shadow-sm transition bg-slate-50/50" : "py-3 border-b border-slate-50 last:border-0"}`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden flex-shrink-0 border border-slate-100">
                              {app.college.logoUrl ? (
                                <img
                                  src={app.college.logoUrl}
                                  alt={app.college.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm font-bold">
                                  {app.college.name.charAt(0)}
                                </div>
                              )}
                            </div>
                            <div>
                              <div className="font-bold text-slate-800 text-sm">
                                {app.college.name}
                              </div>
                              <Link
                                href={`/colleges`}
                                className="text-xs text-blue-600 hover:text-blue-700 underline underline-offset-2 font-semibold"
                              >
                                View College
                              </Link>
                            </div>
                          </div>
                          {activeTab === "APPLICATIONS" && (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() =>
                                  setReviewMessage(
                                    reviewMessage?.id === app.id
                                      ? null
                                      : {
                                          id: app.id,
                                          message: formatReviewMessage(app),
                                        },
                                  )
                                }
                                className="px-3 py-1.5 bg-yellow-600 hover:bg-yellow-700 text-white font-bold rounded-lg text-xs cursor-pointer transition"
                              >
                                Review
                              </button>
                              {app.status === "ASSIGNED" ? (
                                <span className="px-3 py-1.5 bg-slate-200 text-slate-600 font-bold rounded-lg text-xs">
                                  Assigned
                                </span>
                              ) : (
                                <button
                                  onClick={() => setApproveApplicationItem(app)}
                                  disabled={isApproving === app.id}
                                  className={`px-3 py-1.5 font-bold rounded-lg text-xs transition ${
                                    isApproving === app.id
                                      ? "bg-green-300 text-white cursor-not-allowed"
                                      : "bg-green-600 hover:bg-green-700 text-white cursor-pointer"
                                  }`}
                                >
                                  {isApproving === app.id
                                    ? "Approving..."
                                    : "Approve"}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      ))
                  )}
                  {reviewMessage && (
                    <div className="mt-3 p-4 bg-yellow-50 border border-yellow-200 rounded-xl relative">
                      <button
                        onClick={() => setReviewMessage(null)}
                        className="absolute top-3 right-3 text-yellow-600 hover:text-yellow-800 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-bold text-yellow-800 uppercase tracking-wider mb-2 block">
                        Application Message
                      </span>
                      <p className="text-sm text-yellow-900 whitespace-pre-wrap font-medium leading-relaxed">
                        {reviewMessage.message}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-8 pt-5 border-t border-slate-100 justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowDetailModal(false);
                  router.push(
                    "/ngo-portal/problem-statement/edit/" + selectedProblem.id,
                  );
                }}
                className="px-5 py-2.5 bg-[#15803D] hover:bg-[#116932] text-white font-semibold rounded-xl text-sm cursor-pointer flex items-center gap-1.5"
              >
                <Pencil className="h-4 w-4" /> Edit Statement
              </button>
              <button
                type="button"
                onClick={() => setShowDetailModal(false)}
                className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-sm cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {deleteModalItem && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-red-600 mb-2">
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                <Trash2 className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Delete Problem Statement</h3>
                <p className="text-xs text-slate-500 font-medium">This action cannot be undone</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Are you sure you want to delete <strong className="text-slate-900 font-semibold">"{deleteModalItem.title}"</strong>? This will permanently remove it from your problem statements.
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <button
                disabled={isDeleting}
                onClick={() => setDeleteModalItem(null)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-semibold cursor-pointer transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                disabled={isDeleting}
                onClick={confirmDeleteProblem}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold shadow-sm transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete Problem Statement"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Approve Application Confirmation Modal */}
      {approveApplicationItem && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-green-600 mb-2">
              <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Approve Application</h3>
                <p className="text-xs text-slate-500 font-medium">Assign problem statement to college</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Are you sure you want to approve the application from <strong className="text-slate-900 font-semibold">"{approveApplicationItem.college?.name || "this college"}"</strong>? The problem statement will be assigned to this institution.
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <button
                disabled={isApprovingApplication}
                onClick={() => setApproveApplicationItem(null)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-semibold cursor-pointer transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                disabled={isApprovingApplication}
                onClick={confirmApproveApplication}
                className="px-5 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold shadow-sm transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isApprovingApplication ? "Approving..." : "Approve Application"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Mark Completed Confirmation Modal */}
      {completeModalItem && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-blue-600 mb-2">
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                <CheckCircle className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Mark as Completed</h3>
                <p className="text-xs text-slate-500 font-medium">Finalize problem statement</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Are you sure you want to mark <strong className="text-slate-900 font-semibold">"{completeModalItem.title}"</strong> as completed? It will be moved to your completed projects list.
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <button
                disabled={isCompleting}
                onClick={() => setCompleteModalItem(null)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-semibold cursor-pointer transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                disabled={isCompleting}
                onClick={confirmCompleteProblem}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-sm transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isCompleting ? "Completing..." : "Mark Completed"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
