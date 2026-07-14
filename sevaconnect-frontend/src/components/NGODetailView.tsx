"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  MapPin,
  Mail,
  Phone,
  Globe,
  FileText,
  Leaf,
  BookOpen,
  HeartPulse,
  Venus,
  Accessibility,
  Users,
  LifeBuoy,
  PawPrint,
  MoreHorizontal,
  Target,
  Lightbulb,
  X,
  type LucideIcon,
} from "lucide-react";
import type { NGO } from "@/types/ngo";

interface NGODetailViewProps {
  ngo: NGO;
  onBack: () => void;
}

const CATEGORY_STYLES: Record<string, { icon: LucideIcon; iconColor: string; iconBg: string; badgeBg: string; badgeText: string }> = {
  Environment: { icon: Leaf, iconColor: "text-green-600", iconBg: "bg-green-100", badgeBg: "bg-green-50", badgeText: "text-green-700" },
  Education: { icon: BookOpen, iconColor: "text-blue-600", iconBg: "bg-blue-100", badgeBg: "bg-blue-50", badgeText: "text-blue-700" },
  Health: { icon: HeartPulse, iconColor: "text-red-500", iconBg: "bg-red-100", badgeBg: "bg-red-50", badgeText: "text-red-700" },
  "Women Empowerment": { icon: Venus, iconColor: "text-purple-600", iconBg: "bg-purple-100", badgeBg: "bg-purple-50", badgeText: "text-purple-700" },
  "Disability Support": { icon: Accessibility, iconColor: "text-orange-500", iconBg: "bg-orange-100", badgeBg: "bg-orange-50", badgeText: "text-orange-700" },
  "Rural Development": { icon: Users, iconColor: "text-amber-700", iconBg: "bg-amber-100", badgeBg: "bg-amber-50", badgeText: "text-amber-800" },
  "Animal Welfare": { icon: PawPrint, iconColor: "text-teal-600", iconBg: "bg-teal-100", badgeBg: "bg-teal-50", badgeText: "text-teal-700" },
  "Disaster Relief": { icon: LifeBuoy, iconColor: "text-sky-600", iconBg: "bg-sky-100", badgeBg: "bg-sky-50", badgeText: "text-sky-700" },
  Others: { icon: MoreHorizontal, iconColor: "text-gray-500", iconBg: "bg-gray-100", badgeBg: "bg-gray-100", badgeText: "text-gray-700" },
};

const IMPACT_ICONS = [
  <svg key="0" className="h-9 w-9" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="18" className="fill-green-50"/><path d="M12 24c0-3.3 2.7-6 6-6s6 2.7 6 6M18 18a4 4 0 100-8 4 4 0 000 8z" stroke="#15803d" strokeWidth="1.8" strokeLinecap="round"/><circle cx="25" cy="16" r="3" stroke="#15803d" strokeWidth="1.5"/><path d="M28 22c0-2.2 1.3-4 3-4" stroke="#15803d" strokeWidth="1.5" strokeLinecap="round"/><circle cx="11" cy="16" r="3" stroke="#15803d" strokeWidth="1.5"/><path d="M8 22c0-2.2-1.3-4-3-4" stroke="#15803d" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  <svg key="1" className="h-9 w-9" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="18" className="fill-green-50"/><path d="M18 26c-1-3-5-6-5-10a5 5 0 0110 0c0 4-4 7-5 10z" stroke="#15803d" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M18 16v4M15 19l3-3 3 3" stroke="#15803d" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  <svg key="2" className="h-9 w-9" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="18" className="fill-blue-50"/><path d="M18 10c-4.4 0-8 3.6-8 8s3.6 8 8 8 8-3.6 8-8" stroke="#2563eb" strokeWidth="1.8" strokeLinecap="round"/><path d="M14 18s1 2 4 2 4-2 4-2" stroke="#2563eb" strokeWidth="1.5" strokeLinecap="round"/><path d="M15 15h.01M21 15h.01" stroke="#2563eb" strokeWidth="2" strokeLinecap="round"/><path d="M22 10l3 3-3 3" stroke="#2563eb" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  <svg key="3" className="h-9 w-9" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="18" className="fill-purple-50"/><path d="M18 22c3.3 0 6-1.3 6-3s-2.7-3-6-3-6 1.3-6 3 2.7 3 6 3z" stroke="#7c3aed" strokeWidth="1.6" strokeLinecap="round"/><path d="M12 19v3c0 1.7 2.7 3 6 3s6-1.3 6-3v-3" stroke="#7c3aed" strokeWidth="1.6" strokeLinecap="round"/><path d="M12 16v3" stroke="#7c3aed" strokeWidth="1.6" strokeLinecap="round"/><path d="M24 16v3" stroke="#7c3aed" strokeWidth="1.6" strokeLinecap="round"/><path d="M18 13c3.3 0 6-1.3 6-3s-2.7-3-6-3-6 1.3-6 3 2.7 3 6 3z" stroke="#7c3aed" strokeWidth="1.6" strokeLinecap="round"/></svg>,
];

// ── Gallery Section ────────────────────────────────────────────────────────

