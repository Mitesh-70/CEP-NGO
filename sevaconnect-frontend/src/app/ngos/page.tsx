// src/app/ngos/page.tsx
"use client";

import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import Header from "@/components/Header";
import NGOCard from "@/components/Cards/NGOCard";
import NGOFilter from "@/components/Sidebar/NGOFilter";
import NGODetailView from "@/components/NGODetailView";
import { ngos } from "@/data/ngos";
import type { NGO } from "@/types/ngo";

export default function NGOsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["All Categories"]);
  const [selectedNGO, setSelectedNGO] = useState<NGO | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const selectId = urlParams.get("select");
      if (selectId) {
        const found = ngos.find(n => n.id === selectId);
        if (found) {
          setSelectedNGO(found);
        }
      }
    }
  }, []);

  const handleCategoryChange = (category: string) => {
    if (category === "All Categories") {
      setSelectedCategories(["All Categories"]);
      return;
    }
    setSelectedCategories((prev) => {
      const withoutAll = prev.filter((c) => c !== "All Categories");
      if (withoutAll.includes(category)) {
        const updated = withoutAll.filter((c) => c !== category);
        return updated.length === 0 ? ["All Categories"] : updated;
      }
      return [...withoutAll, category];
    });
  };

  const handleClearAll = () => {
    setSelectedCategories(["All Categories"]);
    setSearchQuery("");
  };

  const handleSelectNGO = (ngo: NGO) => {
    setSelectedNGO(ngo);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => {
    setSelectedNGO(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filteredNGOs = useMemo(() => {
    return ngos.filter((ngo) => {
      const matchesSearch =
        ngo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ngo.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ngo.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategories.includes("All Categories") ||
        selectedCategories.includes(ngo.category);

      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategories]);

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {selectedNGO ? (
        <NGODetailView ngo={selectedNGO} onBack={handleBack} />
      ) : (
        <>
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
                    placeholder="Search NGOs by name, keywords..."
                    className="w-full rounded-full border border-gray-200 bg-white py-2.5 pl-11 pr-4 text-sm text-gray-700 shadow-sm outline-none transition focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/20"
                  />
                </motion.div>
              </div>
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-8 lg:flex-row">
              <motion.aside
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
                className="w-full lg:w-[280px] lg:flex-shrink-0"
              >
                <NGOFilter
                  selectedCategories={selectedCategories}
                  onCategoryChange={handleCategoryChange}
                  onClearAll={handleClearAll}
                />
              </motion.aside>

              <div className="flex-1">
                {filteredNGOs.length === 0 ? (
                  <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-gray-200 text-gray-400">
                    No NGOs found matching your filters.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredNGOs.map((ngo, index) => (
                      <div
                        key={ngo.id}
                        onClick={() => handleSelectNGO(ngo)}
                        className="cursor-pointer"
                      >
                        <NGOCard ngo={ngo} index={index} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}