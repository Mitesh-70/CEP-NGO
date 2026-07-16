"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText, CheckCircle2, Search, ChevronDown, Filter,
  Building2, Calendar, ArrowRight, X, Droplet, Trees,
  GraduationCap, Heart, BookOpen, SlidersHorizontal,
} from "lucide-react";

interface AppliedProblem {
  id: string;
  title: string;
  ngo: string;
  description: string;
  date: string;
  iconType: "water" | "tree" | "education" | "health" | "community" | "general";
  status: "Applied" | "Under Review" | "Assigned";
  facultyRequired?: string;
  studentsRequired?: string;
  duration?: string;
  location?: string;
  extraFields?: Record<string, string>;
}

function getIconConfig(iconType: AppliedProblem["iconType"]) {
  switch (iconType) {
    case "water": return { Icon: Droplet, bg: "bg-blue-50", iconColor: "text-blue-500", border: "border-blue-100" };
    case "tree": return { Icon: Trees, bg: "bg-green-50", iconColor: "text-green-600", border: "border-green-100" };
    case "education": return { Icon: GraduationCap, bg: "bg-purple-50", iconColor: "text-purple-600", border: "border-purple-100" };
    case "health": return { Icon: Heart, bg: "bg-rose-50", iconColor: "text-rose-500", border: "border-rose-100" };
    case "community": return { Icon: BookOpen, bg: "bg-orange-50", iconColor: "text-orange-500", border: "border-orange-100" };
    default: return { Icon: FileText, bg: "bg-slate-50", iconColor: "text-slate-500", border: "border-slate-100" };
  }
}

function getStatusBadge(status: AppliedProblem["status"]) {
  switch (status) {
    case "Applied": return "bg-amber-50 text-amber-600 border border-amber-100";
    case "Under Review": return "bg-blue-50 text-blue-600 border border-blue-100";
    case "Assigned": return "bg-green-50 text-green-600 border border-green-100";
  }
}

function getIconType(category: string, title: string): AppliedProblem["iconType"] {
  const c = (category + " " + title).toLowerCase();
  if (c.includes("water") || c.includes("clean") || c.includes("sanit")) return "water";
  if (c.includes("tree") || c.includes("plant") || c.includes("forest") || c.includes("green")) return "tree";
  if (c.includes("edu") || c.includes("digit") || c.includes("literat") || c.includes("school")) return "education";
  if (c.includes("health") || c.includes("mental") || c.includes("medic")) return "health";
  if (c.includes("community") || c.includes("librar") || c.includes("rural")) return "community";
  return "general";
}