interface GalleryPost {
  id: string;
  caption: string;
  imageUrl: string;
  createdAt: string;
}

function GallerySection({
  ngoId,
  ngoName,
  setZoomedImage,
}: {
  ngoId: string;
  ngoName: string;
  setZoomedImage: (src: string) => void;
}) {
  const [posts, setPosts] = useState<GalleryPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { apiFetch } = await import("@/lib/api");
        const data = await apiFetch<GalleryPost[]>(`/api/ngo/${ngoId}/gallery`);
        setPosts(data);
      } catch {
        // gallery endpoint may not have posts — silently ignore
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [ngoId]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mt-5 flex items-center justify-center h-24">
        <div className="h-5 w-5 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (posts.length === 0) return null;

  const initials = ngoName
    .split(" ")
    .filter((w) => w.length > 2)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || ngoName.slice(0, 2).toUpperCase();

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mt-5">
      <h3 className="text-base font-extrabold text-gray-900 mb-5">Gallery &amp; Updates</h3>
      <div className="space-y-5">
        {posts.map((post) => (
          <div
            key={post.id}
            className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-slate-50/30 p-5"
          >
            {/* ── Header row ── */}
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 shrink-0 rounded-full bg-green-50 border border-green-200 flex items-center justify-center text-[#15803D] font-extrabold text-xs">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-gray-900 text-sm truncate">{ngoName}</p>
                <p className="text-xs text-gray-400 font-semibold mt-0.5">
                  {new Date(post.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            {/* ── Caption text — always above images ── */}
            {post.caption && (
              <p className="text-sm text-gray-700 leading-relaxed font-medium">{post.caption}</p>
            )}

            {/* ── Image — below text, never overlapping ── */}
            {post.imageUrl && (
              <div
                className="w-full overflow-hidden rounded-xl border border-gray-100 cursor-zoom-in"
                onClick={() => setZoomedImage(post.imageUrl)}
              >
                <img
                  src={post.imageUrl}
                  alt={post.caption || "Gallery image"}
                  className="w-full object-cover hover:opacity-95 transition-opacity duration-200"
                  style={{ maxHeight: "420px", display: "block" }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Cover image ────────────────────────────────────────────────────────────

function CoverImage({ src, alt }: { src: string; alt: string }) {
  const [error, setError] = useState(false);
  return error || !src ? (
    <div className="h-full w-full bg-gradient-to-br from-green-200 to-emerald-100 flex items-center justify-center">
      <Leaf className="h-16 w-16 text-green-300" />
    </div>
  ) : (
    <img src={src} alt={alt} onError={() => setError(true)} className="h-full w-full object-cover" />
  );
}

export default function NGODetailView({ ngo, onBack }: NGODetailViewProps) {
  const style = CATEGORY_STYLES[ngo.category] ?? CATEGORY_STYLES.Others;
  const Icon = style.icon;
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="w-full bg-[#f8f9fa] min-h-screen pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">

        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-[12px] font-semibold text-gray-400 uppercase tracking-wider mb-4">
          <button onClick={onBack} className="hover:text-green-700 transition-colors cursor-pointer flex items-center gap-1.5">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Home</span>
          </button>
          <span>&gt;</span>
          <span className="hover:text-green-700 transition-colors cursor-pointer" onClick={onBack}>NGOs</span>
          <span>&gt;</span>
          <span className="text-green-700 truncate max-w-[240px]">{ngo.name}</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start">

          {/* ── Left / Main column ── */}
          <div className="flex-1 min-w-0">

            {/* Profile Card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

              {/* Cover Banner */}
              <div className="relative h-[200px] w-full bg-gray-100">
                <CoverImage src={ngo.coverImage} alt={`${ngo.name} cover`} />
                <div className="absolute inset-0 bg-black/10" />
              </div>

              {/* Logo + Name row */}
              <div className="px-6 pb-5">
                {/* Row 1: Logo circle (overlaps banner) */}
                <div className="relative -mt-9 mb-4">
                  <div className={`h-[72px] w-[72px] rounded-full border-[3px] border-white shadow-md flex items-center justify-center ${style.iconBg} shrink-0`}>
                    <Icon className={`h-8 w-8 ${style.iconColor}`} />
                  </div>
                </div>

                {/* Row 2: NGO name + verified badge + action buttons */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <h1 className="text-xl font-extrabold text-gray-900">{ngo.name}</h1>
                      {ngo.verified && (
                        <BadgeCheck className="h-5 w-5 text-green-600 shrink-0" />
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`px-3 py-0.5 rounded-full text-xs font-bold ${style.badgeBg} ${style.badgeText}`}>
                        {ngo.category}
                      </span>
                      {ngo.established && (
                        <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                          Est. {ngo.established}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-3 shrink-0">
                    {ngo.website && (
                      <a
                        href={ngo.website}
                        target="_blank"
                        rel="noreferrer"
                        className="px-5 py-2 rounded-lg border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        Visit Website
                      </a>
                    )}
                    <button className="px-5 py-2 rounded-lg bg-green-700 hover:bg-green-800 text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer">
                      Contact NGO
                    </button>
                  </div>
                </div>
              </div>

              {/* Main Content Info */}
              <div className="p-6 border-t border-gray-100">
                <div className="flex flex-col lg:flex-row gap-8">
                  {/* Left — About text */}
                  <div className="flex-1 space-y-6">
                    <div>
                      <h4 className="text-sm font-extrabold text-gray-900 mb-2">About NGO</h4>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {ngo.longDescription || ngo.description}
                      </p>
                    </div>

                    {ngo.vision && (
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <Lightbulb className="h-4 w-4 text-green-600 shrink-0" />
                          <h4 className="text-sm font-extrabold text-gray-900">Vision</h4>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed pl-6">{ngo.vision}</p>
                      </div>
                    )}

                    {ngo.mission && (
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <Target className="h-4 w-4 text-green-600 shrink-0" />
                          <h4 className="text-sm font-extrabold text-gray-900">Mission</h4>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed pl-6">{ngo.mission}</p>
                      </div>
                    )}

                    {ngo.focusAreas && ngo.focusAreas.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Globe className="h-4 w-4 text-green-600 shrink-0" />
                          <h4 className="text-sm font-extrabold text-gray-900">Focus Areas</h4>
                        </div>
                        <div className="flex flex-wrap gap-2 pl-6">
                          {ngo.focusAreas.map((area) => (
                            <span key={area} className="px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-100">
                              {area}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right — Organization Details */}
                  <div className="lg:w-[300px] shrink-0 bg-gray-50/50 p-5 rounded-2xl border border-gray-100">
                    <h4 className="text-sm font-extrabold text-gray-900 mb-4">Organization Details</h4>
                    <div className="space-y-4">
                      {[
                        { icon: Calendar, label: "Established", value: ngo.established },
                        { icon: FileText, label: "Registration No.", value: ngo.registrationNo },
                        { icon: MapPin, label: "Address", value: ngo.address },
                        { icon: Mail, label: "Email", value: ngo.email },
                        { icon: Phone, label: "Phone", value: ngo.phone },
                      ].map(({ icon: FieldIcon, label, value }) =>
                        value ? (
                          <div key={label} className="flex gap-3 text-xs">
                            <FieldIcon className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                            <div className="flex flex-col">
                              <span className="text-xs text-gray-400 font-semibold">{label}</span>
                              <span className="text-gray-800 font-bold mt-0.5 leading-normal">{value}</span>
                            </div>
                          </div>
                        ) : null
                      )}

                      {/* Social Links */}
                      {ngo.socialLinks && (
                        <div className="pt-2 border-t border-gray-200/60">
                          <span className="text-xs text-gray-400 font-semibold block mb-2.5">Social Links</span>
                          <div className="flex items-center gap-3">
                            {ngo.socialLinks.facebook && (
                              <a href={ngo.socialLinks.facebook} className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center hover:bg-blue-100 transition-colors">
                                <svg className="h-4 w-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>
                              </a>
                            )}
                            {ngo.socialLinks.twitter && (
                              <a href={ngo.socialLinks.twitter} className="h-8 w-8 rounded-full bg-sky-50 flex items-center justify-center hover:bg-sky-100 transition-colors">
                                <svg className="h-4 w-4 text-sky-500" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>
                              </a>
                            )}
                            {ngo.socialLinks.linkedin && (
                              <a href={ngo.socialLinks.linkedin} className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center hover:bg-blue-100 transition-colors">
                                <svg className="h-4 w-4 text-blue-700" fill="currentColor" viewBox="0 0 24 24"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>
                              </a>
                            )}
                            {ngo.socialLinks.instagram && (
                              <a href={ngo.socialLinks.instagram} className="h-8 w-8 rounded-full bg-pink-50 flex items-center justify-center hover:bg-pink-100 transition-colors">
                                <svg className="h-4 w-4 text-pink-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Our Impact */}
            {ngo.impactStats && ngo.impactStats.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mt-5">
                <h3 className="text-base font-extrabold text-gray-900 mb-5">Our Impact</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                  {ngo.impactStats.map((stat, i) => (
                    <div key={stat.label} className="flex items-center gap-3">
                      {IMPACT_ICONS[i % IMPACT_ICONS.length]}
                      <div>
                        <p className="text-lg font-extrabold text-gray-900 leading-tight">{stat.value}</p>
                        <p className="text-xs text-gray-500 font-medium mt-0.5">{stat.label}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* NGO Gallery & Updates Section — loaded dynamically */}
            <GallerySection ngoId={ngo.id} setZoomedImage={setZoomedImage} ngoName={ngo.name} />

          </div>
        </div>
      </div>

      {/* Image Zoom Lightbox Modal */}
      {zoomedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-in fade-in duration-200" onClick={() => setZoomedImage(null)}>
          <div className="relative max-w-5xl max-h-[90vh] overflow-hidden" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setZoomedImage(null)}
              className="absolute top-4 right-4 h-9 w-9 text-white bg-black/40 hover:bg-black/60 flex items-center justify-center rounded-full transition cursor-pointer z-50 shadow-md"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={zoomedImage}
              alt="Zoomed gallery asset"
              className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl border border-white/10"
            />
          </div>
        </div>
      )}
    </div>
  );
}
