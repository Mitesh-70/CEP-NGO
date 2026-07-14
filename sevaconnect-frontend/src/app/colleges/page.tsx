"use client";

import { useState, useEffect, useMemo } from "react";
import { Search, MapPin, ChevronDown, Building2, BadgeCheck, GraduationCap } from "lucide-react";
import Header from "@/components/Header";

// ── Types ──────────────────────────────────────────────────────────────────

interface CollegePublic {
  id: string;
  name: string;
  affiliatedUniversity: string;
  verificationStatus: string;
  departments: string[];
  createdAt: string;
}

// ── Logo / Initials ────────────────────────────────────────────────────────

function CollegeLogo({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .filter((w) => w.length > 2)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || name.slice(0, 2).toUpperCase();

  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700 font-bold text-sm border border-blue-100">
      {initials}
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function CollegesPage() {
  const [collegeList, setCollegeList] = useState<CollegePublic[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [departmentOpen, setDepartmentOpen] = useState(true);
  const [selectedDepts, setSelectedDepts] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const { colleges: collegeApi } = await import("@/lib/api");
        const data = await collegeApi.getPublic();
        setCollegeList(data);
      } catch (err) {
        console.error("Failed to load colleges", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Derive unique departments for sidebar filter
  const allDepts = useMemo(() => {
    const deptSet = new Set<string>();
    collegeList.forEach((c) => c.departments.forEach((d) => deptSet.add(d)));
    return Array.from(deptSet).sort();
  }, [collegeList]);

  const toggleDept = (d: string) =>
    setSelectedDepts((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );

  const handleClearAll = () => {
    setSelectedDepts([]);
    setSearchQuery("");
  };

  const filtered = useMemo(() => {
    return collegeList.filter((college) => {
      const matchesSearch =
        searchQuery.trim() === "" ||
        college.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        college.affiliatedUniversity.toLowerCase().includes(searchQuery.toLowerCase()) ||
        college.departments.some((d) =>
          d.toLowerCase().includes(searchQuery.toLowerCase())
        );

      const matchesDept =
        selectedDepts.length === 0 ||
        selectedDepts.some((d) => college.departments.includes(d));

      return matchesSearch && matchesDept;
    });
  }, [searchQuery, selectedDepts, collegeList]);

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Page header */}
      <section className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-10 px-8 py-10">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Colleges</h1>
            <p className="mt-2 max-w-xl text-gray-500">
              Explore and connect with verified colleges committed to social impact and community collaboration.
            </p>
          </div>
          <div className="relative hidden w-96 shrink-0 md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search colleges by name, department..."
              className="w-full rounded-full border border-gray-200 py-2.5 pl-9 pr-4 text-sm text-gray-700 placeholder:text-gray-400 focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto flex max-w-7xl gap-8 px-8 pb-14">
        {/* Sidebar filters */}
        <aside className="w-64 shrink-0 pt-6">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-gray-900">Filters</h3>
            <button
              onClick={handleClearAll}
              className="text-base text-green-700 hover:underline font-medium cursor-pointer"
            >
              Clear All
            </button>
          </div>

          {/* Department filter */}
          {allDepts.length > 0 && (
            <div className="border-t border-gray-100 pt-6">
              <button
                onClick={() => setDepartmentOpen((o) => !o)}
                className="flex w-full items-center justify-between cursor-pointer"
              >
                <p className="text-lg font-medium text-gray-800">Departments</p>
                <ChevronDown
                  className={`h-5 w-5 text-gray-400 transition-transform ${departmentOpen ? "rotate-180" : ""}`}
                />
              </button>
              {departmentOpen && (
                <div className="mt-4 space-y-4 max-h-72 overflow-y-auto pr-1">
                  {allDepts.map((dept) => (
                    <label
                      key={dept}
                      className="flex items-center gap-3 text-[15px] text-gray-700 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedDepts.includes(dept)}
                        onChange={() => toggleDept(dept)}
                        className="h-5 w-5 rounded border-gray-300 accent-green-700 cursor-pointer"
                      />
                      {dept}
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}
        </aside>

        {/* College list */}
        <div className="flex-1 pt-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-400">
              <div className="h-8 w-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-semibold">Loading colleges...</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-400 rounded-xl border border-dashed border-gray-200">
              <Building2 className="h-12 w-12 text-gray-200" />
              <p className="font-semibold">
                {collegeList.length === 0
                  ? "No colleges registered yet."
                  : "No colleges match your filters."}
              </p>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-500 mb-4 font-medium">
                Showing {filtered.length} of {collegeList.length} college{collegeList.length !== 1 ? "s" : ""}
              </p>
              <div className="divide-y divide-gray-100 rounded-xl border border-gray-100">
                {filtered.map((college) => (
                  <div
                    key={college.id}
                    className="flex items-center gap-5 px-5 py-4 transition-colors hover:bg-gray-50/60"
                  >
                    <CollegeLogo name={college.name} />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-semibold text-gray-900 truncate">{college.name}</h3>
                        {college.verificationStatus === "ACTIVE" && (
                          <BadgeCheck className="h-4 w-4 shrink-0 text-green-600" aria-label="Verified" />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                          {college.affiliatedUniversity}
                        </span>
                      </div>
                      {college.departments.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {college.departments.slice(0, 5).map((dept) => (
                            <span
                              key={dept}
                              className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-600"
                            >
                              {dept}
                            </span>
                          ))}
                          {college.departments.length > 5 && (
                            <span className="rounded-full bg-gray-50 px-2.5 py-0.5 text-[11px] font-semibold text-gray-500">
                              +{college.departments.length - 5} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <span
                      className={`shrink-0 rounded-md px-3 py-1 text-xs font-semibold ${
                        college.verificationStatus === "ACTIVE"
                          ? "bg-green-50 text-green-700"
                          : "bg-amber-50 text-amber-600"
                      }`}
                    >
                      {college.verificationStatus === "ACTIVE" ? "Active" : "Pending"}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}