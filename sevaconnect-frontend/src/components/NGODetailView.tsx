"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  Calendar,
  CheckCircle2,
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
  Eye,
  X,
  type LucideIcon,
} from "lucide-react";
import type { NGO } from "@/types/ngo";
import { SocialIconList } from "@/components/SocialIcons";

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

interface GalleryPost {
  id: string;
  caption: string;
  images: string[];
  createdAt: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatPostDate(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function isVideo(url: string): boolean {
  return /\.(mp4|webm|ogg|mov|avi|mkv)(\?.*)?$/i.test(url);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getOptimizedUrl = (url: string, width?: number) => {
  if (!url || !url.includes("cloudinary.com/")) return url;
  const transforms = width ? `w_${width},q_auto,f_auto` : `q_auto,f_auto`;
  return url.replace("/upload/", `/upload/${transforms}/`);
};

// ─── Media Grid ───────────────────────────────────────────────────────────────

// Helper: single media tile
function MediaTile({
  url,
  alt,
  onClick,
  className = "",
  overflowCount,
}: {
  url: string;
  alt: string;
  onClick: () => void;
  className?: string;
  overflowCount?: number;
}) {
  const video = isVideo(url);
  return (
    <div
      className={`relative overflow-hidden bg-slate-100 ${video ? "" : "cursor-zoom-in group"} ${className}`}
      onClick={() => !video && onClick()}
    >
      {video ? (
        <video src={url} controls className="w-full h-full object-cover" preload="metadata" />
      ) : (
        <img
          src={getOptimizedUrl(url, 600)}
          alt={alt}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 bg-slate-200"
        />
      )}
      {!video && (
        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
      )}
      {overflowCount !== undefined && overflowCount > 0 && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <span className="text-white text-2xl font-bold">+{overflowCount}</span>
        </div>
      )}
    </div>
  );
}

function MediaGrid({
  media,
  caption,
  onImageClick,
}: {
  media: string[];
  caption: string;
  onImageClick: (images: string[], index: number) => void;
}) {
  const count = media.length;
  if (count === 0) return null;

  const alt = (i: number) => caption || `Media ${i + 1}`;
  const GAP = "gap-1";

  // ── 1 image: full width 4:3 ──
  if (count === 1) {
    return (
      <div className="rounded-xl overflow-hidden">
        <MediaTile url={media[0]} alt={alt(0)} onClick={() => onImageClick(media, 0)} className="aspect-[4/3] max-h-[480px] w-full" />
      </div>
    );
  }

  // ── 2 images: two equal columns ──
  if (count === 2) {
    return (
      <div className={`grid grid-cols-2 ${GAP} rounded-xl overflow-hidden`}>
        {media.map((url, i) => (
          <MediaTile key={i} url={url} alt={alt(i)} onClick={() => onImageClick(media, i)} className="aspect-square" />
        ))}
      </div>
    );
  }

  // ── 3 images: one full-width top + two equal bottom ──
  if (count === 3) {
    return (
      <div className={`flex flex-col ${GAP} rounded-xl overflow-hidden`}>
        <MediaTile url={media[0]} alt={alt(0)} onClick={() => onImageClick(media, 0)} className="aspect-[16/9] w-full" />
        <div className={`grid grid-cols-2 ${GAP}`}>
          {media.slice(1).map((url, i) => (
            <MediaTile key={i} url={url} alt={alt(i + 1)} onClick={() => onImageClick(media, i + 1)} className="aspect-square" />
          ))}
        </div>
      </div>
    );
  }

  // ── 4 images: 2x2 grid ──
  if (count === 4) {
    return (
      <div className={`grid grid-cols-2 ${GAP} rounded-xl overflow-hidden`}>
        {media.map((url, i) => (
          <MediaTile key={i} url={url} alt={alt(i)} onClick={() => onImageClick(media, i)} className="aspect-square" />
        ))}
      </div>
    );
  }

  // ── 5 images: two top (large) + three bottom (smaller) ──
  if (count === 5) {
    return (
      <div className={`flex flex-col ${GAP} rounded-xl overflow-hidden`}>
        <div className={`grid grid-cols-2 ${GAP}`}>
          {media.slice(0, 2).map((url, i) => (
            <MediaTile key={i} url={url} alt={alt(i)} onClick={() => onImageClick(media, i)} className="aspect-[4/3]" />
          ))}
        </div>
        <div className={`grid grid-cols-3 ${GAP}`}>
          {media.slice(2, 5).map((url, i) => (
            <MediaTile key={i} url={url} alt={alt(i + 2)} onClick={() => onImageClick(media, i + 2)} className="aspect-square" />
          ))}
        </div>
      </div>
    );
  }

  // ── 6+ images: two top + bottom row of 3, last tile shows "+N" overflow ──
  const VISIBLE = 5;
  const overflow = count - VISIBLE;
  return (
    <div className={`flex flex-col ${GAP} rounded-xl overflow-hidden`}>
      <div className={`grid grid-cols-2 ${GAP}`}>
        {media.slice(0, 2).map((url, i) => (
          <MediaTile key={i} url={url} alt={alt(i)} onClick={() => onImageClick(media, i)} className="aspect-[4/3]" />
        ))}
      </div>
      <div className={`grid grid-cols-3 ${GAP}`}>
        {media.slice(2, VISIBLE).map((url, i) => (
          <MediaTile
            key={i}
            url={url}
            alt={alt(i + 2)}
            onClick={() => onImageClick(media, i + 2)}
            className="aspect-square"
            overflowCount={i === VISIBLE - 3 ? overflow : undefined}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Single Post Card ─────────────────────────────────────────────────────────

function GalleryPostCard({
  post,
  onImageClick,
}: {
  post: GalleryPost;
  onImageClick: (images: string[], index: number) => void;
}) {
  const hasMedia = post.images && post.images.length > 0;
  const formattedDate = formatPostDate(post.createdAt);

  return (
    <article className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_4px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.10)] transition-shadow duration-200 p-5 sm:p-6">
      {/* Timestamp */}
      {formattedDate && (
        <time
          dateTime={post.createdAt}
          className="block text-[11.5px] font-medium text-slate-400 mb-3 tracking-wide"
        >
          {formattedDate}
        </time>
      )}

      {/* Description / Caption */}
      {post.caption && (
        <div className="mb-4">
          <p className="text-[14px] sm:text-[14.5px] text-slate-700 leading-relaxed whitespace-pre-wrap break-words font-normal">
            {post.caption}
          </p>
        </div>
      )}

      {/* Media */}
      {hasMedia && (
        <MediaGrid
          media={post.images}
          caption={post.caption}
          onImageClick={onImageClick}
        />
      )}
    </article>
  );
}

// ─── Skeleton Post Card ───────────────────────────────────────────────────────

function GalleryPostSkeleton({ hasMedia }: { hasMedia?: boolean }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 animate-pulse">
      {/* Timestamp skeleton */}
      <div className="h-3 w-32 bg-slate-200 rounded-full mb-4" />
      {/* Description skeleton */}
      <div className="space-y-2 mb-5">
        <div className="h-3.5 bg-slate-200 rounded-full w-full" />
        <div className="h-3.5 bg-slate-200 rounded-full w-[90%]" />
        <div className="h-3.5 bg-slate-200 rounded-full w-[75%]" />
        <div className="h-3.5 bg-slate-200 rounded-full w-[60%]" />
      </div>
      {/* Media skeleton */}
      {hasMedia && (
        <div className="aspect-[4/3] sm:aspect-[3/2] max-h-[500px] w-full rounded-xl bg-slate-200" />
      )}
    </div>
  );
}

// ─── Gallery Section ──────────────────────────────────────────────────────────

function GallerySection({
  ngoId,
  setLightbox,
}: {
  ngoId: string;
  setLightbox: (lb: { images: string[]; index: number }) => void;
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
        // gallery endpoint fallback — silently fail
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [ngoId]);

  // ── Loading State ──
  if (loading) {
    return (
      <div className="space-y-5 pb-6 max-w-2xl mx-auto">
        <GalleryPostSkeleton hasMedia />
        <GalleryPostSkeleton />
        <GalleryPostSkeleton hasMedia />
      </div>
    );
  }

  // ── Empty State ──
  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center select-none">
        <div className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center mb-5">
          <svg
            className="w-10 h-10 text-emerald-400"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.4}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="18" height="18" rx="3" ry="3" strokeLinecap="round" strokeLinejoin="round" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l4-4 4 4 4-4 4 4" />
            <circle cx="8.5" cy="13.5" r="1.5" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 15l-5-5L7 21" />
          </svg>
        </div>
        <h3 className="text-sm font-bold text-slate-800 mb-1.5">No updates shared yet</h3>
        <p className="text-[13px] text-slate-400 max-w-[280px] leading-relaxed">
          This NGO hasn&apos;t published any gallery updates yet. Check back later for photos and stories from their work.
        </p>
      </div>
    );
  }

  // Sort newest first
  const sortedPosts = [...posts].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="space-y-5 pb-6 max-w-2xl mx-auto">
      {sortedPosts.map((post) => (
        <GalleryPostCard key={post.id} post={post} onImageClick={(imgs, idx) => setLightbox({ images: imgs, index: idx })} />
      ))}
    </div>
  );
}

