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

function CardImage({
  src,
  alt,
  icon: Icon,
  fallbackBg,
}: {
  src: string;
  alt: string;
  icon: any;
  fallbackBg: string;
}) {
  const [error, setError] = useState(false);
  return error ? (
    <div className={`relative flex h-full w-full items-center justify-center bg-gradient-to-br ${fallbackBg}`}>
      <Icon className="h-10 w-10 text-white/90" />
    </div>
  ) : (
    <img
      src={src}
      alt={alt}
      onError={() => setError(true)}
      className="h-full w-full object-cover"
    />
  );
}

const categories = [
  "Environment",
  "Education",
  "Health",
  "Women Empowerment",
  "Rural Development",
  "Water",
  "Others",
];

const locations = ["Pune Rural", "Pune City"];
const durations = ["2 Months", "3 Months", "4 Months", "5 Months", "6 Months", "Ongoing"];
const studentRanges = [
  { label: "1-5 students", min: 1, max: 5 },
  { label: "6-10 students", min: 6, max: 10 },
  { label: "10+ students", min: 11, max: 999 },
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
    duration: "Ongoing",
    icon: Droplet,
    iconBg: "from-sky-400 to-blue-600",
    image: "/water_conservation_1783531951482.jpg",
    studentsRequired: 15,
    status: "Open",
    statusColor: "bg-green-50 text-green-700",
  },
  {
    title: "Digital Literacy Program for Rural Students",
    category: "Education",
    ngo: "EduRise NGO",
    location: "Pune Rural",
    duration: "6 Months",
    icon: Laptop,
    iconBg: "from-orange-300 to-amber-500",
    image: "/digital_literacy_1783531967735.jpg",
    studentsRequired: 8,
    status: "Under Review",
    statusColor: "bg-blue-50 text-blue-700",
  },
  {
    title: "Waste Management Awareness Drive",
    category: "Environment",
    ngo: "Clean Planet Initiative",
    location: "Pune City",
    duration: "Ongoing",
    icon: Recycle,
    iconBg: "from-emerald-400 to-green-600",
    image: "/waste_management_1783531982655.jpg",
    studentsRequired: 12,
    status: "Assigned",
    statusColor: "bg-purple-50 text-purple-700",
  },
  {
    title: "Nutrition Awareness Program in Communities",
    category: "Health",
    ngo: "Health For All",
    location: "Pune Rural",
    duration: "3 Months",
    icon: UtensilsCrossed,
    iconBg: "from-rose-400 to-red-500",
    image: "/nutrition_awareness_1783531996666.jpg",
    studentsRequired: 4,
    status: "Open",
    statusColor: "bg-green-50 text-green-700",
  },
  {
    title: "After School Learning Support Program",
    category: "Education",
    ngo: "Bright Future Foundation",
    location: "Pune City",
    duration: "4 Months",
    icon: BookOpen,
    iconBg: "from-amber-300 to-orange-500",
    image: "/after_school_learning_1783532012134.jpg",
    studentsRequired: 10,
    status: "Open",
    statusColor: "bg-green-50 text-green-700",
  },
  {
    title: "Skill Development for Women in Rural Areas",
    category: "Women Empowerment",
    ngo: "Women Rise Foundation",
    location: "Pune Rural",
    duration: "5 Months",
    icon: Users,
    iconBg: "from-fuchsia-400 to-purple-600",
    image: "/skill_development_1783532027722.jpg",
    studentsRequired: 6,
    status: "Open",
    statusColor: "bg-green-50 text-green-700",
  },
  {
    title: "Tree Plantation and Greenery Drive",
    category: "Environment",
    ngo: "Prakriti NGO",
    location: "Pune City",
    duration: "2 Months",
    icon: Sprout,
    iconBg: "from-lime-400 to-green-600",
    image: "https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=600&q=80",
    studentsRequired: 25,
    status: "Open",
    statusColor: "bg-green-50 text-green-700",
  },
  {
    title: "Health Check-up Camp in Rural Areas",
    category: "Health",
    ngo: "Swasthya Seva Trust",
    location: "Pune Rural",
    duration: "2 Months",
    icon: Stethoscope,
    iconBg: "from-red-400 to-rose-600",
    image: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80",
    studentsRequired: 5,
    status: "Open",
    statusColor: "bg-green-50 text-green-700",
  },
];

