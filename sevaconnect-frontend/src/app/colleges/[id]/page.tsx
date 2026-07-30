"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  Mail,
  GraduationCap,
  ShieldCheck,
  Users,
  BookOpen,
  Layers,
  FileText,
  Globe,
  Eye,
  Target,
  BookMarked,
  Phone,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import type { CollegePublic } from "@/lib/api";
import { SocialIconList } from "@/components/SocialIcons";

// ── Cover image ────────────────────────────────────────────────────────────

function CoverImage({ src, alt }: { src: string; alt: string }) {
  const [error, setError] = useState(false);
  return error || !src ? (
    <div className="h-full w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-700 flex items-center justify-center">
      <Building2 className="h-16 w-16 text-white/20" />
    </div>
  ) : (
    <img src={src} alt={alt} onError={() => setError(true)} className="h-full w-full object-cover" />
  );
}

// ── Initials logo ──────────────────────────────────────────────────────────

function CollegeInitials({ name }: { name: string }) {
  const initials =
    name.split(" ").filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]).join("").toUpperCase() ||
    name.slice(0, 2).toUpperCase();
  return (
    <div className="h-full w-full flex items-center justify-center bg-blue-50 text-blue-700 font-extrabold text-2xl">
      {initials}
    </div>
  );
}

// ── Detail row helper for full specs grid ──────────────────────────────────

