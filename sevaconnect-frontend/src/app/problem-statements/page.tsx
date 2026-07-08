"use client";

import { useState } from "react";
import {
  Bookmark,
  CheckCircle2,
  MapPin,
  Clock,
  ChevronDown,
  Droplet,
  Laptop,
  Recycle,
  UtensilsCrossed,
  BookOpen,
  Users,
  Sprout,
  Stethoscope,
} from "lucide-react";
import Header from "@/components/Header";

const categories = [
  "Environment",
  "Education",
  "Health",
  "Women Empowerment",
  "Rural Development",
  "Water",
  "Others",
];

const categoryStyles: Record<string, string> = {
  Environment: "bg-green-50 text-green-700",
  Education: "bg-orange-50 text-orange-600",
  Health: "bg-red-50 text-red-600",
  "Women Empowerment": "bg-purple-50 text-purple-600",
};

const problemStatements = [
  {
    title: "Water Conservation Awareness Campaign",
    category: "Environment",
    ngo: "Green Earth Foundation",
    location: "Pune Rural",
    duration: "3 Months",
    icon: Droplet,
    iconBg: "from-sky-400 to-blue-600",
  },
  {
    title: "Digital Literacy Program for Rural Students",
    category: "Education",
    ngo: "EduRise NGO",
    location: "Pune Rural",
    duration: "6 Months",
    icon: Laptop,
    iconBg: "from-orange-300 to-amber-500",
  },
  {
    title: "Waste Management Awareness Drive",
    category: "Environment",
    ngo: "Clean Planet Initiative",
    location: "Pune City",
    duration: "2 Months",
    icon: Recycle,
    iconBg: "from-emerald-400 to-green-600",
  },
  {
    title: "Nutrition Awareness Program in Communities",
    category: "Health",
    ngo: "Health For All",
    location: "Pune Rural",
    duration: "3 Months",
    icon: UtensilsCrossed,
    iconBg: "from-rose-400 to-red-500",
  },
  {
    title: "After School Learning Support Program",
    category: "Education",
    ngo: "Bright Future Foundation",
    location: "Pune City",
    duration: "4 Months",
    icon: BookOpen,
    iconBg: "from-amber-300 to-orange-500",
  },
  {
    title: "Skill Development for Women in Rural Areas",
    category: "Women Empowerment",
    ngo: "Women Rise Foundation",
    location: "Pune Rural",
    duration: "5 Months",
    icon: Users,
    iconBg: "from-fuchsia-400 to-purple-600",
  },
  {
    title: "Tree Plantation and Greenery Drive",
    category: "Environment",
    ngo: "Prakriti NGO",
    location: "Pune City",
    duration: "2 Months",
    icon: Sprout,
    iconBg: "from-lime-400 to-green-600",
  },
  {
    title: "Health Check-up Camp in Rural Areas",
    category: "Health",
    ngo: "Swasthya Seva Trust",
    location: "Pune Rural",
    duration: "2 Months",
    icon: Stethoscope,
    iconBg: "from-red-400 to-rose-600",
  },
];

export default function ProblemStatementsPage() {
  const [selected, setSelected] = useState<string[]>([]);

  const toggleCategory = (cat: string) => {
    setSelected((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero */}
      <section className="flex items-center justify-between gap-10 bg-gray-50 px-8 py-14">
        <div className="max-w-xl">
          <h1 className="text-4xl font-extrabold text-gray-900">
            Problem Statements
          </h1>
          <p className="mt-3 text-gray-500">
            Explore real-world challenges posted by NGOs and find
            opportunities to create meaningful impact.
          </p>
        </div>
        <div className="hidden shrink-0 md:block">
          <div className="flex h-40 w-64 items-center justify-center rounded-2xl bg-gradient-to-br from-green-100 to-emerald-50">
            <CheckCircle2 className="h-16 w-16 text-green-600" />
          </div>
        </div>
      </section>

      <div className="mx-auto flex max-w-7xl gap-8 px-8 py-10">
        {/* Sidebar filters */}
        <aside className="w-64 shrink-0">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Filters</h3>
            <button
              onClick={() => setSelected([])}
              className="text-sm text-green-700 hover:underline"
            >
              Clear All
            </button>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between">
              <p className="font-medium text-gray-800">Categories</p>
              <ChevronDown className="h-4 w-4 text-gray-400" />
            </div>
            <div className="mt-3 space-y-3">
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={selected.length === 0}
                  onChange={() => setSelected([])}
                  className="h-4 w-4 rounded accent-green-700"
                />
                All Categories
              </label>
              {categories.map((cat) => (
                <label
                  key={cat}
                  className="flex items-center gap-2 text-sm text-gray-700"
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(cat)}
                    onChange={() => toggleCategory(cat)}
                    className="h-4 w-4 rounded accent-green-700"
                  />
                  {cat}
                </label>
              ))}
            </div>
          </div>

          {["Location", "Project Duration", "No. of Students Required"].map(
            (section) => (
              <div
                key={section}
                className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4"
              >
                <p className="font-medium text-gray-800">{section}</p>
                <ChevronDown className="h-4 w-4 text-gray-400" />
              </div>
            )
          )}

          <button className="mt-6 w-full rounded-lg bg-green-700 py-2.5 text-sm font-medium text-white hover:bg-green-800">
            Apply Filters
          </button>
        </aside>

        {/* Cards */}
        <div className="flex-1">
          <div className="mb-4 flex justify-end">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              Sort by:
              <select className="rounded-lg border border-gray-200 px-3 py-1.5 text-gray-700 focus:outline-none">
                <option>Newest First</option>
                <option>Oldest First</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {problemStatements.map((ps) => {
              const Icon = ps.icon;
              return (
                <div
                  key={ps.title}
                  className="overflow-hidden rounded-xl border border-gray-100 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div
                    className={`relative flex h-32 items-center justify-center bg-gradient-to-br ${ps.iconBg}`}
                  >
                    <Icon className="h-10 w-10 text-white/90" />
                    <button className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90">
                      <Bookmark className="h-4 w-4 text-gray-600" />
                    </button>
                  </div>
                  <div className="p-4">
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium ${
                        categoryStyles[ps.category] ??
                        "bg-gray-50 text-gray-600"
                      }`}
                    >
                      {ps.category}
                    </span>
                    <h3 className="mt-2 text-[15px] font-semibold leading-snug text-gray-900">
                      {ps.title}
                    </h3>
                    <div className="mt-2 flex items-center gap-1 text-sm text-gray-500">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                      {ps.ngo}
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {ps.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {ps.duration}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}