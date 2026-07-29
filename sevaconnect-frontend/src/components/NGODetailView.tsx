"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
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
  ShieldCheck,
  Lightbulb,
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
        // gallery endpoint may not have posts — silently ignore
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

  // Flatten images from all posts, associating them with their captions
  const allImages = posts.flatMap((post) => 
    (post.images || []).map((imgUrl) => ({
      id: post.id,
      caption: post.caption,
      url: imgUrl,
    }))
  );

  if (allImages.length === 0) {
    return (
      <div className="py-12 text-center text-gray-500">
        <p>No gallery images uploaded yet.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 md:grid-cols-8 gap-2 pb-8">
      {allImages.map((img, idx) => (
        <div
          key={`${img.id}-${idx}`}
          className="relative aspect-square overflow-hidden rounded-xl border border-gray-100 group cursor-zoom-in bg-gray-50"
          onClick={() => setZoomedImage(img.url)}
        >
          <img
            src={img.url}
            alt={img.caption || "Gallery image"}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {img.caption && (
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
              <p className="text-white text-sm font-medium line-clamp-3">{img.caption}</p>
            </div>
          )}
        </div>
      ))}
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
  const [activeTab, setActiveTab] = useState<"about" | "gallery">("about");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="w-full bg-[#f8f9fa] min-h-screen pb-12 animate-in fade-in duration-200">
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

        <div className="flex flex-col gap-6 items-start">
          
          <div className="w-full">
            {/* Profile Card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

              {/* Cover Banner */}
              <div className="relative h-[240px] w-full bg-gray-100">
                <CoverImage src={ngo.coverImage} alt={`${ngo.name} cover`} />
                <div className="absolute inset-0 bg-black/5" />
              </div>

              {/* Logo + Name row */}
              <div className="px-8 pb-0">
                {/* Row 1: Logo circle (overlaps banner) */}
                <div className="relative -mt-12 mb-4">
                  <div className={`h-[100px] w-[100px] rounded-full border-[4px] border-white shadow-md flex items-center justify-center ${style.iconBg} shrink-0 bg-white overflow-hidden`}>
                     {ngo.logoUrl ? (
                        <img src={ngo.logoUrl} alt={ngo.name} className="h-full w-full object-cover" />
                     ) : (
                        <Icon className={`h-10 w-10 ${style.iconColor}`} />
                     )}
                  </div>
                </div>

                {/* Row 2: NGO name + verified badge + action buttons */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{ngo.name}</h1>
                      {ngo.verified && (
                        <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-green-50 text-green-700 border border-green-200 shrink-0">
                          <CheckCircle2 className="h-3 w-3" /> Verified NGO
                        </span>
                      )}
                    </div>
                    {(ngo.description || ngo.longDescription) && (
                      <div className="text-[14px] text-gray-500 font-medium italic mb-3">{ngo.description || ngo.longDescription}</div>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-3 shrink-0">
                    {ngo.website && (
                      <a
                        href={ngo.website.startsWith('http') ? ngo.website : `https://${ngo.website}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-5 py-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        Visit Website
                      </a>
                    )}
                    <button className="px-5 py-2.5 rounded-lg bg-[#008A4B] hover:bg-[#00703C] text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer">
                      Contact NGO
                    </button>
                  </div>
                </div>
                
                {/* Tabs */}
                <div className="flex gap-6 mt-6">
                  <button 
                    className={`pb-4 text-[15px] font-bold border-b-2 transition-colors ${activeTab === 'about' ? 'border-[#008A4B] text-[#008A4B]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    onClick={() => setActiveTab('about')}
                  >
                    About
                  </button>
                  <button 
                    className={`pb-4 text-[15px] font-bold border-b-2 transition-colors ${activeTab === 'gallery' ? 'border-[#008A4B] text-[#008A4B]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    onClick={() => setActiveTab('gallery')}
                  >
                    Gallery
                  </button>
                </div>
              </div>

              {/* Main Content Info */}
              <div className="p-8 border-t border-gray-100 bg-white">
                {activeTab === 'about' && (
             <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
               <div className="lg:col-span-7 flex flex-col gap-8">
                 <div>
                   <div className="flex items-center gap-2 mb-3">
                     <Building2 className="h-5 w-5 text-[#008A4B]" />
                     <h3 className="text-[16px] font-extrabold text-gray-900">About Us</h3>
                   </div>
                   <div className="space-y-4 pl-7">
                     {ngo.longDescription || ngo.description ? <div className="text-[14px] font-medium text-gray-600 leading-relaxed">{ngo.longDescription || ngo.description}</div> : null}
                   </div>
                 </div>

                 {ngo.vision && (
                 <div>
                    <div className="flex items-center gap-2 mb-2">
                       <span className="flex items-center justify-center h-6 w-6 rounded-full bg-green-50 text-green-600">
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                       </span>
                       <h3 className="text-[16px] font-extrabold text-gray-900">Vision</h3>
                    </div>
                    <div className="pl-8 text-[14px] font-medium text-gray-600 leading-relaxed">
                       {ngo.vision}
                    </div>
                 </div>
                 )}

                 {ngo.mission && (
                 <div>
                    <div className="flex items-center gap-2 mb-2">
                       <span className="flex items-center justify-center h-6 w-6 rounded-full bg-green-50 text-green-600">
                          <Target className="h-4 w-4" />
                       </span>
                       <h3 className="text-[16px] font-extrabold text-gray-900">Mission</h3>
                    </div>
                    <div className="pl-8 text-[14px] font-medium text-gray-600 leading-relaxed">
                       {ngo.mission}
                    </div>
                 </div>
                 )}

                 {ngo.focusAreas && ngo.focusAreas.length > 0 && (
                 <div>
                    <div className="flex items-center gap-2 mb-3">
                       <Globe className="h-5 w-5 text-[#008A4B]" />
                       <h3 className="text-[16px] font-extrabold text-gray-900">Focus Areas</h3>
                    </div>
                    <div className="flex flex-wrap gap-2 pl-7 mt-1">
                      {ngo.focusAreas.map((area, idx) => (
                        <span key={idx} className="px-4 py-1 bg-green-50 border border-green-100 text-green-700 rounded-full text-xs font-bold">
                          {area}
                        </span>
                      ))}
                    </div>
                 </div>
                 )}
               </div>

               <div className="lg:col-span-5">
                 <div className="flex items-center gap-2 pb-4">
                   <Phone className="h-5 w-5 text-[#008A4B]" />
                   <h3 className="text-[16px] font-extrabold text-gray-900">Contact Information</h3>
                 </div>
                 <div className="flex flex-col gap-4">
                   {ngo.phone && (
                   <div className="flex items-center gap-3">
                     <Phone className="h-4.5 w-4.5 text-gray-400 shrink-0" />
                     <span className="text-[14px] font-semibold text-gray-800">{ngo.phone}</span>
                   </div>
                   )}
                   {ngo.email && (
                   <div className="flex items-center gap-3">
                     <Mail className="h-4.5 w-4.5 text-gray-400 shrink-0" />
                     <span className="text-[14px] font-semibold text-gray-800">{ngo.email}</span>
                   </div>
                   )}
                   {ngo.website && (
                   <div className="flex items-center gap-3">
                     <Globe className="h-4.5 w-4.5 text-gray-400 shrink-0" />
                     <span className="text-[14px] font-bold text-gray-800">{ngo.website}</span>
                   </div>
                   )}
                   {ngo.address && (
                   <div className="flex items-start gap-3">
                     <MapPin className="h-4.5 w-4.5 text-gray-400 mt-0.5 shrink-0" />
                     <span className="text-[14px] font-semibold text-gray-800 leading-snug">{ngo.address}</span>
                   </div>
                   )}
                 </div>

                 <div className="grid grid-cols-2 gap-4 mt-8">
                    <div className="bg-[#f8fcf9] p-4 rounded-xl border border-gray-100/60">
                       <div className="flex items-center gap-2 mb-2">
                          <MapPin className="h-3.5 w-3.5 text-green-600" />
                          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Location</span>
                       </div>
                       <span className="text-[13px] font-extrabold text-gray-900">{ngo.location || "-"}</span>
                    </div>
                    <div className="bg-[#f8fcf9] p-4 rounded-xl border border-gray-100/60">
                       <div className="flex items-center gap-2 mb-2">
                          <Calendar className="h-3.5 w-3.5 text-green-600" />
                          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Est. Year</span>
                       </div>
                       <span className="text-[13px] font-extrabold text-gray-900">{ngo.established || "-"}</span>
                    </div>
                    <div className="bg-[#f8fcf9] p-4 rounded-xl border border-gray-100/60">
                       <div className="flex items-center gap-2 mb-2">
                          <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
                          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Reg No.</span>
                       </div>
                       <span className="text-[13px] font-extrabold text-gray-900">{ngo.registrationNo || "-"}</span>
                    </div>
                    <div className="bg-[#f8fcf9] p-4 rounded-xl border border-gray-100/60">
                       <div className="flex items-center gap-2 mb-2">
                          <Users className="h-3.5 w-3.5 text-green-600" />
                          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">NGO Type</span>
                       </div>
                       <span className="text-[13px] font-extrabold text-gray-900">{ngo.category || "-"}</span>
                    </div>
                 </div>

                 {/* Connect on Social Media */}
                 {(ngo.facebook || ngo.instagram || ngo.linkedin || ngo.twitter || ngo.youtube) && (
                   <div className="mt-8 pt-6 border-t border-gray-100">
                     <h3 className="text-[14px] font-extrabold text-gray-700 mb-3">Connect on Social Media</h3>
                     <SocialIconList socials={ngo} size="md" />
                   </div>
                 )}
               </div>
             </div>
                )}
                
                {activeTab === 'gallery' && (
                  <GallerySection ngoId={ngo.id} setZoomedImage={setZoomedImage} />
                )}
              </div>
            </div>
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
