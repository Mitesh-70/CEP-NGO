"use client";

import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  FileText,
  Users,
  Building,
  GraduationCap,
  ArrowRight,
  Bookmark,
  MapPin,
  Clock,
  BadgeCheck,
  ChevronRight,
  Droplet,
  Laptop,
  UtensilsCrossed,
  Sprout,
  BookOpen,
} from "lucide-react";
import { useState, useEffect } from "react";
import { ProblemStatement } from "@/data/problemStatements";
import ProblemStatementDetailView from "@/components/ProblemStatementDetailView";

const categoryStyles: Record<string, string> = {
  Environment: "bg-green-50 text-green-700",
  Education: "bg-orange-50 text-orange-700",
  Health: "bg-red-50 text-red-700",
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

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProblemStatement | null>(null);
  const [bookmarks, setBookmarks] = useState<ProblemStatement[]>([]);
  
  const [latestProblemStatements, setLatestProblemStatements] = useState<ProblemStatement[]>([]);
  const [stats, setStats] = useState([
    { icon: FileText, iconBg: "bg-green-50", iconColor: "text-green-600", value: "0", label: "Problem Statements" },
    { icon: Users, iconBg: "bg-emerald-50", iconColor: "text-emerald-600", value: "0", label: "NGOs Involved" },
    { icon: Building, iconBg: "bg-teal-50", iconColor: "text-teal-600", value: "0", label: "Colleges Engaged" },
    { icon: GraduationCap, iconBg: "bg-green-50", iconColor: "text-green-600", value: "0", label: "Students Impacted" },
  ]);
  const [loading, setLoading] = useState(true);

  // Fetch live problem statements from backend API
  const fetchLandingData = async () => {
    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      const data = await psApi.getPublic();

      const mapped: ProblemStatement[] = data.map((ps: any) => {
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
          image: ps.image || "",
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

      // Show latest 4 problem statements
      setLatestProblemStatements(mapped.slice(0, 4));

      // Calculate dynamic statistics
      const uniqueNGOs = new Set(data.map((p: any) => p.ngo)).size;
      const totalStudents = data.reduce((sum: number, p: any) => {
        const val = parseInt(p.studentsRequired.toString().match(/\d+/)?.[0] || "5");
        return sum + val;
      }, 0);

      setStats([
        { icon: FileText, iconBg: "bg-green-50", iconColor: "text-green-600", value: String(data.length), label: "Problem Statements" },
        { icon: Users, iconBg: "bg-emerald-50", iconColor: "text-emerald-600", value: String(uniqueNGOs), label: "NGOs Involved" },
        { icon: Building, iconBg: "bg-teal-50", iconColor: "text-teal-600", value: "3", label: "Colleges Engaged" },
        { icon: GraduationCap, iconBg: "bg-green-50", iconColor: "text-green-600", value: String(totalStudents), label: "Students Impacted" },
      ]);

    } catch (err) {
      console.error("Failed to load landing data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLandingData();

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

  const toggleBookmark = (ps: ProblemStatement) => {
    setBookmarks((prev) => {
      const exists = prev.some((x) => x.id === ps.id);
      const updated = exists ? prev.filter((x) => x.id !== ps.id) : [...prev, ps];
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

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Sticky header always visible */}
      <Header />

      {/* Detail view replaces home content when a project is selected */}
      {selectedProject ? (
        <ProblemStatementDetailView
          project={selectedProject}
          onBack={handleBack}
          isLoggedIn={isLoggedIn}
        />
      ) : (
        <main className="flex-grow">
          {/* Hero Section */}
          <section className="relative bg-[#f8fcf8] pt-16 pb-32 px-8 overflow-hidden">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10">
              {/* Left Content */}
              <div className="max-w-2xl">
                <h1 className="text-[52px] font-extrabold text-gray-900 leading-[1.1] mb-6">
                  Bridging NGOs and Colleges Together<br />
                  for a Better <span className="text-[#15803D]">Tomorrow</span>
                </h1>
                <p className="text-lg text-gray-600 mb-8 leading-relaxed max-w-xl">
                  Discover meaningful projects, connect with verified NGOs and
                  colleges, and work together to create a positive impact in communities.
                </p>

                <div className="flex items-center gap-4">
                  <Link
                    href="/problem-statements"
                    className="rounded-lg bg-[#15803D] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-300 hover:bg-[#116932] shadow-sm"
                  >
                    Explore Problem Statements
                  </Link>
                  <Link
                    href="/ngos"
                    className="rounded-lg border border-[#15803D] bg-white px-6 py-3.5 text-[15px] font-semibold text-[#15803D] transition-colors duration-300 hover:bg-green-50 shadow-sm"
                  >
                    Explore NGOs &amp; Colleges
                  </Link>
                </div>
              </div>

              {/* Right Illustration */}
              <div className="hidden lg:block relative flex-1 h-[320px]">
                <img
                  src="/images-website/home_environment_svg.svg"
                  className="absolute right-0 top-[50%] -translate-y-1/2 w-[500px] h-auto object-contain"
                  alt="People planting trees"
                />
              </div>
            </div>
          </section>

          {/* Floating Stats Bar */}
          <div className="max-w-7xl mx-auto px-8 relative z-20 -mt-16 mb-16">
            <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 flex flex-wrap items-center justify-between gap-8 border border-gray-100">
              {stats.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div key={idx} className="flex items-center gap-5 flex-1 min-w-[200px]">
                    <div className={`h-12 w-12 rounded-xl ${stat.iconBg} flex items-center justify-center shrink-0`}>
                      <Icon className={`h-6 w-6 ${stat.iconColor}`} strokeWidth={2} />
                    </div>
                    <div>
                      <h4 className="text-2xl font-bold text-gray-900">{stat.value}</h4>
                      <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Latest Problem Statements Section */}
          <section className="max-w-[1400px] mx-auto px-8 pb-20 relative">
            <div className="flex items-end justify-between mb-8">
              <h2 className="text-[26px] font-bold text-gray-900">Latest Problem Statements</h2>
              <Link
                href="/problem-statements"
                className="text-sm font-semibold text-[#15803D] hover:underline flex items-center gap-1"
              >
                View All Problem Statements <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              {latestProblemStatements.map((ps, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSelectProject(ps)}
                  className="group flex flex-col bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 overflow-hidden cursor-pointer"
                >
                  {/* Image & Bookmark */}
                  <div className="relative h-44 w-full bg-gray-100 shrink-0 overflow-hidden">
                    {ps.image ? (
                      <img
                        src={ps.image}
                        alt={ps.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className={`h-full w-full flex items-center justify-center bg-gradient-to-br ${categoryBgs[ps.category] || "from-green-400 to-green-600"} transition-transform duration-300 group-hover:scale-105`}>
                        {(() => { const Icon = categoryIcons[ps.category] || BookOpen; return <Icon className="h-12 w-12 text-white/90" />; })()}
                      </div>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark(ps);
                      }}
                      className="absolute top-3 right-3 h-8 w-8 bg-white rounded-lg shadow-sm flex items-center justify-center hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      <Bookmark className={`h-4 w-4 ${bookmarks.some(b => b.id === ps.id) ? "fill-[#15803D] text-[#15803D]" : "text-gray-600"}`} />
                    </button>
                  </div>

                  {/* Content */}
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center justify-between mb-3">
                      <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider ${categoryStyles[ps.category] || "bg-gray-50 text-gray-600"}`}>
                        {ps.category}
                      </span>
                      <span className={`px-3 py-1 rounded-md text-[11px] font-bold ${ps.statusColor}`}>
                        {ps.status}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-gray-900 leading-snug mb-3 line-clamp-2">
                      {ps.displayId && <span className="mr-2 bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded border border-blue-200">#{ps.displayId}</span>}
                      {ps.title}
                    </h3>

                    {/* NGO Name — blurred when not logged in */}
                    <div className="flex items-center gap-1.5 mb-2.5">
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100 shrink-0">
                        <BadgeCheck className="h-3 w-3 text-green-700" />
                      </div>
                      {isLoggedIn ? (
                        <span className="text-xs font-semibold text-gray-700">{ps.ngo}</span>
                      ) : (
                        <span
                          className="text-xs font-semibold text-gray-700 blur-[5px] select-none pointer-events-none"
                          title="Login to view NGO"
                        >
                          {ps.ngo}
                        </span>
                      )}
                      <BadgeCheck className="h-3.5 w-3.5 text-green-600 shrink-0" />
                    </div>

                    <div className="flex items-center gap-4 text-xs font-medium text-gray-500 mb-4">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" />
                        {ps.location}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        {ps.duration}
                      </div>
                    </div>

                    <p className="text-sm text-gray-600 leading-relaxed mb-6 line-clamp-2">
                      {ps.description}
                    </p>

                    <div className="mt-auto pt-4 border-t border-gray-100">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                        <Users className="h-4 w-4 text-gray-400" />
                        {ps.studentsRequired} Students Required
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Right chevron (decorative) */}
            <button className="absolute right-3 top-1/2 -translate-y-1/2 mt-8 h-10 w-10 bg-white border border-gray-100 shadow-md rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors z-10 hidden xl:flex">
              <ChevronRight className="h-5 w-5" />
            </button>
          </section>
        </main>
      )}
      <Footer />
    </div>
  );
}
