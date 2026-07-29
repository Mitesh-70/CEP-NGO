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
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import type { CollegePublic } from "@/lib/api";
import { SocialIconList } from "@/components/SocialIcons";

// ── Custom SVG icons ──────────────────────────────────────────────────────

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.4 2 2 0 0 1 3.6 1.22h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.85a16 16 0 0 0 6.29 6.29l.95-.86a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7a2 2 0 0 1 1.72 2.09z" />
    </svg>
  );
}

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
      <rect x="2" y="9" width="4" height="12"/>
      <circle cx="4" cy="4" r="2"/>
    </svg>
  );
}

function TwitterIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/>
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.4 19.6C5.12 20 12 20 12 20s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/>
      <polygon fill="white" stroke="none" points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/>
    </svg>
  );
}

// ── Cover image ────────────────────────────────────────────────────────────

function CoverImage({ src, alt }: { src: string; alt: string }) {
  const [error, setError] = useState(false);
  return error || !src ? (
    <div className="h-full w-full bg-gradient-to-br from-blue-200 to-indigo-100 flex items-center justify-center">
      <Building2 className="h-16 w-16 text-blue-300" />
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
    <div className="h-full w-full flex items-center justify-center bg-blue-50 text-blue-700 font-extrabold text-3xl">
      {initials}
    </div>
  );
}

// ── Social link button ─────────────────────────────────────────────────────

interface SocialBtnProps {
  href: string | undefined;
  icon: React.ElementType;
  label: string;
  circleColor: string;
}
function SocialBtn({ href, icon: Icon, label, circleColor }: SocialBtnProps) {
  if (!href) return null;
  const url = href.startsWith("http") ? href : `https://${href}`;
  return (
    <a href={url} target="_blank" rel="noreferrer" aria-label={label} title={label}
      className={`flex items-center justify-center h-9 w-9 rounded-full border border-gray-200 ${circleColor} hover:scale-110 transition-all duration-200 shadow-sm`}>
      <Icon className="h-4 w-4" />
    </a>
  );
}

// ── Social pill (with label) ───────────────────────────────────────────────