// ─── Cover Image ──────────────────────────────────────────────────────────────

function CoverImage({ src, alt }: { src: string; alt: string }) {
  const [error, setError] = useState(false);
  return error || !src ? (
    <div className="h-full w-full bg-gradient-to-r from-emerald-600 via-green-600 to-teal-700 flex items-center justify-center">
      <Leaf className="h-16 w-16 text-white/20" />
    </div>
  ) : (
    <img src={src} alt={alt} onError={() => setError(true)} className="h-full w-full object-cover" />
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export default function NGODetailView({ ngo, onBack }: NGODetailViewProps) {
  const style = CATEGORY_STYLES[ngo.category] ?? CATEGORY_STYLES.Others;
  const Icon = style.icon;
  const [lightbox, setLightbox] = useState<{ images: string[]; index: number } | null>(null);
  const [activeTab, setActiveTab] = useState<"about" | "gallery">("about");


  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const focusAreas = (ngo.focusAreas && ngo.focusAreas.length > 0)
    ? ngo.focusAreas
    : ["Water Conservation", "Waste Management", "Sustainability", "Community Awareness"];

  const defaultAbout = "Green Future Foundation is a non-profit organization working towards environmental sustainability, focusing on water conservation, waste management, tree plantation and community awareness programs.";
  const defaultVision = "A sustainable and greener tomorrow for every community.";
  const defaultMission = "To empower communities through environmental education, sustainable practices and collaborative initiatives.";

  return (
    <div className="w-full min-h-screen bg-[#f8f9fa] pb-12 font-sans text-slate-800 animate-in fade-in duration-200">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5">

        {/* Breadcrumbs */}
        <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-400 mb-3.5 select-none">
          <button onClick={onBack} className="hover:text-emerald-700 transition-colors cursor-pointer flex items-center gap-1">
            <span>Home</span>
          </button>
          <span className="text-slate-300">&gt;</span>
          <button onClick={onBack} className="hover:text-emerald-700 transition-colors cursor-pointer">
            <span>NGOs</span>
          </button>
          <span className="text-slate-300">&gt;</span>
          <span className="text-slate-600 font-semibold truncate max-w-[280px]">{ngo.name}</span>
        </div>

        {/* Outer Card */}
        <div className="w-full bg-white rounded-2xl border border-slate-200/70 shadow-2xs overflow-hidden">

          {/* Cover Banner */}
          <div className="relative h-[210px] sm:h-[240px] w-full bg-[#E5E9E2] border-b border-slate-200">
            <CoverImage src={ngo.coverImage} alt={`${ngo.name} cover`} />
          </div>

          {/* Header Block with Logo & Profile Info */}
          <div className="px-6 sm:px-8 pb-0">
            {/* Logo Avatar */}
            <div className="relative -mt-[50px] mb-3.5 z-10">
              <div className="h-[100px] w-[100px] rounded-full border-[4px] border-white shadow-md flex items-center justify-center bg-white overflow-hidden shrink-0">
                {ngo.logoUrl ? (
                  <img src={ngo.logoUrl} alt={ngo.name} className="h-full w-full object-cover" />
                ) : (
                  <Icon className={`h-11 w-11 ${style.iconColor}`} />
                )}
              </div>
            </div>

            {/* Name + Badges + Action Buttons Row */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{ngo.name}</h1>
                  <span className="inline-flex items-center justify-center text-emerald-500" title="Verified NGO">
                    <CheckCircle2 className="h-5.5 w-5.5 fill-emerald-500 text-white" />
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="px-2.5 py-0.5 rounded-md font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100/60">
                    {ngo.category || "Environment"}
                  </span>
                  <span className="flex items-center gap-1 font-medium text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    Est. {ngo.established || "2010"}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 shrink-0 pt-1 md:pt-0">
                {ngo.website && (
                  <a
                    href={ngo.website.startsWith('http') ? ngo.website : `https://${ngo.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-lg border border-emerald-600/80 text-emerald-700 hover:bg-emerald-50 text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-2xs"
                  >
                    Visit Website
                  </a>
                )}
                <button className="px-5 py-2 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white text-xs sm:text-sm font-semibold transition-colors shadow-2xs cursor-pointer">
                  Contact NGO
                </button>
              </div>
            </div>

            {/* Tabs Header */}
            <div className="flex items-center gap-7 border-b border-slate-100">
              <button
                className={`pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'about' ? 'border-[#15803d] text-[#15803d]' : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
                onClick={() => setActiveTab('about')}
              >
                About
              </button>
              <button
                className={`pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'gallery' ? 'border-[#15803d] text-[#15803d]' : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
                onClick={() => setActiveTab('gallery')}
              >
                Gallery
              </button>
            </div>
          </div>

          {/* Tab Content Body */}
          <div className="p-6 sm:p-8 bg-white">
            {activeTab === 'about' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10">

                {/* Left Column: About, Vision, Mission, Focus Areas */}
                <div className="lg:col-span-7 space-y-6">
                  {/* About Text */}
                  <p className="text-[13.5px] sm:text-[14px] text-slate-600 font-normal leading-relaxed">
                    {ngo.description || ngo.longDescription || defaultAbout}
                  </p>

                  {/* Vision */}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="flex items-center justify-center h-5.5 w-5.5 rounded-full bg-emerald-50 text-emerald-600 shrink-0">
                        <Eye className="h-3.5 w-3.5 text-emerald-600" />
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">Vision</h3>
                    </div>
                    <p className="pl-7 text-[13.5px] text-slate-600 font-normal leading-relaxed">
                      {ngo.vision || defaultVision}
                    </p>
                  </div>

                  {/* Mission */}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="flex items-center justify-center h-5.5 w-5.5 rounded-full bg-emerald-50 text-emerald-600 shrink-0">
                        <Target className="h-3.5 w-3.5 text-emerald-600" />
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">Mission</h3>
                    </div>
                    <p className="pl-7 text-[13.5px] text-slate-600 font-normal leading-relaxed">
                      {ngo.mission || defaultMission}
                    </p>
                  </div>

                  {/* Focus Areas */}
                  <div>
                    <div className="flex items-center gap-2 mb-2.5">
                      <span className="flex items-center justify-center h-5.5 w-5.5 rounded-full bg-emerald-50 text-emerald-600 shrink-0">
                        <Leaf className="h-3.5 w-3.5 text-emerald-600" />
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">Focus Areas</h3>
                    </div>
                    <div className="flex flex-wrap gap-2 pl-7">
                      {focusAreas.map((area, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-emerald-50/70 border border-emerald-100 text-emerald-800 rounded-lg text-xs font-medium"
                        >
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column: Organization Details Card */}
                <div className="lg:col-span-5">
                  <div className="bg-[#fafafa]/90 border border-slate-200/60 rounded-xl p-5 sm:p-6 shadow-2xs">
                    <h3 className="text-sm font-bold text-slate-900 mb-4">Organization Details</h3>

                    <div className="space-y-3.5 text-xs sm:text-[13px]">
                      {/* Established */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-slate-500 font-medium">
                          <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>Established</span>
                        </div>
                        <span className="font-semibold text-slate-900">{ngo.established || "2010"}</span>
                      </div>

                      {/* Registration No. */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-slate-500 font-medium">
                          <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>Registration No.</span>
                        </div>
                        <span className="font-semibold text-slate-900 uppercase">{ngo.registrationNo || "MAH/2010/45678"}</span>
                      </div>

                      {/* Address */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2 text-slate-500 font-medium shrink-0">
                          <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                          <span>Address</span>
                        </div>
                        <span className="font-semibold text-slate-900 text-right leading-snug max-w-[210px]">
                          {ngo.address || ngo.location || "12, Green Street, Kothrud, Pune, Maharashtra – 411038"}
                        </span>
                      </div>

                      {/* Email */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-slate-500 font-medium">
                          <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>Email</span>
                        </div>
                        <span className="font-semibold text-slate-900">{ngo.email || "info@greenfuture.org"}</span>
                      </div>

                      {/* Phone */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-slate-500 font-medium">
                          <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>Phone</span>
                        </div>
                        <span className="font-semibold text-slate-900">{ngo.phone || "+91 98765 43210"}</span>
                      </div>

                      {/* Social Links */}
                      <div className="pt-1.5 border-t border-slate-200/50">
                        <div className="flex items-center gap-2 text-slate-500 font-medium mb-2.5 mt-1">
                          <Globe className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>Social Links</span>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <SocialIconList socials={ngo} size="sm" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {activeTab === 'gallery' && (
              <GallerySection ngoId={ngo.id} setLightbox={setLightbox} />
            )}
          </div>

        </div>
      </div>

      {/* Lightbox Carousel */}
      {lightbox && (
        <LightboxCarousel
          images={lightbox.images}
          index={lightbox.index}
          onClose={() => setLightbox(null)}
          onNavigate={(i) => setLightbox(lb => lb ? { ...lb, index: i } : lb)}
        />
      )}
    </div>
  );
}

// ─── Lightbox Carousel ────────────────────────────────────────────────────────

function LightboxCarousel({
  images,
  index,
  onClose,
  onNavigate,
}: {
  images: string[];
  index: number;
  onClose: () => void;
  onNavigate: (i: number) => void;
}) {
  const total = images.length;
  const hasPrev = index > 0;
  const hasNext = index < total - 1;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" && hasNext) onNavigate(index + 1);
      else if (e.key === "ArrowLeft" && hasPrev) onNavigate(index - 1);
      else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [index, hasPrev, hasNext, onNavigate, onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      {/* Counter */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/40 text-white text-sm font-semibold select-none z-50">
        {index + 1} / {total}
      </div>

      {/* Close */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 h-9 w-9 text-white bg-black/40 hover:bg-black/60 flex items-center justify-center rounded-full transition cursor-pointer z-50 shadow-md"
        aria-label="Close image viewer"
      >
        <X className="h-5 w-5" />
      </button>

      {/* Prev arrow */}
      {hasPrev && (
        <button
          onClick={(e) => { e.stopPropagation(); onNavigate(index - 1); }}
          className="absolute left-4 sm:left-6 h-11 w-11 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/65 text-white transition cursor-pointer z-50 shadow-md"
          aria-label="Previous image"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
        </button>
      )}

      {/* Image */}
      <div className="relative max-w-5xl w-full px-16 sm:px-20" onClick={(e) => e.stopPropagation()}>
        <img
          key={index}
          src={images[index]}
          alt={`Image ${index + 1} of ${total}`}
          className="max-w-full max-h-[85vh] mx-auto block rounded-2xl object-contain shadow-2xl border border-white/10 animate-in fade-in duration-150"
        />
      </div>

      {/* Next arrow */}
      {hasNext && (
        <button
          onClick={(e) => { e.stopPropagation(); onNavigate(index + 1); }}
          className="absolute right-4 sm:right-6 h-11 w-11 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/65 text-white transition cursor-pointer z-50 shadow-md"
          aria-label="Next image"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
        </button>
      )}

      {/* Dot indicators */}
      {total > 1 && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-50">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); onNavigate(i); }}
              className={`rounded-full transition-all cursor-pointer ${
                i === index ? "w-5 h-2 bg-white" : "w-2 h-2 bg-white/40 hover:bg-white/70"
              }`}
              aria-label={`Go to image ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