function DetailRow({ label, value }: { label: string; value: string | string[] }) {
  if (!value || (Array.isArray(value) && value.length === 0)) return null;
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</span>
      {Array.isArray(value) ? (
        <div className="flex flex-wrap gap-1.5 mt-1">
          {value.map((v) => (
            <span key={v} className="px-3 py-0.5 bg-blue-50 border border-blue-100 text-blue-700 rounded-full text-xs font-bold">{v}</span>
          ))}
        </div>
      ) : (
        <span className="text-[13.5px] font-semibold text-slate-800">{value}</span>
      )}
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────

export default function CollegeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [college, setCollege] = useState<CollegePublic | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"about" | "departments">("about");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const load = async () => {
      try {
        const { colleges: collegeApi } = await import("@/lib/api");
        const data = await collegeApi.getById(id);
        setCollege(data);
      } catch (err: any) {
        setError(err?.message || "Failed to load college details.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="flex flex-col items-center justify-center py-40 gap-3 text-slate-400">
          <div className="h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold">Loading college details…</span>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !college) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="flex flex-col items-center justify-center py-40 gap-4 text-slate-400">
          <Building2 className="h-14 w-14 text-gray-200" />
          <p className="font-semibold text-gray-500">{error || "College not found."}</p>
          <button onClick={() => router.push("/colleges")}
            className="px-5 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition">
            Back to Colleges
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  const isVerified = college.approvalStatus === "APPROVED" || college.verificationStatus === "ACTIVE";
  const hasSocials = college.facebook || college.instagram || college.linkedin || college.twitter || college.youtube;
  const hasDepts = (college.departments ?? []).length > 0;
  const focusAreas = college.focusAreas ?? [];

  return (
    <div className="min-h-screen bg-[#f8f9fa] font-sans text-slate-800">
      <Header />

      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-16">

        {/* Breadcrumbs matching NGO layout */}
        <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-400 mb-3.5 select-none">
          <Link href="/" className="hover:text-blue-600 transition-colors flex items-center gap-1">
            <span>Home</span>
          </Link>
          <span className="text-slate-300">&gt;</span>
          <Link href="/colleges" className="hover:text-blue-600 transition-colors">
            <span>Colleges</span>
          </Link>
          <span className="text-slate-300">&gt;</span>
          <span className="text-slate-600 font-semibold truncate max-w-[280px]">{college.name}</span>
        </div>

        {/* Outer Card - Matching NGO structure */}
        <div className="w-full bg-white rounded-2xl border border-slate-200/70 shadow-2xs overflow-hidden">

          {/* Header Block with Logo & Profile Info */}
          <div className="px-6 sm:px-8 pt-6 pb-0">
            {/* Circular Logo Avatar */}
            <div className="mb-4">
              <div className="h-[90px] w-[90px] rounded-full border-[3px] border-slate-100 shadow-sm flex items-center justify-center bg-white overflow-hidden shrink-0">
                {college.logoUrl ? (
                  <img src={college.logoUrl} alt={college.name} className="h-full w-full object-cover" />
                ) : (
                  <CollegeInitials name={college.name} />
                )}
              </div>
            </div>

            {/* Name + Badges + Action Buttons Row */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{college.name}</h1>
                  {isVerified && (
                    <span className="inline-flex items-center justify-center text-blue-600" title="Verified College">
                      <CheckCircle2 className="h-5.5 w-5.5 fill-blue-600 text-white" />
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="px-2.5 py-0.5 rounded-md font-semibold bg-blue-50 text-blue-700 border border-blue-100/60">
                    {college.collegeType || "College"}
                  </span>
                  {college.affiliatedUniversity && (
                    <span className="flex items-center gap-1 font-medium text-slate-500">
                      <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
                      {college.affiliatedUniversity}
                    </span>
                  )}
                  {college.estYear && (
                    <span className="flex items-center gap-1 font-medium text-slate-500">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      Est. {college.estYear}
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons matching NGO structure */}
              <div className="flex items-center gap-2.5 shrink-0 pt-1 md:pt-0">
                {college.website && (
                  <a
                    href={college.website.startsWith("http") ? college.website : `https://${college.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-lg border border-blue-600/80 text-blue-600 hover:bg-blue-50 text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-2xs"
                  >
                    Visit Website
                  </a>
                )}
                {college.email && (
                  <a
                    href={`mailto:${college.email}`}
                    className="px-5 py-2 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs sm:text-sm font-semibold transition-colors shadow-2xs cursor-pointer"
                  >
                    Contact College
                  </a>
                )}
              </div>
            </div>

            {/* Tabs Header */}
            <div className="flex items-center gap-7 border-b border-slate-100">
              <button 
                className={`pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'about' ? 'border-[#2563eb] text-[#2563eb]' : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
                onClick={() => setActiveTab('about')}
              >
                About
              </button>
              {hasDepts && (
                <button 
                  className={`pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                    activeTab === 'departments' ? 'border-[#2563eb] text-[#2563eb]' : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                  onClick={() => setActiveTab('departments')}
                >
                  Departments ({college.departments?.length || 0})
                </button>
              )}
            </div>
          </div>

          {/* Tab Content Body */}
          <div className="p-6 sm:p-8 bg-white">
            {activeTab === 'about' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10">
                
                {/* Left Column: About description, Focus areas, Beneficiaries */}
                <div className="lg:col-span-7 space-y-6">
                  {/* About Text */}
                  {(college.about || college.description) && (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Building2 className="h-4.5 w-4.5 text-blue-600" />
                        <h3 className="text-sm font-bold text-slate-900">About Us</h3>
                      </div>
                      <p className="pl-6 text-[13.5px] sm:text-[14px] text-slate-600 font-normal leading-relaxed">
                        {college.about || college.description}
                      </p>
                      {college.about2 && (
                        <p className="pl-6 text-[13.5px] sm:text-[14px] text-slate-600 font-normal leading-relaxed mt-3">
                          {college.about2}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Focus / Research Areas */}
                  {focusAreas.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-2.5">
                        <BookMarked className="h-4.5 w-4.5 text-blue-600" />
                        <h3 className="text-sm font-bold text-slate-900">Focus / Research Areas</h3>
                      </div>
                      <div className="flex flex-wrap gap-2 pl-6">
                        {focusAreas.map((area, idx) => (
                          <span 
                            key={idx} 
                            className="px-3 py-1 bg-blue-50/70 border border-blue-100 text-blue-800 rounded-lg text-xs font-medium"
                          >
                            {area}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Beneficiaries */}
                  {college.beneficiaries && (
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <Users className="h-4.5 w-4.5 text-blue-600" />
                        <h3 className="text-sm font-bold text-slate-900">Target Beneficiaries</h3>
                      </div>
                      <p className="pl-6 text-[13.5px] text-slate-600 font-normal leading-relaxed">
                        {college.beneficiaries}
                      </p>
                    </div>
                  )}
                </div>

                {/* Right Column: Organization Details Card matching NGO structure */}
                <div className="lg:col-span-5">
                  <div className="bg-[#fafafa]/90 border border-slate-200/60 rounded-xl p-5 sm:p-6 shadow-2xs">
                    <h3 className="text-sm font-bold text-slate-900 mb-4">Organization Details</h3>
                    
                    <div className="space-y-3.5 text-xs sm:text-[13px]">
                      {/* Established */}
                      {college.estYear && (
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-slate-500 font-medium">
                            <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                            <span>Established</span>
                          </div>
                          <span className="font-semibold text-slate-900">{college.estYear}</span>
                        </div>
                      )}

                      {/* Registration No. */}
                      {college.registrationNumber && (
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-slate-500 font-medium">
                            <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                            <span>Registration No.</span>
                          </div>
                          <span className="font-semibold text-slate-900 uppercase">{college.registrationNumber}</span>
                        </div>
                      )}

                      {/* NAAC Grade */}
                      {college.naacGrade && (
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-slate-500 font-medium">
                            <ShieldCheck className="h-4 w-4 text-slate-400 shrink-0" />
                            <span>NAAC Grade</span>
                          </div>
                          <span className="font-semibold text-slate-900">{college.naacGrade}</span>
                        </div>
                      )}

                      {/* NIRF Rank */}
                      {college.nirfRanking && (
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-slate-500 font-medium">
                            <GraduationCap className="h-4 w-4 text-slate-400 shrink-0" />
                            <span>NIRF Rank</span>
                          </div>
                          <span className="font-semibold text-slate-900">#{college.nirfRanking}</span>
                        </div>
                      )}

                      {/* Address */}
                      {(college.address || college.location) && (
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2 text-slate-500 font-medium shrink-0">
                            <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                            <span>Address</span>
                          </div>
                          <span className="font-semibold text-slate-900 text-right leading-snug max-w-[210px]">
                            {college.address || college.location}
                          </span>
                        </div>
                      )}

                      {/* Email */}
                      {college.email && (
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-slate-500 font-medium">
                            <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                            <span>Email</span>
                          </div>
                          <span className="font-semibold text-slate-900">{college.email}</span>
                        </div>
                      )}

                      {/* Phone */}
                      {college.phone && (
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-slate-500 font-medium">
                            <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                            <span>Phone</span>
                          </div>
                          <span className="font-semibold text-slate-900">{college.phone}</span>
                        </div>
                      )}

                      {/* Social Links */}
                      {hasSocials && (
                        <div className="pt-1.5 border-t border-slate-200/50">
                          <div className="flex items-center gap-2 text-slate-500 font-medium mb-2.5 mt-1">
                            <Globe className="h-4 w-4 text-slate-400 shrink-0" />
                            <span>Social Links</span>
                          </div>
                          
                          <div className="flex items-center gap-2.5">
                            <SocialIconList socials={college} size="sm" />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* Departments Tab */}
            {activeTab === 'departments' && (
              <div>
                <div className="flex items-center gap-2 mb-5">
                  <BookOpen className="h-4.5 w-4.5 text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-900">Departments ({college.departments?.length || 0})</h3>
                </div>
                {(college.departments ?? []).length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {(college.departments ?? []).map((dept, idx) => (
                      <div key={idx} className="flex items-center gap-3 px-4 py-3 bg-blue-50/70 border border-blue-100/80 text-blue-900 rounded-xl text-xs sm:text-sm font-bold shadow-2xs">
                        <Layers className="h-4 w-4 text-blue-600 shrink-0" />
                        <span>{dept}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">No departments listed.</p>
                )}
              </div>
            )}
          </div>

          {/* Detailed Specifications / Registration Data Section */}
          <div className="px-6 sm:px-8 pb-8">
            <div className="border-t border-slate-100 pt-6">
              <h3 className="text-sm font-extrabold text-slate-900 mb-5">Institution &amp; Registration Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-5 gap-x-8">
                <DetailRow label="Name of College / Institute" value={college.name} />
                <DetailRow label="Type of Institution" value={college.collegeType || ""} />
                <DetailRow label="Affiliated University" value={college.affiliatedUniversity} />
                <DetailRow label="Year of Establishment" value={college.estYear || ""} />
                {college.naacGrade && <DetailRow label="NAAC Accreditation Grade" value={college.naacGrade} />}
                {college.nirfRanking && <DetailRow label="NIRF Ranking" value={String(college.nirfRanking)} />}
                {college.website && <DetailRow label="Official Website" value={college.website} />}
                {college.registrationNumber && <DetailRow label="Registration Number" value={college.registrationNumber} />}
                {college.repName && <DetailRow label="Representative Name" value={`${college.repName}${college.designation ? ` (${college.designation})` : ''}`} />}
                {college.mobileNumber && <DetailRow label="Representative Contact" value={college.mobileNumber} />}
                {college.repEmail && <DetailRow label="Representative Email" value={college.repEmail} />}
                {(college.officeAddress || college.city || college.state) && (
                  <DetailRow label="Office Address" value={[college.officeAddress, college.city, college.state, college.pinCode].filter(Boolean).join(", ")} />
                )}
                {college.pan && <DetailRow label="PAN" value={college.pan} />}
                {college.reg12A && <DetailRow label="12A Registration" value={college.reg12A} />}
                {college.reg80G && <DetailRow label="80G Registration" value={college.reg80G} />}
                {college.fcra && <DetailRow label="FCRA" value={college.fcra} />}
                {college.focusAreas && college.focusAreas.length > 0 && <DetailRow label="Focus / Research Areas" value={college.focusAreas} />}
                {college.beneficiaries && <DetailRow label="Beneficiaries" value={college.beneficiaries} />}
                {college.simultaneousCollab && <DetailRow label="Simultaneous Collaborations" value={college.simultaneousCollab} />}
                {college.interdisciplinaryCollab && <DetailRow label="Interdisciplinary Projects" value={college.interdisciplinaryCollab} />}
              </div>
            </div>
          </div>

        </div>
      </div>

      <Footer />
    </div>
  );
}
