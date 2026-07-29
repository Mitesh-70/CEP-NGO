"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Search, MapPin, ChevronDown, Building2, BadgeCheck, GraduationCap } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import type { CollegePublic } from "@/lib/api";
import { SocialIconList } from "@/components/SocialIcons";

// ── Types ──────────────────────────────────────────────────────────────────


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

// ── Social SVG Icons ───────────────────────────────────────────────────────

function FbIcon() {
  return <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>;
}
function IgIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>;
}
function LiIcon() {
  return <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>;
}
function TwIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>;
}
function YtIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.4 19.6C5.12 20 12 20 12 20s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon fill="white" stroke="none" points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>;
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function CollegesPage() {
  const [collegeList, setCollegeList] = useState<CollegePublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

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

  const filtered = useMemo(() => {
    return collegeList.filter((college) => {
      return (
        searchQuery.trim() === "" ||
        college.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        college.affiliatedUniversity.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (college.departments ?? []).some((d) =>
          d.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    });
  }, [searchQuery, collegeList]);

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

      <div className="mx-auto max-w-7xl px-8 pb-14">
        {/* College list */}
        <div className="pt-8">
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
                  : "No colleges match your search query."}
              </p>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-500 mb-6 font-medium">
                Showing {filtered.length} of {collegeList.length} college{collegeList.length !== 1 ? "s" : ""}
              </p>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((college) => (
                  <Link
                    key={college.id}
                    href={`/colleges/${college.id}`}
                    className="flex flex-col rounded-2xl border border-gray-150 bg-white p-6 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <CollegeLogo name={college.name} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {(college.approvalStatus === "APPROVED" || college.verificationStatus === "ACTIVE") && (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-blue-700">
                              <BadgeCheck className="h-3.5 w-3.5" /> Verified
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-bold text-gray-900 leading-snug mt-1 line-clamp-2">{college.name}</h3>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 text-sm text-gray-500 font-medium mb-4 flex-grow">
                      <span className="flex items-start gap-1.5">
                        <GraduationCap className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                        <span className="line-clamp-2">{college.affiliatedUniversity}</span>
                      </span>
                      {college.location && (
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="line-clamp-1">{college.location}</span>
                        </span>
                      )}
                    </div>

                    {(college.departments ?? []).length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-4 border-t border-gray-50">
                        {(college.departments ?? []).slice(0, 3).map((dept) => (
                          <span
                            key={dept}
                            className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-700"
                          >
                            {dept}
                          </span>
                        ))}
                        {(college.departments ?? []).length > 3 && (
                          <span className="rounded-full bg-gray-50 px-2 py-0.5 text-[10px] font-semibold text-gray-500">
                            +{(college.departments ?? []).length - 3} more
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-4 pt-3 border-t border-gray-50">
                      {/* Social icons */}
                      {(college.facebook || college.instagram || college.linkedin || college.twitter || college.youtube) && (
                        <div className="mb-3">
                          <SocialIconList socials={college} size="sm" />
                        </div>
                      )}
                      <div className="flex justify-between items-center">
                        <span
                          className={`shrink-0 rounded-md px-2.5 py-0.5 text-[11px] font-bold ${
                            (college.approvalStatus === "APPROVED" || college.verificationStatus === "ACTIVE")
                              ? "bg-green-50 text-green-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {(college.approvalStatus === "APPROVED" || college.verificationStatus === "ACTIVE") ? "Active" : "Pending"}
                        </span>
                        <span className="text-[11px] text-blue-600 font-semibold">View Profile →</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}