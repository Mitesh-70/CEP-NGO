// src/app/ngos/page.tsx
"use client";

import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Search,
  MapPin,
  Globe,
  Mail,
  BadgeCheck,
  Building2,
  ChevronDown,
  Pin,
  Clock,
  Users,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NGODetailView from "@/components/NGODetailView";
import type { NGO } from "@/types/ngo";
import { SocialIconList } from "@/components/SocialIcons";

// ── Types ──────────────────────────────────────────────────────────────────

interface NgoPublic {
  id: string;
  name: string;
  registrationNumber: string;
  category: string;
  location: string;
  about: string;
  website: string;
  phone: string;
  email: string;
  logoUrl: string;
  coverUrl?: string;
  estYear: string;
  ngoType: string;
  focusAreas: string[];
  vision?: string;
  mission?: string;
  beneficiaries: string;
  verificationStatus?: string;
  approvalStatus?: string;
  createdAt: string;
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  twitter?: string;
  youtube?: string;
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

// ── Helpers ────────────────────────────────────────────────────────────────

/** Map a backend NgoPublic record to the NGO type expected by NGODetailView */
function toNGO(n: NgoPublic): NGO {
  return {
    id: n.id,
    name: n.name,
    category: n.category || "Others",
    location: n.location,
    description: n.about,
    longDescription: n.about,
    coverImage: n.coverUrl || n.logoUrl || "",
    logoUrl: n.logoUrl,
    coverUrl: n.coverUrl,
    verified: n.verificationStatus === "ACTIVE",
    established: n.estYear,
    registrationNo: n.registrationNumber,
    address: n.location,
    email: n.email,
    phone: n.phone,
    website: n.website,
    focusAreas: Array.isArray(n.focusAreas) ? n.focusAreas : [],
    vision: n.vision,
    mission: n.mission,
    facebook: n.facebook,
    instagram: n.instagram,
    linkedin: n.linkedin,
    twitter: n.twitter,
    youtube: n.youtube,
  };
}

// ── Category colour map ────────────────────────────────────────────────────

const categoryStyles: Record<string, string> = {
  Environment: "bg-green-50 text-green-700 border-green-200",
  Education: "bg-orange-50 text-orange-600 border-orange-200",
  Health: "bg-red-50 text-red-600 border-red-200",
  "Women Empowerment": "bg-purple-50 text-purple-600 border-purple-200",
  "Rural Development": "bg-lime-50 text-lime-700 border-lime-200",
  Water: "bg-sky-50 text-sky-600 border-sky-200",
  Others: "bg-gray-50 text-gray-600 border-gray-200",
};

const categoryBg: Record<string, string> = {
  Environment: "from-emerald-400 to-green-600",
  Education: "from-orange-300 to-amber-500",
  Health: "from-rose-400 to-red-500",
  "Women Empowerment": "from-fuchsia-400 to-purple-600",
  "Rural Development": "from-lime-400 to-green-600",
  Water: "from-sky-400 to-blue-600",
  Others: "from-gray-300 to-gray-500",
};

const CATEGORIES = [
  "All Categories",
  "Environment",
  "Education",
  "Health",
  "Women Empowerment",
  "Rural Development",
  "Water",
  "Others",
];

// ── NGO Card ───────────────────────────────────────────────────────────────

function NgoCard({
  ngo,
  index,
  isPinned,
  onTogglePin,
  onClick,
}: {
  ngo: NgoPublic;
  index: number;
  isPinned: boolean;
  onTogglePin: (id: string) => void;
  onClick: () => void;
}) {
  const catStyle = categoryStyles[ngo.category] || "bg-gray-50 text-gray-600 border-gray-200";
  const catBg = categoryBg[ngo.category] || "from-green-400 to-green-600";
  const [imgErr, setImgErr] = useState(false);
  const displayImage = ngo.coverUrl || ngo.logoUrl;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.5) }}
      onClick={onClick}
      className={`flex flex-col rounded-2xl border bg-white hover:-translate-y-0.5 transition-all duration-200 cursor-pointer overflow-hidden ${
        isPinned ? "border-green-400 ring-1 ring-green-400 shadow-[0_0_15px_rgba(34,197,94,0.3)] hover:shadow-[0_0_20px_rgba(34,197,94,0.4)]" : "border-gray-100 shadow-sm hover:shadow-md"
      }`}
    >
      <div className={`relative h-32 w-full overflow-hidden flex items-center justify-center bg-gradient-to-br ${catBg}`}>
        {displayImage && !imgErr ? (
          <img src={displayImage} alt={ngo.name} className="w-full h-full object-cover" onError={() => setImgErr(true)} />
        ) : (
          <Building2 className="h-12 w-12 text-white/90" />
        )}
        {/* Pin toggle button */}
        <button
          onClick={(e) => { e.stopPropagation(); onTogglePin(ngo.id); }}
          title={isPinned ? "Unpin NGO" : "Pin NGO to top"}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg shadow-sm transition-all duration-200 cursor-pointer ${
            isPinned
              ? "bg-[#15803D] hover:bg-[#166534]"
              : "bg-white/90 hover:bg-white"
          }`}
        >
          <Pin
            className={`h-4 w-4 transition-transform duration-200 ${
              isPinned
                ? "text-white fill-white -rotate-45"
                : "text-gray-500 hover:text-[#15803D] -rotate-45"
            }`}
          />
        </button>
        {/* Pinned badge */}
        {isPinned && (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-[#15803D] px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
            <Pin className="h-2.5 w-2.5 fill-white -rotate-45" /> Pinned
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between mb-2">
          <span className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${catStyle}`}>
            {ngo.category || "NGO"}
          </span>
        </div>

        <h3 className="text-[15px] font-bold text-gray-900 leading-snug line-clamp-2 mb-2">{ngo.name}</h3>

        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mb-3">
          {ngo.verificationStatus === "ACTIVE" && (
            <span className="flex items-center gap-1 font-bold text-green-700">
              <BadgeCheck className="h-3.5 w-3.5" /> Verified
            </span>
          )}
          {ngo.location && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> <span className="truncate max-w-[100px]">{ngo.location}</span>
            </span>
          )}
          {ngo.estYear && (
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> Est. {ngo.estYear}
            </span>
          )}
        </div>

        <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 mb-4 flex-1">
          {ngo.about || "Dedicated to making a difference and driving impactful change."}
        </p>

        <div className="mt-auto pt-3 border-t border-gray-100">
          {(ngo.facebook || ngo.instagram || ngo.linkedin || ngo.twitter || ngo.youtube) && (
            <div className="mb-3">
              <SocialIconList socials={ngo} size="sm" />
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
              <Users className="h-4 w-4 text-gray-400" />
              {ngo.beneficiaries ? (
                <span className="truncate max-w-[150px]">{ngo.beneficiaries} Beneficiaries</span>
              ) : "Community Impact"}
            </span>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-green-50 text-green-700">
              {(ngo.approvalStatus === 'APPROVED' || ngo.verificationStatus === 'ACTIVE') ? "Active" : "Joined"}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────

const LS_KEY = "pinnedNgoIds";

export default function NGOsPage() {
  const [ngoList, setNgoList] = useState<NgoPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // ── Pin state (persisted in localStorage) ──────────────────────────────
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(() => {
    if (typeof window === "undefined") return new Set();
    try {
      const stored = localStorage.getItem(LS_KEY);
      return stored ? new Set<string>(JSON.parse(stored)) : new Set<string>();
    } catch {
      return new Set<string>();
    }
  });

  const togglePin = (id: string) => {
    setPinnedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      try {
        localStorage.setItem(LS_KEY, JSON.stringify([...next]));
      } catch { /* storage unavailable */ }
      return next;
    });
  };

  // Sidebar filters state
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [locationOpen, setLocationOpen] = useState(true);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);

  // Detail view state
  const [selectedNGO, setSelectedNGO] = useState<NGO | null>(null);

  // Derived unique locations for sidebar filter
  const allLocations = useMemo(() => {
    const locSet = new Set<string>();
    ngoList.forEach((n) => {
      if (n.location) locSet.add(n.location);
    });
    return Array.from(locSet).sort();
  }, [ngoList]);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleLocation = (loc: string) => {
    setSelectedLocations((prev) =>
      prev.includes(loc) ? prev.filter((l) => l !== loc) : [...prev, loc]
    );
  };

  const handleClearAll = () => {
    setSelectedCategories([]);
    setSelectedLocations([]);
    setSearchQuery("");
  };

  useEffect(() => {
    const load = async () => {
      try {
        const { ngos: ngoApi } = await import("@/lib/api");
        const data = await ngoApi.getPublic();
        setNgoList(data);
      } catch (err) {
        console.error("Failed to load NGOs", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSelectNGO = (raw: NgoPublic) => {
    setSelectedNGO(toNGO(raw));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => {
    setSelectedNGO(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Filtered + pinned-first sort
  const filteredNGOs = useMemo(() => {
    const matched = ngoList.filter((ngo) => {
      const matchesSearch =
        ngo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ngo.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ngo.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ngo.about.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategories.length === 0 || selectedCategories.includes(ngo.category);

      const matchesLocation =
        selectedLocations.length === 0 || selectedLocations.includes(ngo.location);

      return matchesSearch && matchesCategory && matchesLocation;
    });

    // Pinned NGOs always float to the top
    matched.sort((a, b) => {
      const aPinned = pinnedIds.has(a.id) ? 0 : 1;
      const bPinned = pinnedIds.has(b.id) ? 0 : 1;
      return aPinned - bPinned;
    });

    return matched;
  }, [searchQuery, selectedCategories, selectedLocations, ngoList, pinnedIds]);

  const pinnedCount = useMemo(
    () => filteredNGOs.filter((n) => pinnedIds.has(n.id)).length,
    [filteredNGOs, pinnedIds]
  );

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* ── Detail view ── */}
      {selectedNGO ? (
        <NGODetailView ngo={selectedNGO} onBack={handleBack} />
      ) : (
        <>
          {/* Header section */}
          <section className="border-b border-gray-100 bg-white">
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">NGOs</h1>
                  <p className="mt-2 max-w-2xl text-base text-gray-500">
                    Discover and connect with verified NGOs working towards a better tomorrow.
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                  className="relative w-full lg:w-[340px] lg:flex-shrink-0"
                >
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search NGOs by name, category..."
                    className="w-full rounded-full border border-gray-200 bg-white py-2.5 pl-11 pr-4 text-sm text-gray-700 shadow-sm outline-none transition focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/20"
                  />
                </motion.div>
              </div>
            </div>
          </section>

          {/* Content */}
          <div className="mx-auto flex max-w-7xl gap-8 px-8 pb-14 pt-6">
            {/* Sidebar filters */}
            <aside className="w-64 shrink-0">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-gray-900">Filters</h3>
                <button
                  onClick={handleClearAll}
                  className="text-base text-green-700 hover:underline font-medium cursor-pointer"
                >
                  Clear All
                </button>
              </div>

              {/* Categories Filter */}
              <div className="mb-6">
                <div className="flex items-center justify-between">
                  <p className="text-lg font-medium text-gray-800">Categories</p>
                  <ChevronDown className="h-5 w-5 text-gray-400" />
                </div>
                <div className="mt-4 space-y-4">
                  <label className="flex items-center gap-3 text-[15px] text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedCategories.length === 0}
                      onChange={() => setSelectedCategories([])}
                      className="h-5 w-5 rounded border-gray-300 accent-green-700 cursor-pointer"
                    />
                    All Categories
                  </label>
                  {CATEGORIES.filter(c => c !== "All Categories").map((cat) => (
                    <label
                      key={cat}
                      className="flex items-center gap-3 text-[15px] text-gray-700 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat)}
                        onChange={() => toggleCategory(cat)}
                        className="h-5 w-5 rounded border-gray-300 accent-green-700 cursor-pointer"
                      />
                      {cat}
                    </label>
                  ))}
                </div>
              </div>

              {/* Location Filter */}
              {allLocations.length > 0 && (
                <div className="mt-8 border-t border-gray-100 pt-6">
                  <button
                    onClick={() => setLocationOpen((o) => !o)}
                    className="flex w-full items-center justify-between cursor-pointer"
                  >
                    <p className="text-lg font-medium text-gray-800">Location</p>
                    <ChevronDown
                      className={`h-5 w-5 text-gray-400 transition-transform ${locationOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  {locationOpen && (
                    <div className="mt-4 space-y-4">
                      {allLocations.map((loc) => (
                        <label
                          key={loc}
                          className="flex items-center gap-3 text-[15px] text-gray-700 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedLocations.includes(loc)}
                            onChange={() => toggleLocation(loc)}
                            className="h-5 w-5 rounded border-gray-300 accent-green-700 cursor-pointer"
                          />
                          {loc}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </aside>

            {/* NGO list */}
            <div className="flex-1">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-400">
                  <div className="h-8 w-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm font-semibold">Loading NGOs...</span>
                </div>
              ) : filteredNGOs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-400 rounded-xl border border-dashed border-gray-200">
                  <Building2 className="h-12 w-12 text-gray-200" />
                  <p className="font-semibold">
                    {ngoList.length === 0
                      ? "No NGOs registered yet."
                      : "No NGOs match your filters."}
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-sm text-gray-500 mb-5 font-medium">
                    Showing {filteredNGOs.length} of {ngoList.length} NGO
                    {ngoList.length !== 1 ? "s" : ""}
                  </p>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredNGOs.map((ngo, index) => (
                        <NgoCard
                          key={ngo.id}
                          ngo={ngo}
                          index={index}
                          isPinned={pinnedIds.has(ngo.id)}
                          onTogglePin={togglePin}
                          onClick={() => handleSelectNGO(ngo)}
                        />
                      ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
      <Footer />
    </div>
  );
}