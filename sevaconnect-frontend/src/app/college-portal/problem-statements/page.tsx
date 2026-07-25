"use client";

import { useState, useEffect } from "react";
import {
  FileText, CheckCircle2, Search, ChevronDown, Filter,
  Building2, Calendar, ArrowRight, X, Droplet, Trees,
  GraduationCap, Heart, BookOpen, SlidersHorizontal,
  Bookmark, MapPin, Clock, Laptop, Recycle, UtensilsCrossed, Users, Sprout
} from "lucide-react";
import ProblemStatementDetailView from "@/components/ProblemStatementDetailView";
import { ProblemStatement } from "@/data/problemStatements";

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

const categories = ["Environment", "Education", "Health", "Women Empowerment", "Rural Development", "Water", "Others"];
const locations = ["Pune Rural", "Pune City"];
const durations = ["2 Months", "3 Months", "4 Months", "5 Months", "6 Months"];
const studentRanges = [
  { label: "1-5 students", min: 1, max: 5 },
  { label: "6-10 students", min: 6, max: 10 },
  { label: "10+ students", min: 11, max: 999 },
];

function CardImage({ src, alt, icon: Icon, fallbackBg }: any) {
  const [error, setError] = useState(false);
  return error || !src ? (
    <div className={`relative flex h-full w-full items-center justify-center bg-gradient-to-br ${fallbackBg}`}>
      <Icon className="h-10 w-10 text-white/95" />
    </div>
  ) : (
    <img src={src} alt={alt} onError={() => setError(true)} className="h-full w-full object-cover" />
  );
}

function getIconType(category: string, title: string) {
  const c = (category + " " + title).toLowerCase();
  if (c.includes("water") || c.includes("clean") || c.includes("sanit")) return "water";
  if (c.includes("tree") || c.includes("plant") || c.includes("forest") || c.includes("green")) return "tree";
  if (c.includes("edu") || c.includes("digit") || c.includes("literat") || c.includes("school")) return "education";
  if (c.includes("health") || c.includes("mental") || c.includes("medic")) return "health";
  if (c.includes("community") || c.includes("librar") || c.includes("rural")) return "community";
  return "general";
}

function getIconConfig(iconType: string) {
  switch (iconType) {
    case "water": return { Icon: Droplet, bg: "bg-blue-50", iconColor: "text-blue-500", border: "border-blue-100" };
    case "tree": return { Icon: Trees, bg: "bg-green-50", iconColor: "text-green-600", border: "border-green-100" };
    case "education": return { Icon: GraduationCap, bg: "bg-purple-50", iconColor: "text-purple-600", border: "border-purple-100" };
    case "health": return { Icon: Heart, bg: "bg-rose-50", iconColor: "text-rose-500", border: "border-rose-100" };
    case "community": return { Icon: BookOpen, bg: "bg-orange-50", iconColor: "text-orange-500", border: "border-orange-100" };
    default: return { Icon: FileText, bg: "bg-slate-50", iconColor: "text-slate-500", border: "border-slate-100" };
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case "Applied": return "bg-amber-50 text-amber-600 border border-amber-100";
    case "Under Review": return "bg-blue-50 text-blue-600 border border-blue-100";
    case "Assigned": return "bg-green-50 text-green-600 border border-green-100";
    default: return "bg-slate-50 text-slate-600 border border-slate-100";
  }
}

