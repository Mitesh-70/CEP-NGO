"use client";

import { useState, useEffect } from "react";
import {
  Bookmark,
  CheckCircle2,
  MapPin,
  Clock,
  ChevronDown,
  Droplet,
  Laptop,
  Recycle,
  UtensilsCrossed,
  BookOpen,
  Users,
  Sprout,
  Stethoscope,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ProblemStatement } from "@/data/problemStatements";
import ProblemStatementDetailView from "@/components/ProblemStatementDetailView";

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
    <div className={`relative flex h-full w-full items-center justify-center bg-gradient-to-br ${fallbackBg}`}>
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

const categories = [
  "Environment",
  "Education",
  "Health",
  "Women Empowerment",
  "Rural Development",
  "Water",
  "Others",
];

const locations = ["Pune Rural", "Pune City"];
const durations = ["2 Months", "3 Months", "4 Months", "5 Months", "6 Months"];
const studentRanges = [
  { label: "1-5 students", min: 1, max: 5 },
  { label: "6-10 students", min: 6, max: 10 },
  { label: "10+ students", min: 11, max: 999 },
];

const categoryStyles: Record<string, string> = {
  Environment: "bg-green-50 text-green-700",
  Education: "bg-orange-50 text-orange-600",
  Health: "bg-red-50 text-red-600",
  "Women Empowerment": "bg-purple-50 text-purple-600",
};

