"use client";

import { useState } from "react";
import { Search, MapPin, ArrowRight, ChevronDown, GraduationCap } from "lucide-react";
import Header from "@/components/Header";

const categories = [
  "Engineering",
  "Management",
  "Arts & Humanities",
  "Science",
  "Commerce",
  "Education",
  "Law",
  "Medical",
  "Others",
];

const categoryStyles: Record<string, string> = {
  Management: "bg-purple-50 text-purple-600",
  Engineering: "bg-blue-50 text-blue-600",
  "Arts & Humanities": "bg-red-50 text-red-500",
};

const colleges = [
  {
    name: "Symbiosis International University",
    location: "Pune, Maharashtra",
    category: "Management",
  },
  {
    name: "Indian Institute of Technology Bombay",
    location: "Mumbai, Maharashtra",
    category: "Engineering",
  },
  {
    name: "Christ University",
    location: "Bengaluru, Karnataka",
    category: "Arts & Humanities",
  },
  {
    name: "St. Xavier's College",
    location: "Mumbai, Maharashtra",
    category: "Arts & Humanities",
  },
  {
    name: "Lady Shri Ram College for Women",
    location: "New Delhi, Delhi",
    category: "Arts & Humanities",
  },
  {
    name: "Amity University",
    location: "Noida, Uttar Pradesh",
    category: "Management",
  },
  {
    name: "Loyola College",
    location: "Chennai, Tamil Nadu",
    category: "Arts & Humanities",
  },
  {
    name: "Vellore Institute of Technology",
    location: "Vellore, Tamil Nadu",
    category: "Engineering",
  },
];

export default function CollegesPage() {
  const [selected, setSelected] = useState<string[]>([]);

  const toggleCategory = (cat: string) => {
    setSelected((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Page header */}
      <section className="flex items-center justify-between gap-10 px-8 py-10">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Colleges</h1>
          <p className="mt-2 max-w-xl text-gray-500">
            Explore and connect with verified colleges that are committed to
            social impact and community collaboration.
          </p>
        </div>
        <div className="relative hidden w-96 shrink-0 md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search Colleges by name, city, or keyword..."
            className="w-full rounded-full border border-gray-200 py-2.5 pl-9 pr-4 text-sm text-gray-700 placeholder:text-gray-400 focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
          />
        </div>
      </section>

      <div className="mx-auto flex max-w-7xl gap-8 px-8 pb-14">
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

          {["Location", "Affiliation Type", "Accreditation", "Student Strength"].map(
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

        {/* College list */}
        <div className="flex-1 divide-y divide-gray-100 rounded-xl border border-gray-100">
          {colleges.map((college) => (
            <div
              key={college.name}
              className="flex items-center gap-5 px-5 py-4"
            >
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-gray-200 to-gray-300" />
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white">
                <GraduationCap className="h-6 w-6 text-gray-500" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{college.name}</h3>
                <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                  <MapPin className="h-3.5 w-3.5" />
                  {college.location}
                </p>
              </div>
              <span
                className={`rounded-md px-3 py-1 text-xs font-medium ${
                  categoryStyles[college.category] ??
                  "bg-gray-50 text-gray-600"
                }`}
              >
                {college.category}
              </span>
              <button className="flex items-center gap-1 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-50">
                View Profile
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}