export default function ProblemStatementsPage() {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [appliedCategories, setAppliedCategories] = useState<string[]>([]);

  const [locationOpen, setLocationOpen] = useState(true);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [appliedLocations, setAppliedLocations] = useState<string[]>([]);

  const [durationOpen, setDurationOpen] = useState(true);
  const [selectedDurations, setSelectedDurations] = useState<string[]>([]);
  const [appliedDurations, setAppliedDurations] = useState<string[]>([]);

  const [studentOpen, setStudentOpen] = useState(true);
  const [selectedStudentRanges, setSelectedStudentRanges] = useState<string[]>([]);
  const [appliedStudentRanges, setAppliedStudentRanges] = useState<string[]>([]);

  const [sortBy, setSortBy] = useState("Newest First");

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleItem = (
    item: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleApplyFilters = () => {
    setAppliedCategories(selectedCategories);
    setAppliedLocations(selectedLocations);
    setAppliedDurations(selectedDurations);
    setAppliedStudentRanges(selectedStudentRanges);
  };

  const handleClearAll = () => {
    setSelectedCategories([]);
    setAppliedCategories([]);
    setSelectedLocations([]);
    setAppliedLocations([]);
    setSelectedDurations([]);
    setAppliedDurations([]);
    setSelectedStudentRanges([]);
    setAppliedStudentRanges([]);
  };

  const filteredProblemStatements = problemStatements
    .filter((ps) => {
      const matchesCategory =
        appliedCategories.length === 0 || appliedCategories.includes(ps.category);
      const matchesLocation =
        appliedLocations.length === 0 || appliedLocations.includes(ps.location);
      const matchesDuration =
        appliedDurations.length === 0 || appliedDurations.includes(ps.duration);
      const matchesStudents =
        appliedStudentRanges.length === 0 ||
        studentRanges
          .filter((r) => appliedStudentRanges.includes(r.label))
          .some((r) => ps.studentsRequired >= r.min && ps.studentsRequired <= r.max);
      return matchesCategory && matchesLocation && matchesDuration && matchesStudents;
    })
    .sort((a, b) => {
      if (sortBy === "Newest First") {
        return a.title.localeCompare(b.title);
      } else {
        return b.title.localeCompare(a.title);
      }
    });

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero */}
      <section className="bg-white border-b border-gray-100">
        <div className="mx-auto flex h-[260px] max-w-7xl items-center justify-between px-8">

          <div className="max-w-lg">
            <h1 className="text-[48px] font-extrabold leading-tight text-slate-900">
              Problem Statements
            </h1>

      <p className="mt-3 text-lg leading-8 text-gray-500">
        Explore real-world challenges posted by NGOs and find opportunities
        to create meaningful impact.
      </p>
    </div>

    <div className="hidden lg:block relative flex-1 h-[260px]">
      <img
        src="/images-website/problem-statements.png"
        className="absolute right-0 top-[55%] -translate-y-1/2 w-[500px] h-auto object-contain"
        alt=""
      />
    </div>

  </div>
</section>

      <div className="mx-auto flex max-w-7xl gap-8 px-8 py-5">        
        {/* Sidebar filters */}
        <aside className="w-64 shrink-0">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-gray-900">Filters</h3>
            <button
              onClick={handleClearAll}
              className="text-base text-green-700 hover:underline font-medium"
            >
              Clear All
            </button>
          </div>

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
              {categories.map((cat) => (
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
          <div className="mt-8 border-t border-gray-100 pt-6">
            <button
              onClick={() => setLocationOpen((o) => !o)}
              className="flex w-full items-center justify-between"
            >
              <p className="text-lg font-medium text-gray-800">Location</p>
              <ChevronDown
                className={`h-5 w-5 text-gray-400 transition-transform ${locationOpen ? "rotate-180" : ""}`}
              />
            </button>
            {locationOpen && (
              <div className="mt-4 space-y-4">
                {locations.map((loc) => (
                  <label
                    key={loc}
                    className="flex items-center gap-3 text-[15px] text-gray-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedLocations.includes(loc)}
                      onChange={() => toggleItem(loc, setSelectedLocations)}
                      className="h-5 w-5 rounded border-gray-300 accent-green-700 cursor-pointer"
                    />
                    {loc}
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Duration Filter */}
          <div className="mt-8 border-t border-gray-100 pt-6">
            <button
              onClick={() => setDurationOpen((o) => !o)}
              className="flex w-full items-center justify-between"
            >
              <p className="text-lg font-medium text-gray-800">Duration</p>
              <ChevronDown
                className={`h-5 w-5 text-gray-400 transition-transform ${durationOpen ? "rotate-180" : ""}`}
              />
            </button>
            {durationOpen && (
              <div className="mt-4 space-y-4">
                {durations.map((dur) => (
                  <label
                    key={dur}
                    className="flex items-center gap-3 text-[15px] text-gray-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedDurations.includes(dur)}
                      onChange={() => toggleItem(dur, setSelectedDurations)}
                      className="h-5 w-5 rounded border-gray-300 accent-green-700 cursor-pointer"
                    />
                    {dur}
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Students Required Filter */}
          <div className="mt-8 border-t border-gray-100 pt-6">
            <button
              onClick={() => setStudentOpen((o) => !o)}
              className="flex w-full items-center justify-between"
            >
              <p className="text-lg font-medium text-gray-800">Students Needed</p>
              <ChevronDown
                className={`h-5 w-5 text-gray-400 transition-transform ${studentOpen ? "rotate-180" : ""}`}
              />
            </button>
            {studentOpen && (
              <div className="mt-4 space-y-4">
                {studentRanges.map((range) => (
                  <label
                    key={range.label}
                    className="flex items-center gap-3 text-[15px] text-gray-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedStudentRanges.includes(range.label)}
                      onChange={() => toggleItem(range.label, setSelectedStudentRanges)}
                      className="h-5 w-5 rounded border-gray-300 accent-green-700 cursor-pointer"
                    />
                    {range.label}
                  </label>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={handleApplyFilters}
            className="mt-6 w-full rounded-lg bg-green-700 py-2.5 text-sm font-medium text-white hover:bg-green-800 transition-colors"
          >
            Apply Filters
          </button>
        </aside>

        {/* Cards */}
        <div className="flex-1">
          <div className="mb-4 flex justify-end">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              Sort by:
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-gray-700 focus:outline-none"
              >
                <option>Newest First</option>
                <option>Oldest First</option>
              </select>
            </div>
          </div>

          {filteredProblemStatements.length > 0 ? (
            <div className="grid grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
              {filteredProblemStatements.map((ps) => {
                return (
                  <div
                    key={ps.title}
                    className="overflow-hidden rounded-xl border border-gray-100 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 duration-200"
                  >
                    <div className="relative h-32 w-full overflow-hidden bg-gray-50">
                      <CardImage
                        src={ps.image}
                        alt={ps.title}
                        icon={ps.icon}
                        fallbackBg={ps.iconBg}
                      />
                      <button className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 shadow-sm hover:bg-white transition-colors">
                        <Bookmark className="h-4 w-4 text-gray-600" />
                      </button>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium ${
                            categoryStyles[ps.category] ??
                            "bg-gray-50 text-gray-600"
                          }`}
                        >
                          {ps.category}
                        </span>
                        <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${ps.statusColor}`}>
                          {ps.status}
                        </span>
                      </div>
                      <h3 className="mt-2 text-[15px] font-semibold leading-snug text-gray-900 min-h-[44px]">
                        {ps.title}
                      </h3>
                      <div className="mt-2 flex items-center gap-1 text-sm text-gray-500">
                        <CheckCircle2 className="h-3.5 w-3.5 text-green-600 shrink-0" />
                        <span className="truncate">{ps.ngo}</span>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          {ps.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 shrink-0" />
                          {ps.duration}
                        </span>
                      </div>
                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                          <Users className="h-4 w-4 text-gray-400" />
                          {ps.studentsRequired} Students Required
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
              No problem statements found matching the selected filters.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}