const categoryIcons: Record<string, any> = {
  Environment: Droplet,
  Education: Laptop,
  Health: UtensilsCrossed,
  "Women Empowerment": Users,
  "Rural Development": Sprout,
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

export default function ProblemStatementsPage() {
  const [problemStatements, setProblemStatements] = useState<ProblemStatement[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [locationOpen, setLocationOpen] = useState(true);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [durationOpen, setDurationOpen] = useState(true);
  const [selectedDurations, setSelectedDurations] = useState<string[]>([]);
  const [studentOpen, setStudentOpen] = useState(true);
  const [selectedStudentRanges, setSelectedStudentRanges] = useState<string[]>([]);

  const [sortBy, setSortBy] = useState("Newest First");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProblemStatement | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>([]);

  // Load problem statements from public backend API
  const fetchStatements = async () => {
    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      const data = await psApi.getPublic();

      const mapped: ProblemStatement[] = data.map((ps) => {
        const parsedDeadline = ps.extraFields?.applicationDeadline 
          ? new Date(ps.extraFields.applicationDeadline).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
          : "N/A";
        const parsedStartDate = ps.extraFields?.expectedStartDate 
          ? new Date(ps.extraFields.expectedStartDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
          : "N/A";
        
        return {
          id: ps.id,
          displayId: ps.displayId,
          title: ps.title,
          category: ps.category,
          ngo: ps.ngo,
          location: ps.location,
          duration: ps.duration,
          image: "",
          description: ps.description,
          studentsRequired: ps.studentsRequired,
          studentsRequiredCount: parseInt(ps.studentsRequired) || 5,
          status: ps.status === "OPEN" ? "Open" : ps.status === "UNDER_REVIEW" ? "Under Review" : "Assigned",
          statusColor: ps.status === "OPEN" ? "bg-green-50 text-green-700 border border-green-200" : ps.status === "UNDER_REVIEW" ? "bg-amber-50 text-amber-700 border border-amber-200" : "bg-purple-50 text-purple-700 border border-purple-200",
          postedOn: new Date(ps.datePosted).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
          applicationDeadline: parsedDeadline,
          expectedStartDate: parsedStartDate,
          budget: ps.extraFields?.budget || "N/A",
          projectReach: ps.extraFields?.projectReach || "N/A",
          facultyRequired: ps.facultyRequired,
          skillsRequired: ps.extraFields?.skillsRequired || "N/A",
          locationAndMode: `${ps.location} (${ps.extraFields?.mode || 'Offline'})`,
          registered: String(ps.applicationsCount),
          objective: ps.extraFields?.objective || ps.description.substring(0, 100),
          requirements: [],
          deliverables: [],
          documentsCount: 0,
          commentsCount: 0,
        };
      });

      setProblemStatements(mapped);
    } catch (err) {
      console.error("Failed to fetch public problem statements", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatements();

    if (typeof window !== "undefined") {
      const val = localStorage.getItem("isLoggedIn");
      setIsLoggedIn(val === "true");

      const stored = localStorage.getItem("bookmarkedStatements");
      if (stored) {
        try {
          setBookmarks(JSON.parse(stored));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => {
      const updated = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem("bookmarkedStatements", JSON.stringify(updated));
      return updated;
    });
  };

  const handleSelectProject = (ps: ProblemStatement) => {
    setSelectedProject(ps);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => {
    setSelectedProject(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleItem = (
    item: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleClearAll = () => {
    setSelectedCategories([]);
    setSelectedLocations([]);
    setSelectedDurations([]);
    setSelectedStudentRanges([]);
  };

  const filteredProblemStatements = problemStatements
    .filter((ps) => {
      const matchesCategory =
        selectedCategories.length === 0 || selectedCategories.includes(ps.category);
      const matchesLocation =
        selectedLocations.length === 0 || selectedLocations.includes(ps.location);
      const matchesDuration =
        selectedDurations.length === 0 || selectedDurations.includes(ps.duration);
      const matchesStudents =
        selectedStudentRanges.length === 0 ||
        studentRanges
          .filter((r) => selectedStudentRanges.includes(r.label))
          .some((r) => ps.studentsRequiredCount >= r.min && ps.studentsRequiredCount <= r.max);
      return matchesCategory && matchesLocation && matchesDuration && matchesStudents;
    })
    .sort((a, b) => {
      if (sortBy === "Newest First") {
        return a.title.localeCompare(b.title);
      } else {
        return b.title.localeCompare(a.title);
      }
    });

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Inline detail view replaces the listing when a project is selected */}
      {selectedProject ? (
        <ProblemStatementDetailView
          project={selectedProject}
          onBack={handleBack}
          isLoggedIn={isLoggedIn}
        />
      ) : (
        <>
      {/* Hero */}
      <section className="bg-white border-b border-gray-100">
        <div className="mx-auto flex h-[260px] max-w-7xl items-center justify-between px-8">

          <div className="max-w-lg">
            <h1 className="text-[48px] font-extrabold leading-tight text-slate-900">
              Problem Statements
            </h1>

            <p className="mt-3 text-lg leading-8 text-gray-500">
              Explore real-world challenges posted by NGOs and find opportunities
              to create meaningful impact.
            </p>
          </div>

          <div className="hidden lg:block relative flex-1 h-[260px]">
            <img
              src="/images-website/problem-statements.png"
              className="absolute right-0 top-[55%] -translate-y-1/2 w-[500px] h-auto object-contain"
              alt=""
            />
          </div>

        </div>
      </section>

      <div className="mx-auto flex max-w-7xl gap-8 px-8 py-5">        
        {/* Sidebar filters */}
        <aside className="w-64 shrink-0">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-gray-900">Filters</h3>
            <button
              onClick={handleClearAll}
              className="text-base text-green-700 hover:underline font-medium cursor-pointer"
            >
              Clear All
            </button>
          </div>

          <div className="mb-6">
            <div className="flex items-center justify-between">
              <p className="text-lg font-medium text-gray-800">Categories</p>
              <ChevronDown className="h-5 w-5 text-gray-400" />
            </div>
            <div className="mt-4 space-y-4">
              <label className="flex items-center gap-3 text-[15px] text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedCategories.length === 0}
                  onChange={() => setSelectedCategories([])}
                  className="h-5 w-5 rounded border-gray-300 accent-green-700 cursor-pointer"
                />
                All Categories
              </label>
              {categories.map((cat) => (
                <label
                  key={cat}
                  className="flex items-center gap-3 text-[15px] text-gray-700 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(cat)}
                    onChange={() => toggleCategory(cat)}
                    className="h-5 w-5 rounded border-gray-300 accent-green-700 cursor-pointer"
                  />
                  {cat}
                </label>
              ))}
            </div>
          </div>

          {/* Location Filter */}
          <div className="mt-8 border-t border-gray-100 pt-6">
            <button
              onClick={() => setLocationOpen((o) => !o)}
              className="flex w-full items-center justify-between cursor-pointer"
            >
              <p className="text-lg font-medium text-gray-800">Location</p>
              <ChevronDown
                className={`h-5 w-5 text-gray-400 transition-transform ${locationOpen ? "rotate-180" : ""}`}
              />
            </button>
            {locationOpen && (
              <div className="mt-4 space-y-4">
                {locations.map((loc) => (
                  <label
                    key={loc}
                    className="flex items-center gap-3 text-[15px] text-gray-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedLocations.includes(loc)}
                      onChange={() => toggleItem(loc, setSelectedLocations)}
                      className="h-5 w-5 rounded border-gray-300 accent-green-700 cursor-pointer"
                    />
                    {loc}
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Duration Filter */}
          <div className="mt-8 border-t border-gray-100 pt-6">
            <button
              onClick={() => setDurationOpen((o) => !o)}
              className="flex w-full items-center justify-between cursor-pointer"
            >
              <p className="text-lg font-medium text-gray-800">Duration</p>
              <ChevronDown
                className={`h-5 w-5 text-gray-400 transition-transform ${durationOpen ? "rotate-180" : ""}`}
              />
            </button>
            {durationOpen && (
              <div className="mt-4 space-y-4">
                {durations.map((dur) => (
                  <label
                    key={dur}
                    className="flex items-center gap-3 text-[15px] text-gray-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedDurations.includes(dur)}
                      onChange={() => toggleItem(dur, setSelectedDurations)}
                      className="h-5 w-5 rounded border-gray-300 accent-green-700 cursor-pointer"
                    />
                    {dur}
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Students Required Filter */}
          <div className="mt-8 border-t border-gray-100 pt-6">
            <button
              onClick={() => setStudentOpen((o) => !o)}
              className="flex w-full items-center justify-between cursor-pointer"
            >
              <p className="text-lg font-medium text-gray-800">Students Needed</p>
              <ChevronDown
                className={`h-5 w-5 text-gray-400 transition-transform ${studentOpen ? "rotate-180" : ""}`}
              />
            </button>
            {studentOpen && (
              <div className="mt-4 space-y-4">
                {studentRanges.map((range) => (
                  <label
                    key={range.label}
                    className="flex items-center gap-3 text-[15px] text-gray-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedStudentRanges.includes(range.label)}
                      onChange={() => toggleItem(range.label, setSelectedStudentRanges)}
                      className="h-5 w-5 rounded border-gray-300 accent-green-700 cursor-pointer"
                    />
                    {range.label}
                  </label>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Cards */}
        <div className="flex-1">
          <div className="mb-4 flex justify-end">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              Sort by:
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-gray-700 focus:outline-none"
              >
                <option>Newest First</option>
                <option>Oldest First</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24 text-slate-400 font-semibold">
              <div className="flex flex-col items-center gap-3">
                <div className="h-8 w-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                <span className="text-sm font-semibold">Loading problem statements...</span>
              </div>
            </div>
          ) : filteredProblemStatements.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
              {filteredProblemStatements.map((ps) => {
                return (
                  <div
                    key={ps.id}
                    onClick={() => handleSelectProject(ps)}
                    className="overflow-hidden rounded-xl border border-gray-100 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 duration-200 cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-32 w-full overflow-hidden bg-gray-50">
                        <CardImage
                          src={ps.image}
                          alt={ps.title}
                          icon={categoryIcons[ps.category] || BookOpen}
                          fallbackBg={categoryBgs[ps.category] || "from-green-400 to-green-600"}
                        />
                         <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBookmark(ps.id);
                          }}
                          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 shadow-sm hover:bg-white transition-colors cursor-pointer"
                        >
                          <Bookmark className={`h-4 w-4 ${bookmarks.includes(ps.id) ? "fill-[#15803D] text-[#15803D]" : "text-gray-600"}`} />
                        </button>
                      </div>
                      <div className="p-4">
                        <div className="flex items-center justify-between">
                          <span
                            className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                              categoryStyles[ps.category] ??
                              "bg-gray-50 text-gray-600"
                            }`}
                          >
                            {ps.category}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${ps.statusColor}`}>
                            {ps.status}
                          </span>
                        </div>
                        <h3 className="mt-2 text-[14px] font-bold leading-snug text-gray-900 min-h-[40px] line-clamp-2">
                          {ps.displayId && <span className="mr-2 bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded border border-blue-200">#{ps.displayId}</span>}
                          {ps.title}
                        </h3>
                        <div className="mt-2 flex items-center gap-1 text-sm text-gray-500">
                          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100 shrink-0">
                            <CheckCircle2 className="h-3 w-3 text-green-700" />
                          </div>
                          {isLoggedIn ? (
                            <span className="text-xs font-semibold text-gray-700 truncate">{ps.ngo}</span>
                          ) : (
                            <span className="text-xs font-semibold text-gray-700 truncate blur-[4px] select-none pointer-events-none" title="Login to view NGO">
                              {ps.ngo}
                            </span>
                          )}
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-gray-400">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            {ps.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 shrink-0" />
                            {ps.duration}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 pt-0">
                      <div className="pt-3 border-t border-gray-100">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                          <Users className="h-4 w-4 text-gray-400" />
                          {ps.studentsRequired} Students Required
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
              No problem statements found matching the selected filters.
            </div>
          )}
        </div>
      </div>
        </>
      )}
      <Footer />
    </div>
  );
}