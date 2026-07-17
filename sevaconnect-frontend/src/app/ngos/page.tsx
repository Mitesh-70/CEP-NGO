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
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NGODetailView from "@/components/NGODetailView";
import type { NGO } from "@/types/ngo";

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
  estYear: string;
  ngoType: string;
  focusAreas: string[];
  beneficiaries: string;
  verificationStatus: string;
  createdAt: string;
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
    coverImage: n.logoUrl || "",
    verified: n.verificationStatus === "ACTIVE",
    established: n.estYear,
    registrationNo: n.registrationNumber,
    address: n.location,
    email: n.email,
    phone: n.phone,
    website: n.website,
    focusAreas: Array.isArray(n.focusAreas) ? n.focusAreas : [],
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

// ── Logo component ─────────────────────────────────────────────────────────

function NgoLogo({ src, name, category }: { src: string; name: string; category: string }) {
  const [err, setErr] = useState(false);
  if (!src || err) {
    const bg = categoryBg[category] || "from-green-400 to-green-600";
    return (
      <div
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${bg} text-white font-extrabold text-lg shadow-sm`}
      >
        {name.slice(0, 2).toUpperCase()}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={name}
      onError={() => setErr(true)}
      className="h-14 w-14 shrink-0 rounded-xl object-contain border border-gray-100 bg-white p-1.5 shadow-sm"
    />
  );
}

// ── NGO Card ───────────────────────────────────────────────────────────────

function NgoCard({
  ngo,
  index,
  onClick,
}: {
  ngo: NgoPublic;
  index: number;
  onClick: () => void;
}) {
  const catStyle = categoryStyles[ngo.category] || "bg-gray-50 text-gray-600 border-gray-200";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      onClick={onClick}
      className="flex flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
    >
      {/* Header row */}
      <div className="flex items-start gap-4 mb-3">
        <NgoLogo src={ngo.logoUrl} name={ngo.name} category={ngo.category} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span
              className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${catStyle}`}
            >
              {ngo.category || "NGO"}
            </span>
            {ngo.verificationStatus === "ACTIVE" && (
              <span className="flex items-center gap-1 text-[10px] font-bold text-green-700">
                <BadgeCheck className="h-3 w-3" /> Verified
              </span>
            )}
          </div>
          <h3 className="text-sm font-bold text-gray-900 leading-snug line-clamp-2">{ngo.name}</h3>
        </div>
      </div>

      {/* About */}
      {ngo.about && (
        <p className="text-xs text-gray-500 leading-relaxed line-clamp-3 mb-3">{ngo.about}</p>
      )}

      {/* Meta row */}
      <div className="mt-auto pt-3 border-t border-gray-100 space-y-1.5">
        {ngo.location && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-gray-400" />
            <span className="truncate">{ngo.location}</span>
          </div>
        )}
        {ngo.website && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Globe className="h-3.5 w-3.5 shrink-0 text-gray-400" />
            <span className="truncate text-green-700">
              {ngo.website.replace(/^https?:\/\//, "")}
            </span>
          </div>
        )}
        {ngo.email && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Mail className="h-3.5 w-3.5 shrink-0 text-gray-400" />
            <span className="truncate">{ngo.email}</span>
          </div>
        )}
        {ngo.focusAreas && ngo.focusAreas.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {ngo.focusAreas.slice(0, 3).map((area) => (
              <span
                key={area}
                className="rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-semibold text-green-700"
              >
                {area}
              </span>
            ))}
            {ngo.focusAreas.length > 3 && (
              <span className="rounded-full bg-gray-50 px-2 py-0.5 text-[10px] font-semibold text-gray-500">
                +{ngo.focusAreas.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function NGOsPage() {
  const [ngoList, setNgoList] = useState<NgoPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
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

  const filteredNGOs = useMemo(() => {
    return ngoList.filter((ngo) => {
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
  }, [searchQuery, selectedCategories, selectedLocations, ngoList]);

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