export default function CollegeProblemStatementsPage() {
  const [activeTab, setActiveTab] = useState<"Available" | "Applied">("Available");
  const [allProblems, setAllProblems] = useState<any[]>([]);
  const [dummyApplied, setDummyApplied] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Available Filters
  const [availableSearch, setAvailableSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [locationOpen, setLocationOpen] = useState(true);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [durationOpen, setDurationOpen] = useState(true);
  const [selectedDurations, setSelectedDurations] = useState<string[]>([]);
  const [studentOpen, setStudentOpen] = useState(true);
  const [selectedStudentRanges, setSelectedStudentRanges] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("Newest First");
  const [bookmarks, setBookmarks] = useState<ProblemStatement[]>([]);

  // Selected State
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyForm, setApplyForm] = useState({ students: "", date: "", message: "" });
  
  // Applied View State
  const [psSearch, setPsSearch] = useState("");
  const [psFilter, setPsFilter] = useState<"All" | "Applied" | "Under Review" | "Assigned">("All");
  const [psFilterDropdownOpen, setPsFilterDropdownOpen] = useState(false);
  const [psSelectedStatement, setPsSelectedStatement] = useState<any | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const { problemStatements: psApi } = await import("@/lib/api");
        const data = await psApi.getAll();
        const mapped = data.map((ps: any) => ({
          ...ps,
          id: ps.id,
          displayId: ps.displayId,
          title: ps.title,
          category: ps.category,
          ngo: ps.ngo || "NGO Partner",
          location: ps.location,
          duration: ps.duration,
          image: ps.extraFields?.image || "",
          description: ps.description,
          studentsRequired: ps.studentsRequired,
          studentsRequiredCount: parseInt(ps.studentsRequired) || 5,
          status: ps.status === "OPEN" ? "Open" : ps.status === "UNDER_REVIEW" ? "Under Review" : "Assigned",
          statusColor: ps.status === "OPEN" ? "bg-green-50 text-green-700 border border-green-200" : ps.status === "UNDER_REVIEW" ? "bg-amber-50 text-amber-700 border border-amber-200" : "bg-purple-50 text-purple-700 border border-purple-200",
          postedOn: new Date(ps.datePosted).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
          applicationDeadline: ps.extraFields?.applicationDeadline ? new Date(ps.extraFields.applicationDeadline).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "N/A",
          expectedStartDate: ps.extraFields?.expectedStartDate ? new Date(ps.extraFields.expectedStartDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "N/A",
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
          iconType: getIconType(ps.category, ps.title),
          date: new Date(ps.datePosted).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        }));
        setAllProblems(mapped);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadData();

    if (typeof window !== "undefined") {
      const storedBookmarks = localStorage.getItem("bookmarkedStatements");
      if (storedBookmarks) {
        try { setBookmarks(JSON.parse(storedBookmarks)); } catch (e) {}
      }
      const storedApplied = sessionStorage.getItem("dummyAppliedPS");
      if (storedApplied) {
        try { setDummyApplied(JSON.parse(storedApplied)); } catch (e) {}
      }
    }
  }, []);

  const toggleBookmark = (ps: ProblemStatement) => {
    setBookmarks(prev => {
      const exists = prev.some((x) => x.id === ps.id);
      const updated = exists ? prev.filter((x) => x.id !== ps.id) : [...prev, ps];
      localStorage.setItem("bookmarkedStatements", JSON.stringify(updated));
      return updated;
    });
  };

  const toggleItem = (item: string, setter: any) => {
    setter((prev: string[]) => prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item]);
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;
    
    // Attempt to send a chat message to the NGO
    try {
      const { auth, chat, colleges } = await import("@/lib/api");
      const me = await auth.me();
      
      let phone = "[Contact Number]";
      try {
        const profileResponse = await colleges.getProfile();
        if (profileResponse.success && profileResponse.data?.extraFields?.phone) {
          phone = profileResponse.data.extraFields.phone;
        }
      } catch (e) {
        console.error("Failed to fetch college profile for phone number", e);
      }
      
      const collegeName = me?.name || "College Representative";
      const email = me?.email || "[Email Address]";
      const dateFormatted = applyForm.date ? new Date(applyForm.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : "[DD Month YYYY]";
      
      const messageContent = `Dear ${selectedProject.ngo},

Greetings from ${collegeName}!

We are pleased to inform you that a team of ${applyForm.students} students from our institution is interested in working on your problem statement titled "${selectedProject.title}" as part of our project/internship initiative.

Team Details:

Number of Students: ${applyForm.students}
Problem Statement: ${selectedProject.title}
Suggested Start Date: ${dateFormatted}

${applyForm.message}

We look forward to your positive response and a successful collaboration.

Thank you.

Best regards,

${collegeName}
Email: ${email}
Phone: ${phone}`;
      
      if (selectedProject.ngoRepUserId) {
        await chat.sendMessage(selectedProject.ngoRepUserId, messageContent);
      }
    } catch (err) {
      console.error("Failed to send application message to NGO", err);
    }
    
    const dummyApp = {
      id: selectedProject.id,
      dummyDetails: applyForm
    };
    
    setDummyApplied(prev => {
      const updated = [...prev, dummyApp];
      sessionStorage.setItem("dummyAppliedPS", JSON.stringify(updated));
      return updated;
    });

    // Also increment the local count
    setAllProblems(prev => prev.map(p => {
      if (p.id === selectedProject.id) {
        return { ...p, applicationsCount: (p.applicationsCount || 0) + parseInt(applyForm.students || "0") };
      }
      return p;
    }));
    
    setShowApplyModal(false);
    setSelectedProject(null);
    setActiveTab("Applied");
  };

  // Prepare data for Available Tab
  const dummyAppliedIds = dummyApplied.map(d => d.id);
  const availableProblems = allProblems
    .filter(ps => ps.status === "Open" && !dummyAppliedIds.includes(ps.id))
    .filter(ps => {
      const matchesSearch = availableSearch === "" || ps.displayId?.includes(availableSearch) || ps.title.toLowerCase().includes(availableSearch.toLowerCase());
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(ps.category);
      const matchesLocation = selectedLocations.length === 0 || selectedLocations.includes(ps.location);
      const matchesDuration = selectedDurations.length === 0 || selectedDurations.includes(ps.duration);
      const matchesStudents = selectedStudentRanges.length === 0 || studentRanges
        .filter(r => selectedStudentRanges.includes(r.label))
        .some(r => ps.studentsRequiredCount >= r.min && ps.studentsRequiredCount <= r.max);
      return matchesSearch && matchesCategory && matchesLocation && matchesDuration && matchesStudents;
    })
    .sort((a, b) => sortBy === "Newest First" ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title));

  // Prepare data for Applied Tab
  const appliedProblemsList = allProblems
    .filter(ps => dummyAppliedIds.includes(ps.id) || ps.status !== "Open")
    .map(ps => ({
      ...ps,
      status: dummyAppliedIds.includes(ps.id) ? "Applied" : ps.status,
    }))
    .filter(p => {
      const matchSearch = p.title.toLowerCase().includes(psSearch.toLowerCase()) || p.description.toLowerCase().includes(psSearch.toLowerCase());
      const matchFilter = psFilter === "All" || p.status === psFilter;
      return matchSearch && matchFilter;
    });

  const appliedList = appliedProblemsList.filter(p => p.status === "Applied" || p.status === "Under Review");
  const grantedList = appliedProblemsList.filter(p => p.status === "Assigned");
  const totalApplied = appliedList.length;
  const totalGranted = grantedList.length;

  if (selectedProject && !showApplyModal) {
    return (
      <div className="space-y-6">
        <ProblemStatementDetailView
          project={selectedProject}
          onBack={() => setSelectedProject(null)}
          isLoggedIn={true}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 flex justify-center mt-[-20px] relative z-10">
          <button 
            onClick={() => setShowApplyModal(true)}
            className="bg-[#1e40af] hover:bg-blue-800 text-white px-10 py-3.5 rounded-xl font-bold shadow-lg transition-colors text-lg cursor-pointer"
          >
            Apply for this Problem Statement
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 animate-in fade-in duration-150">
      <div className="flex items-center justify-between border-b border-gray-200">
        <div className="flex gap-8">
          <button
            onClick={() => setActiveTab("Available")}
            className={`pb-4 text-[15px] font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === "Available" ? "border-[#1e40af] text-[#1e40af]" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            Available Problem Statements
          </button>
          <button
            onClick={() => setActiveTab("Applied")}
            className={`pb-4 text-[15px] font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === "Applied" ? "border-[#1e40af] text-[#1e40af]" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            Applied Problem Statements
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400 font-semibold">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">Loading problem statements...</span>
          </div>
        </div>
      ) : activeTab === "Available" ? (
        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar filters */}
          <aside className="w-full md:w-64 shrink-0 bg-white p-5 rounded-2xl shadow-sm border border-slate-100 h-fit">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Filters</h3>
              <button
                onClick={() => {
                  setSelectedCategories([]); setSelectedLocations([]); setSelectedDurations([]); setSelectedStudentRanges([]);
                }}
                className="text-xs text-blue-700 hover:underline font-bold cursor-pointer"
              >
                Clear All
              </button>
            </div>

            <div className="mb-6 border-b border-gray-100 pb-5">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by ID or Title..."
                  value={availableSearch}
                  onChange={(e) => setAvailableSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="mb-6">
              <div className="flex items-center justify-between cursor-default">
                <p className="text-sm font-bold text-gray-800">Categories</p>
              </div>
              <div className="mt-3 space-y-3">
                <label className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer">
                  <input type="checkbox" checked={selectedCategories.length === 0} onChange={() => setSelectedCategories([])} className="h-4 w-4 rounded border-gray-300 accent-blue-700 cursor-pointer" />
                  All Categories
                </label>
                {categories.map((cat) => (
                  <label key={cat} className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer">
                    <input type="checkbox" checked={selectedCategories.includes(cat)} onChange={() => toggleItem(cat, setSelectedCategories)} className="h-4 w-4 rounded border-gray-300 accent-blue-700 cursor-pointer" />
                    {cat}
                  </label>
                ))}
              </div>
            </div>

            <div className="mb-6 border-t border-gray-100 pt-5">
              <button onClick={() => setLocationOpen(o => !o)} className="flex w-full items-center justify-between cursor-pointer">
                <p className="text-sm font-bold text-gray-800">Location</p>
                <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${locationOpen ? "rotate-180" : ""}`} />
              </button>
              {locationOpen && (
                <div className="mt-3 space-y-3">
                  {locations.map((loc) => (
                    <label key={loc} className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer">
                      <input type="checkbox" checked={selectedLocations.includes(loc)} onChange={() => toggleItem(loc, setSelectedLocations)} className="h-4 w-4 rounded border-gray-300 accent-blue-700 cursor-pointer" />
                      {loc}
                    </label>
                  ))}
                </div>
              )}
            </div>
            
            <div className="mb-6 border-t border-gray-100 pt-5">
              <button onClick={() => setDurationOpen(o => !o)} className="flex w-full items-center justify-between cursor-pointer">
                <p className="text-sm font-bold text-gray-800">Duration</p>
                <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${durationOpen ? "rotate-180" : ""}`} />
              </button>
              {durationOpen && (
                <div className="mt-3 space-y-3">
                  {durations.map((dur) => (
                    <label key={dur} className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer">
                      <input type="checkbox" checked={selectedDurations.includes(dur)} onChange={() => toggleItem(dur, setSelectedDurations)} className="h-4 w-4 rounded border-gray-300 accent-blue-700 cursor-pointer" />
                      {dur}
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-gray-100 pt-5">
              <button onClick={() => setStudentOpen(o => !o)} className="flex w-full items-center justify-between cursor-pointer">
                <p className="text-sm font-bold text-gray-800">Students Needed</p>
                <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${studentOpen ? "rotate-180" : ""}`} />
              </button>
              {studentOpen && (
                <div className="mt-3 space-y-3">
                  {studentRanges.map((range) => (
                    <label key={range.label} className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer">
                      <input type="checkbox" checked={selectedStudentRanges.includes(range.label)} onChange={() => toggleItem(range.label, setSelectedStudentRanges)} className="h-4 w-4 rounded border-gray-300 accent-blue-700 cursor-pointer" />
                      {range.label}
                    </label>
                  ))}
                </div>
              )}
            </div>
          </aside>

          {/* Cards */}
          <div className="flex-1">
            <div className="mb-5 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">Available ({availableProblems.length})</h2>
              <div className="flex items-center gap-2 text-sm text-gray-500 font-semibold">
                Sort by:
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="rounded-xl border border-gray-200 px-3 py-1.5 text-gray-700 focus:outline-none focus:border-blue-500 shadow-xs cursor-pointer">
                  <option>Newest First</option>
                  <option>Oldest First</option>
                </select>
              </div>
            </div>

            {availableProblems.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {availableProblems.map((ps) => (
                  <div key={ps.id} onClick={() => setSelectedProject(ps)} className="overflow-hidden bg-white rounded-2xl border border-gray-100 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer flex flex-col justify-between">
                    <div>
                      <div className="relative h-36 w-full overflow-hidden bg-gray-50">
                        <CardImage src={ps.image} alt={ps.title} icon={categoryIcons[ps.category] || BookOpen} fallbackBg={categoryBgs[ps.category] || "from-blue-400 to-blue-600"} />
                        <button onClick={(e) => { e.stopPropagation(); toggleBookmark(ps); }} className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 shadow-sm hover:bg-white transition-colors cursor-pointer">
                          <Bookmark className={`h-4 w-4 ${bookmarks.some(b => b.id === ps.id) ? "fill-[#1e40af] text-[#1e40af]" : "text-gray-600"}`} />
                        </button>
                      </div>
                      <div className="p-4">
                        <div className="flex items-center justify-between">
                          <span className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${categoryStyles[ps.category] ?? "bg-gray-50 text-gray-600"}`}>
                            {ps.category}
                          </span>
                        </div>
                        <h3 className="mt-3 text-[15px] font-bold leading-snug text-gray-900 min-h-[44px] line-clamp-2">
                          {ps.displayId && <span className="mr-2 bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded border border-blue-200">#{ps.displayId}</span>}
                          {ps.title}
                        </h3>
                        <div className="mt-2.5 flex items-center gap-1.5 text-sm text-gray-500">
                          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-50 shrink-0">
                            <Building2 className="h-3 w-3 text-blue-700" />
                          </div>
                          <span className="text-xs font-bold text-gray-700 truncate">{ps.ngo}</span>
                        </div>
                        <div className="mt-4 flex items-center justify-between text-[11px] font-bold text-gray-400">
                          <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 shrink-0" />{ps.location}</span>
                          <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 shrink-0" />{ps.duration}</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 pt-0">
                      <div className="pt-3 border-t border-gray-100 text-center text-xs font-bold text-[#1e40af] flex items-center justify-center gap-1.5 group">
                        View Details <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center text-gray-500 bg-white rounded-2xl border border-dashed border-gray-200">
                No problem statements found matching the selected filters.
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Applied Tab Content */
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5 relative overflow-hidden">
              <div className="h-16 w-16 bg-amber-50 border border-amber-100 rounded-2xl flex items-center justify-center shrink-0 relative z-10"><FileText className="h-8 w-8 text-amber-600" /></div>
              <div className="relative z-10">
                <h3 className="text-5xl font-extrabold text-amber-600 leading-none">{totalApplied}</h3>
                <p className="text-lg font-bold text-gray-800 mt-1">Applied</p>
                <p className="text-sm text-gray-400 font-medium">Problem statements your college has applied for.</p>
              </div>
              <div className="absolute right-4 bottom-2 opacity-[0.05] pointer-events-none select-none"><Building2 className="h-28 w-28 text-amber-600" /></div>
            </div>
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5 relative overflow-hidden">
              <div className="h-16 w-16 bg-green-50 border border-green-100 rounded-2xl flex items-center justify-center shrink-0 relative z-10"><CheckCircle2 className="h-8 w-8 text-green-600" /></div>
              <div className="relative z-10">
                <h3 className="text-5xl font-extrabold text-green-600 leading-none">{totalGranted}</h3>
                <p className="text-lg font-bold text-gray-800 mt-1">Granted / Assigned</p>
                <p className="text-sm text-gray-400 font-medium">Problem statements approved and assigned to your college.</p>
              </div>
              <div className="absolute right-4 bottom-2 opacity-[0.05] pointer-events-none select-none"><Building2 className="h-28 w-28 text-green-600" /></div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
            <div className="relative flex-grow min-w-[200px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input type="text" value={psSearch} onChange={e => setPsSearch(e.target.value)} placeholder="Search applied statements..." className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-gray-700 font-medium outline-none transition focus:border-[#1e40af] focus:bg-white" />
            </div>
            <div className="relative">
              <button onClick={() => setPsFilterDropdownOpen(v => !v)} className="flex items-center gap-2 border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-slate-50 transition shadow-xs cursor-pointer">
                <SlidersHorizontal className="h-4 w-4 text-gray-500" /> Filter <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${psFilterDropdownOpen ? "rotate-180" : ""}`} />
              </button>
              {psFilterDropdownOpen && (
                <div className="absolute top-full mt-2 right-0 bg-white border border-slate-150 rounded-2xl shadow-xl py-2 z-50 w-44 animate-in fade-in slide-in-from-top-2 duration-150">
                  {(["All", "Applied", "Under Review", "Assigned"] as const).map(opt => (
                    <button key={opt} onClick={() => { setPsFilter(opt); setPsFilterDropdownOpen(false); }} className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50 transition cursor-pointer ${psFilter === opt ? "text-[#1e40af]" : "text-gray-700"}`}>
                      <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${opt === "All" ? "bg-blue-400" : opt === "Applied" ? "bg-amber-400" : opt === "Under Review" ? "bg-orange-400" : "bg-green-500"}`} /> {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {appliedList.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-[#1e40af]" /><h3 className="text-base font-bold text-gray-800">Applied Problem Statements ({appliedList.length})</h3></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {appliedList.map(ps => {
                  const { Icon, bg, iconColor, border } = getIconConfig(ps.iconType);
                  return (
                    <div key={ps.id} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className={`h-11 w-11 rounded-xl ${bg} border ${border} flex items-center justify-center shrink-0`}><Icon className={`h-5 w-5 ${iconColor}`} /></div>
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${getStatusBadge(ps.status)}`}>{ps.status}</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 text-[15px] leading-snug">{ps.title}</h4>
                        <div className="flex items-center gap-1.5 mt-1.5"><Calendar className="h-3.5 w-3.5 text-gray-400" /><span className="text-xs text-gray-400 font-semibold">{ps.date}</span></div>
                      </div>
                      <p className="text-[13px] text-slate-500 font-medium leading-relaxed line-clamp-3">{ps.description}</p>
                      <div className="flex items-center justify-between pt-1 border-t border-slate-50 mt-auto">
                        <div className="flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5 text-gray-400" /><span className="text-xs font-semibold text-gray-500">{ps.ngo}</span></div>
                        <button onClick={() => setPsSelectedStatement(ps)} className="text-xs font-bold text-[#1e40af] hover:text-blue-800 flex items-center gap-1 transition cursor-pointer">View Details <ArrowRight className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {grantedList.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-green-600" /><h3 className="text-base font-bold text-gray-800">Granted / Assigned ({grantedList.length})</h3></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {grantedList.map(ps => {
                  const { Icon, bg, iconColor, border } = getIconConfig(ps.iconType);
                  return (
                    <div key={ps.id} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className={`h-11 w-11 rounded-xl ${bg} border ${border} flex items-center justify-center shrink-0`}><Icon className={`h-5 w-5 ${iconColor}`} /></div>
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${getStatusBadge(ps.status)}`}>{ps.status}</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 text-[15px] leading-snug">{ps.title}</h4>
                        <div className="flex items-center gap-1.5 mt-1.5"><Calendar className="h-3.5 w-3.5 text-gray-400" /><span className="text-xs text-gray-400 font-semibold">{ps.date}</span></div>
                      </div>
                      <p className="text-[13px] text-slate-500 font-medium leading-relaxed line-clamp-3">{ps.description}</p>
                      <div className="flex items-center justify-between pt-1 border-t border-slate-50 mt-auto">
                        <div className="flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5 text-gray-400" /><span className="text-xs font-semibold text-gray-500">{ps.ngo}</span></div>
                        <button onClick={() => setPsSelectedStatement(ps)} className="text-xs font-bold text-[#1e40af] hover:text-blue-800 flex items-center gap-1 transition cursor-pointer">View Details <ArrowRight className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {appliedProblemsList.length === 0 && (
            <div className="flex flex-col items-center justify-center bg-white border border-slate-100 rounded-2xl p-10 text-center shadow-xs min-h-[400px]">
              <img 
                src="/images-website/no_applied.svg" 
                alt="No applied problem statements" 
                className="w-80 max-w-full h-auto mb-6 object-contain"
              />
              <h3 className="text-xl font-bold text-gray-900 mb-2 uppercase tracking-wide">Start Applying</h3>
              <p className="text-sm text-gray-500 font-medium max-w-sm">You haven't applied to any problem statements yet.</p>
            </div>
          )}
        </div>
      )}

      {/* Applied Statement Detail Modal */}
      {psSelectedStatement && (() => {
        const { Icon, bg, iconColor, border } = getIconConfig(psSelectedStatement.iconType);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-150" onClick={() => setPsSelectedStatement(null)}>
            <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-7 relative animate-in zoom-in-95 duration-150" onClick={e => e.stopPropagation()}>
              <button onClick={() => setPsSelectedStatement(null)} className="absolute top-5 right-5 h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-gray-500 transition cursor-pointer"><X className="h-4 w-4" /></button>
              <div className={`h-14 w-14 rounded-2xl ${bg} border ${border} flex items-center justify-center mb-5`}><Icon className={`h-7 w-7 ${iconColor}`} /></div>
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${getStatusBadge(psSelectedStatement.status)}`}>{psSelectedStatement.status}</span>
                <span className="flex items-center gap-1 text-xs text-gray-400 font-semibold"><Calendar className="h-3.5 w-3.5" /> {psSelectedStatement.date}</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 leading-snug mb-3">{psSelectedStatement.title}</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed mb-5">{psSelectedStatement.description}</p>
              <div className="flex items-center gap-2 pt-4 border-t border-slate-100">
                <Building2 className="h-4 w-4 text-gray-400" /><span className="text-sm font-bold text-[#1e40af]">{psSelectedStatement.ngo}</span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Apply Form Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150" onClick={() => setShowApplyModal(false)}>
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-7 relative animate-in zoom-in-95 duration-150" onClick={e => e.stopPropagation()}>
            <button onClick={() => setShowApplyModal(false)} className="absolute top-5 right-5 h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-gray-500 transition cursor-pointer"><X className="h-4 w-4" /></button>
            <h3 className="text-xl font-extrabold text-gray-900 mb-1">Apply for Project</h3>
            <p className="text-sm text-gray-500 font-medium mb-6">Complete the details below to submit your interest.</p>
            
            <form onSubmit={handleApplySubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Number of Students</label>
                <input type="number" required value={applyForm.students} onChange={e => setApplyForm({...applyForm, students: e.target.value})} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition outline-none" placeholder="e.g. 5" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Proposed Start Date</label>
                <input type="date" required value={applyForm.date} onChange={e => setApplyForm({...applyForm, date: e.target.value})} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Message to NGO</label>
                <textarea required value={applyForm.message} onChange={e => setApplyForm({...applyForm, message: e.target.value})} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition outline-none min-h-[100px] resize-none" placeholder="Briefly describe why your college is a good fit..." />
              </div>
              <div className="pt-2">
                <button type="submit" className="w-full bg-[#1e40af] hover:bg-blue-800 text-white rounded-xl py-3.5 font-bold shadow-md transition-colors text-sm cursor-pointer">
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