export default function CollegeProblemStatementsPage() {
  const [appliedProblems, setAppliedProblems] = useState<AppliedProblem[]>([]);
  const [psLoading, setPsLoading] = useState(false);
  const [psSearch, setPsSearch] = useState("");
  const [psFilter, setPsFilter] = useState<"All" | "Applied" | "Under Review" | "Assigned">("All");
  const [psFilterDropdownOpen, setPsFilterDropdownOpen] = useState(false);
  const [psSelectedStatement, setPsSelectedStatement] = useState<AppliedProblem | null>(null);

  const loadProblemStatements = async () => {
    setPsLoading(true);
    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      const data = await psApi.getAll();

      const mapStatus = (s: string): AppliedProblem["status"] => {
        if (s === "OPEN") return "Applied";
        if (s === "UNDER_REVIEW") return "Under Review";
        if (s === "ASSIGNED") return "Assigned";
        return "Applied";
      };

      setAppliedProblems(
        data.map((ps: any) => ({
          id: ps.id,
          title: ps.title,
          ngo: ps.ngo || "NGO Partner",
          description: ps.description,
          date: new Date(ps.datePosted).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
          iconType: getIconType(ps.category, ps.title),
          status: mapStatus(ps.status),
          facultyRequired: ps.facultyRequired,
          studentsRequired: ps.studentsRequired,
          duration: ps.duration,
          location: ps.location,
          extraFields: ps.extraFields || {},
        }))
      );
    } catch (err) {
      console.error("Failed to load problem statements for college", err);
    } finally {
      setPsLoading(false);
    }
  };

  useEffect(() => {
    loadProblemStatements();
  }, []);

  const filtered = appliedProblems.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(psSearch.toLowerCase()) ||
      p.description.toLowerCase().includes(psSearch.toLowerCase());
    const matchFilter = psFilter === "All" || p.status === psFilter;
    return matchSearch && matchFilter;
  });

  const appliedList = filtered.filter(p => p.status === "Applied" || p.status === "Under Review");
  const grantedList = filtered.filter(p => p.status === "Assigned");
  const totalApplied = appliedProblems.filter(p => p.status === "Applied" || p.status === "Under Review").length;
  const totalGranted = appliedProblems.filter(p => p.status === "Assigned").length;

  return (
    <div className="space-y-7 animate-in fade-in duration-150">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Problem Statements</h2>
        <p className="text-sm text-gray-500 font-medium mt-1">View and manage the problem statements your college has applied for or been granted.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5 relative overflow-hidden">
          <div className="h-16 w-16 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center shrink-0 relative z-10">
            <FileText className="h-8 w-8 text-[#1e40af]" />
          </div>
          <div className="relative z-10">
            <h3 className="text-5xl font-extrabold text-[#1e40af] leading-none">{totalApplied}</h3>
            <p className="text-lg font-bold text-gray-800 mt-1">Applied</p>
            <p className="text-sm text-gray-400 font-medium">Problem statements your college has applied for.</p>
          </div>
          <div className="absolute right-4 bottom-2 opacity-[0.07] pointer-events-none select-none">
            <Building2 className="h-28 w-28 text-[#1e40af]" />
          </div>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5 relative overflow-hidden">
          <div className="h-16 w-16 bg-green-50 border border-green-100 rounded-2xl flex items-center justify-center shrink-0 relative z-10">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>
          <div className="relative z-10">
            <h3 className="text-5xl font-extrabold text-green-600 leading-none">{totalGranted}</h3>
            <p className="text-lg font-bold text-gray-800 mt-1">Granted / Assigned</p>
            <p className="text-sm text-gray-400 font-medium">Problem statements approved and assigned to your college.</p>
          </div>
          <div className="absolute right-4 bottom-2 opacity-[0.07] pointer-events-none select-none">
            <Building2 className="h-28 w-28 text-green-600" />
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-grow min-w-[200px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={psSearch}
            onChange={e => setPsSearch(e.target.value)}
            placeholder="Search problem statements..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-700 font-medium outline-none transition focus:border-[#1e40af] focus:ring-2 focus:ring-blue-100 shadow-xs"
          />
        </div>
        <div className="relative">
          <button
            onClick={() => setPsFilterDropdownOpen(v => !v)}
            className="flex items-center gap-2 border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-slate-50 transition shadow-xs cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4 text-gray-500" />
            Filter
            <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${psFilterDropdownOpen ? "rotate-180" : ""}`} />
          </button>
          {psFilterDropdownOpen && (
            <div className="absolute top-full mt-2 right-0 bg-white border border-slate-150 rounded-2xl shadow-xl py-2 z-50 w-44 animate-in fade-in slide-in-from-top-2 duration-150">
              {(["All", "Applied", "Under Review", "Assigned"] as const).map(opt => (
                <button
                  key={opt}
                  onClick={() => { setPsFilter(opt); setPsFilterDropdownOpen(false); }}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50 transition cursor-pointer ${psFilter === opt ? "text-[#1e40af]" : "text-gray-700"}`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                    opt === "All" ? "bg-blue-400" :
                    opt === "Applied" ? "bg-amber-400" :
                    opt === "Under Review" ? "bg-orange-400" :
                    "bg-green-500"
                  }`} />
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-xs flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-400" />
          Latest First
        </div>
      </div>

      {/* Loading */}
      {psLoading ? (
        <div className="flex items-center justify-center py-16 text-slate-400 font-semibold">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">Loading problem statements...</span>
          </div>
        </div>
      ) : (
        <>
          {/* Applied Section */}
          {appliedList.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#1e40af]" />
                <h3 className="text-base font-bold text-gray-800">Applied Problem Statements ({appliedList.length})</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {appliedList.map(ps => {
                  const { Icon, bg, iconColor, border } = getIconConfig(ps.iconType);
                  return (
                    <div key={ps.id} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className={`h-11 w-11 rounded-xl ${bg} border ${border} flex items-center justify-center shrink-0`}>
                          <Icon className={`h-5 w-5 ${iconColor}`} />
                        </div>
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${getStatusBadge(ps.status)}`}>{ps.status}</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 text-[15px] leading-snug">{ps.title}</h4>
                        <div className="flex items-center gap-1.5 mt-1.5">
                          <Calendar className="h-3.5 w-3.5 text-gray-400" />
                          <span className="text-xs text-gray-400 font-semibold">{ps.date}</span>
                        </div>
                      </div>
                      <p className="text-[13px] text-slate-500 font-medium leading-relaxed">{ps.description}</p>
                      <div className="flex items-center justify-between pt-1 border-t border-slate-50">
                        <div className="flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5 text-gray-400" />
                          <span className="text-xs font-semibold text-gray-500">{ps.ngo}</span>
                        </div>
                        <button
                          onClick={() => setPsSelectedStatement(ps)}
                          className="text-xs font-bold text-[#1e40af] hover:text-[#1d4ed8] flex items-center gap-1 transition cursor-pointer"
                        >
                          View Details <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Granted Section */}
          {grantedList.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <h3 className="text-base font-bold text-gray-800">Granted / Assigned Problem Statements ({grantedList.length})</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {grantedList.map(ps => {
                  const { Icon, bg, iconColor, border } = getIconConfig(ps.iconType);
                  return (
                    <div key={ps.id} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className={`h-11 w-11 rounded-xl ${bg} border ${border} flex items-center justify-center shrink-0`}>
                          <Icon className={`h-5 w-5 ${iconColor}`} />
                        </div>
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${getStatusBadge(ps.status)}`}>{ps.status}</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 text-[15px] leading-snug">{ps.title}</h4>
                        <div className="flex items-center gap-1.5 mt-1.5">
                          <Calendar className="h-3.5 w-3.5 text-gray-400" />
                          <span className="text-xs text-gray-400 font-semibold">{ps.date}</span>
                        </div>
                      </div>
                      <p className="text-[13px] text-slate-500 font-medium leading-relaxed">{ps.description}</p>
                      <div className="flex items-center justify-between pt-1 border-t border-slate-50">
                        <div className="flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5 text-gray-400" />
                          <span className="text-xs font-semibold text-gray-500">{ps.ngo}</span>
                        </div>
                        <button
                          onClick={() => setPsSelectedStatement(ps)}
                          className="text-xs font-bold text-[#1e40af] hover:text-[#1d4ed8] flex items-center gap-1 transition cursor-pointer"
                        >
                          View Details <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {filtered.length === 0 && (
            <div className="text-center py-16 text-gray-400 text-sm font-semibold border border-dashed border-slate-200 rounded-2xl bg-white">
              No problem statements found matching your filters.
            </div>
          )}
        </>
      )}

      {/* Detail Modal */}
      {psSelectedStatement && (() => {
        const { Icon, bg, iconColor, border } = getIconConfig(psSelectedStatement.iconType);
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={() => setPsSelectedStatement(null)}
          >
            <div
              className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-7 relative animate-in zoom-in-95 duration-150"
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => setPsSelectedStatement(null)}
                className="absolute top-5 right-5 h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-gray-500 transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <div className={`h-14 w-14 rounded-2xl ${bg} border ${border} flex items-center justify-center mb-5`}>
                <Icon className={`h-7 w-7 ${iconColor}`} />
              </div>
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${getStatusBadge(psSelectedStatement.status)}`}>
                  {psSelectedStatement.status}
                </span>
                <span className="flex items-center gap-1 text-xs text-gray-400 font-semibold">
                  <Calendar className="h-3.5 w-3.5" /> {psSelectedStatement.date}
                </span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 leading-snug mb-3">{psSelectedStatement.title}</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed mb-5">{psSelectedStatement.description}</p>
              <div className="flex items-center gap-2 pt-4 border-t border-slate-100">
                <Building2 className="h-4 w-4 text-gray-400" />
                <span className="text-sm font-bold text-[#1e40af]">{psSelectedStatement.ngo}</span>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
