"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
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

function GallerySection({
  ngoId,
  setZoomedImage,
}: {
  ngoId: string;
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
        // gallery endpoint fallback
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [ngoId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-40">
        <div className="h-6 w-6 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const allImages = posts.flatMap((post) => 
    (post.images || []).map((imgUrl) => ({
      id: post.id,
      caption: post.caption,
      url: imgUrl,
    }))
  );

  if (allImages.length === 0) {
    return (
      <div className="py-10 text-center text-gray-400 font-medium text-xs">
        <p>No gallery images uploaded yet.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pb-6">
      {allImages.map((img, idx) => (
        <div
          key={`${img.id}-${idx}`}
          className="relative aspect-square overflow-hidden rounded-xl border border-gray-100 group cursor-zoom-in bg-gray-50 shadow-2xs"
          onClick={() => setZoomedImage(img.url)}
        >
          <img
            src={img.url}
            alt={img.caption || "Gallery image"}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {img.caption && (
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-2.5">
              <p className="text-white text-xs font-medium line-clamp-2">{img.caption}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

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

export default function NGODetailView({ ngo, onBack }: NGODetailViewProps) {
  const style = CATEGORY_STYLES[ngo.category] ?? CATEGORY_STYLES.Others;
  const Icon = style.icon;
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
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

        {/* Breadcrumbs matching mockup */}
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

        {/* Outer Card - Compact max-w-6xl */}
        <div className="w-full bg-white rounded-2xl border border-slate-200/70 shadow-2xs overflow-hidden">

          {/* Cover Banner separated by horizontal line */}
          <div className="relative h-[210px] sm:h-[240px] w-full bg-[#E5E9E2] border-b border-slate-200">
            <CoverImage src={ngo.coverImage} alt={`${ngo.name} cover`} />
          </div>

          {/* Header Block with Logo & Profile Info */}
          <div className="px-6 sm:px-8 pb-0">
            {/* Circular Overlapping Logo Avatar - Centered directly on the line */}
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

              {/* Action Buttons with White - Dark Green Theme */}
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

            {/* Tabs Header - Only About & Gallery */}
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
              <GallerySection ngoId={ngo.id} setZoomedImage={setZoomedImage} />
            )}
          </div>

        </div>
      </div>

      {/* Lightbox Modal */}
      {zoomedImage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-in fade-in duration-200" 
          onClick={() => setZoomedImage(null)}
        >
          <div className="relative max-w-5xl max-h-[90vh] overflow-hidden" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setZoomedImage(null)}
              className="absolute top-4 right-4 h-9 w-9 text-white bg-black/40 hover:bg-black/60 flex items-center justify-center rounded-full transition cursor-pointer z-50 shadow-md"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={zoomedImage}
              alt="Zoomed asset"
              className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl border border-white/10"
            />
          </div>
        </div>
      )}
    </div>
  );
}
