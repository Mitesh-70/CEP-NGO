"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Bookmark,
  CheckCircle2,
  MapPin,
  Clock,
  Users,
  BookOpen,
  ArrowRight,
  FolderHeart,
  BadgeCheck
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ProblemStatement } from "@/data/problemStatements";
import ProblemStatementDetailView from "@/components/ProblemStatementDetailView";

const categoryStyles: Record<string, string> = {
  Environment: "bg-green-50 text-green-700",
  Education: "bg-orange-50 text-orange-700",
  Health: "bg-red-50 text-red-700",
};

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<ProblemStatement[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProblemStatement | null>(null);

  useEffect(() => {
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

  // Find problem statements matching bookmarked IDs
  const bookmarkedProjects = bookmarks;

  return (
    <div className="min-h-screen bg-white">
      <Header />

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
            <div className="mx-auto flex py-11 max-w-7xl items-center justify-between px-8">
              <div>
                <h1 className="text-2xl font-extrabold text-gray-900 sm:text-4xl">Bookmarked Projects</h1>
                <p className="mt-2 max-w-xl text-gray-500">
                  Track and review the problem statements you have saved. Toggle bookmarks to add or remove items.
                </p>
              </div>
              <div className="relative hidden w-96 shrink-0 md:flex items-center justify-center">
                <div className="h-10 w-28 rounded-full bg-green-40 flex items-center justify-center">
                  <FolderHeart className="h-14 w-14 text-green-700" />
                </div>
              </div>
            </div>
          </section>

          <div className="mx-auto max-w-7xl px-8 py-10">
            {bookmarkedProjects.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {bookmarkedProjects.map((ps) => (
                  <div
                    key={ps.id}
                    onClick={() => handleSelectProject(ps)}
                    className="overflow-hidden rounded-xl border border-gray-100 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 duration-200 cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-36 w-full overflow-hidden bg-gray-50">
                        {ps.image ? (
                          <img
                            src={ps.image}
                            alt={ps.title}
                            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-green-400 to-green-600 transition-transform duration-300 hover:scale-105">
                            <BookOpen className="h-12 w-12 text-white/90" />
                          </div>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBookmark(ps);
                          }}
                          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 shadow-sm hover:bg-white transition-colors cursor-pointer"
                        >
                          <Bookmark className="h-4 w-4 fill-[#15803D] text-[#15803D]" />
                        </button>
                      </div>
                      <div className="p-4">
                        <div className="flex items-center justify-between">
                          <span
                            className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${categoryStyles[ps.category] ?? "bg-gray-50 text-gray-600"
                              }`}
                          >
                            {ps.category}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${ps.statusColor}`}>
                            {ps.status}
                          </span>
                        </div>
                        <h3 className="mt-2 text-[14px] font-bold leading-snug text-gray-900 min-h-[40px] line-clamp-2">
                          {ps.title}
                        </h3>
                        <div className="mt-2 flex items-center gap-1 text-sm text-gray-500">
                          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100 shrink-0">
                            <BadgeCheck className="h-3 w-3 text-green-700" />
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
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center -mt-32">

                <img
                  src="/images-website/Empty_bookmark.svg"
                  alt="No bookmarks"
                  className="mb-8 w-112 max-w-full"
                />

                <h3 className="mb-3 text-2xl font-bold text-gray-800 uppercase tracking-wide">
                  NO BOOKMARKS
                </h3>

                <p className="mb-8 max-w-md text-sm leading-relaxed text-gray-500">
                  Save interesting problem statements to access them quickly later.
                </p>

                <Link
                  href="/problem-statements"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#116932]"
                >
                  Explore Problem Statements
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </>
      )}
      <Footer />
    </div>
  );
}