interface SocialPillProps {
  href: string | undefined;
  icon: React.ElementType;
  label: string;
  pillClass: string;
}
function SocialPill({ href, icon: Icon, label, pillClass }: SocialPillProps) {
  if (!href) return null;
  const url = href.startsWith("http") ? href : `https://${href}`;
  return (
    <a href={url} target="_blank" rel="noreferrer"
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold hover:opacity-80 transition ${pillClass}`}>
      <Icon className="h-3.5 w-3.5" /> {label}
    </a>
  );
}

// ── Quick stat pill ────────────────────────────────────────────────────────

interface StatPillProps { icon: React.ElementType; label: string; value: string; }
function StatPill({ icon: Icon, label, value }: StatPillProps) {
  return (
    <div className="bg-[#f8faff] p-4 rounded-xl border border-gray-100/60">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="h-3.5 w-3.5 text-blue-500" />
        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{label}</span>
      </div>
      <span className="text-[13px] font-extrabold text-gray-900">{value || "—"}</span>
    </div>
  );
}

// ── Detail row ────────────────────────────────────────────────────────────

function DetailRow({ label, value }: { label: string; value: string | string[] }) {
  if (!value || (Array.isArray(value) && value.length === 0)) return null;
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</span>
      {Array.isArray(value) ? (
        <div className="flex flex-wrap gap-1.5 mt-1">
          {value.map((v) => (
            <span key={v} className="px-3 py-0.5 bg-blue-50 border border-blue-100 text-blue-700 rounded-full text-xs font-bold">{v}</span>
          ))}
        </div>
      ) : (
        <span className="text-[14px] font-semibold text-gray-800">{value}</span>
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
          <div className="h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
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

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-[12px] font-semibold text-gray-400 uppercase tracking-wider mb-4">
          <Link href="/colleges" className="hover:text-blue-600 transition-colors flex items-center gap-1.5">
            <ArrowLeft className="h-3.5 w-3.5" /><span>Colleges</span>
          </Link>
          <span>&gt;</span>
          <span className="text-blue-600 truncate max-w-[240px]">{college.name}</span>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

          {/* Cover Banner */}
          <div className="relative h-[240px] w-full bg-gray-100">
            <CoverImage src={college.coverUrl || ""} alt={`${college.name} cover`} />
            <div className="absolute inset-0 bg-black/5" />
          </div>

          {/* Logo + Info */}
          <div className="px-8 pb-0">
            {/* Overlapping logo */}
            <div className="relative -mt-12 mb-4">
              <div className="h-[100px] w-[100px] rounded-full border-[4px] border-white shadow-md flex items-center justify-center bg-white overflow-hidden shrink-0">
                {college.logoUrl ? (
                  <img src={college.logoUrl} alt={college.name} className="h-full w-full object-cover" />
                ) : (
                  <CollegeInitials name={college.name} />
                )}
              </div>
            </div>

            {/* Name + badge + actions */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex-1 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{college.name}</h1>
                  {isVerified && (
                    <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                      <CheckCircle2 className="h-3 w-3" /> Verified College
                    </span>
                  )}
                </div>
                {college.affiliatedUniversity && (
                  <div className="flex items-center gap-1.5 text-[14px] text-gray-500 font-medium italic mb-3">
                    <GraduationCap className="h-4 w-4 text-blue-400" />
                    {college.affiliatedUniversity}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0 flex-wrap">
                {college.website && (
                  <a href={college.website.startsWith("http") ? college.website : `https://${college.website}`}
                    target="_blank" rel="noreferrer"
                    className="px-5 py-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
                    Visit Website
                  </a>
                )}
                {college.email && (
                  <a href={`mailto:${college.email}`}
                    className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-sm">
                    Contact College
                  </a>
                )}
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-6 mt-6">
              <button
                className={`pb-4 text-[15px] font-bold border-b-2 transition-colors ${activeTab === "about" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
                onClick={() => setActiveTab("about")}>
                About
              </button>
              {hasDepts && (
                <button
                  className={`pb-4 text-[15px] font-bold border-b-2 transition-colors ${activeTab === "departments" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
                  onClick={() => setActiveTab("departments")}>
                  Departments
                </button>
              )}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-8 border-t border-gray-100 bg-white">

            {/* About Tab */}
            {activeTab === "about" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left */}
                <div className="lg:col-span-7 flex flex-col gap-8">

                  {(college.about || college.description) && (
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <Building2 className="h-5 w-5 text-blue-500" />
                        <h3 className="text-[16px] font-extrabold text-gray-900">About Us</h3>
                      </div>
                      <div className="space-y-3 pl-7">
                        <p className="text-[14px] font-medium text-gray-600 leading-relaxed">{college.about || college.description}</p>
                        {college.about2 && <p className="text-[14px] font-medium text-gray-600 leading-relaxed">{college.about2}</p>}
                      </div>
                    </div>
                  )}

                  {(college.focusAreas ?? []).length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <GlobeIcon className="h-5 w-5 text-blue-500" />
                        <h3 className="text-[16px] font-extrabold text-gray-900">Focus / Research Areas</h3>
                      </div>
                      <div className="flex flex-wrap gap-2 pl-7 mt-1">
                        {(college.focusAreas ?? []).map((area, idx) => (
                          <span key={idx} className="px-4 py-1 bg-blue-50 border border-blue-100 text-blue-700 rounded-full text-xs font-bold">{area}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {college.beneficiaries && (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Users className="h-5 w-5 text-blue-500" />
                        <h3 className="text-[16px] font-extrabold text-gray-900">Target Beneficiaries</h3>
                      </div>
                      <p className="pl-7 text-[14px] font-medium text-gray-600 leading-relaxed">{college.beneficiaries}</p>
                    </div>
                  )}
                </div>

                {/* Right */}
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-2 pb-4">
                    <PhoneIcon className="h-5 w-5 text-blue-500" />
                    <h3 className="text-[16px] font-extrabold text-gray-900">Contact Information</h3>
                  </div>
                  <div className="flex flex-col gap-4 mb-8">
                    {college.phone && (
                      <div className="flex items-center gap-3">
                        <PhoneIcon className="h-4 w-4 text-gray-400 shrink-0" />
                        <span className="text-[14px] font-semibold text-gray-800">{college.phone}</span>
                      </div>
                    )}
                    {college.email && (
                      <div className="flex items-center gap-3">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-gray-400 shrink-0">
                          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
                        </svg>
                        <a href={`mailto:${college.email}`} className="text-[14px] font-semibold text-blue-600 hover:underline">{college.email}</a>
                      </div>
                    )}
                    {college.website && (
                      <div className="flex items-center gap-3">
                        <GlobeIcon className="h-4 w-4 text-gray-400 shrink-0" />
                        <a href={college.website.startsWith("http") ? college.website : `https://${college.website}`}
                          target="_blank" rel="noreferrer"
                          className="text-[14px] font-bold text-blue-600 hover:underline">{college.website}</a>
                      </div>
                    )}
                    {college.address && (
                      <div className="flex items-start gap-3">
                        <MapPin className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                        <span className="text-[14px] font-semibold text-gray-800 leading-snug">{college.address}</span>
                      </div>
                    )}
                  </div>

                  {/* Quick stat pills */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <StatPill icon={MapPin} label="Location" value={college.location || ""} />
                    <StatPill icon={Calendar} label="Est. Year" value={college.estYear || ""} />
                    {college.naacGrade && <StatPill icon={ShieldCheck} label="NAAC Grade" value={college.naacGrade} />}
                    {college.nirfRanking && <StatPill icon={GraduationCap} label="NIRF Rank" value={String(college.nirfRanking)} />}
                    <StatPill icon={Building2} label="College Type" value={college.collegeType || ""} />
                    {college.registrationNumber && <StatPill icon={ShieldCheck} label="Reg No." value={college.registrationNumber} />}
                  </div>

                  {/* Connect on Social Media (shifted to bottom) */}
                  {hasSocials && (
                    <div className="mt-8 pt-6 border-t border-gray-100">
                      <h3 className="text-[14px] font-extrabold text-gray-700 mb-3">Connect on Social Media</h3>
                      <SocialIconList socials={college} size="md" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Departments Tab */}
            {activeTab === "departments" && (
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <BookOpen className="h-5 w-5 text-blue-500" />
                  <h3 className="text-[16px] font-extrabold text-gray-900">Departments ({college.departments?.length || 0})</h3>
                </div>
                {(college.departments ?? []).length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {(college.departments ?? []).map((dept, idx) => (
                      <div key={idx} className="flex items-center gap-3 px-4 py-3 bg-blue-50/70 border border-blue-100/80 text-blue-900 rounded-xl text-sm font-bold shadow-xs">
                        <Layers className="h-4 w-4 text-blue-600 shrink-0" />
                        <span>{dept}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">No departments listed.</p>
                )}
              </div>
            )}
          </div>

          {/* Institute Details */}
          <div className="px-8 pb-8">
            <div className="border-t border-gray-100 pt-6">
              <h3 className="text-[15px] font-extrabold text-gray-800 mb-5">Institution &amp; Registration Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-8">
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
