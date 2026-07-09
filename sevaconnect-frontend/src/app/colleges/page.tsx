"use client";

import { useState } from "react";
import { Search, MapPin, ArrowRight, ChevronDown } from "lucide-react";
import Header from "@/components/Header";

function CollegeLogo({ src, alt, fallbackText }: { src: string; alt: string; fallbackText: string }) {
  const [error, setError] = useState(false);
  return error || !src ? (
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700 font-bold text-sm">
      {fallbackText}
    </div>
  ) : (
    <img
      src={src}
      alt={alt}
      onError={() => setError(true)}
      className="h-12 w-12 rounded-full object-contain bg-white border border-gray-100 p-1"
    />
  );
}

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

const filterOptions = {
  locations: [
    "Pune, Maharashtra",
    "Mumbai, Maharashtra",
    "Bengaluru, Karnataka",
    "New Delhi, Delhi",
    "Noida, Uttar Pradesh",
    "Chennai, Tamil Nadu",
    "Vellore, Tamil Nadu",
  ],
  affiliationTypes: ["Private", "Public", "Deemed University", "Autonomous"],
  accreditations: ["NAAC A++", "NAAC A+", "NAAC A"],
  studentStrengths: ["< 5,000", "5,000 - 10,000", "10,000+"],
};

const colleges = [
  {
    name: "Symbiosis International University",
    location: "Pune, Maharashtra",
    category: "Management",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/8/87/Symbiosis_International_University_logo.png/220px-Symbiosis_International_University_logo.png",
    affiliationType: "Private",
    accreditation: "NAAC A++",
    studentStrength: "10,000+",
  },
  {
    name: "Indian Institute of Technology Bombay",
    location: "Mumbai, Maharashtra",
    category: "Engineering",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/1/1d/Indian_Institute_of_Technology_Bombay_Logo.svg/225px-Indian_Institute_of_Technology_Bombay_Logo.svg.png",
    affiliationType: "Public",
    accreditation: "NAAC A++",
    studentStrength: "10,000+",
  },
  {
    name: "Christ University",
    location: "Bengaluru, Karnataka",
    category: "Arts & Humanities",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/3/36/Christ_University_crest.png/220px-Christ_University_crest.png",
    affiliationType: "Deemed University",
    accreditation: "NAAC A+",
    studentStrength: "10,000+",
  },
  {
    name: "St. Xavier's College",
    location: "Mumbai, Maharashtra",
    category: "Arts & Humanities",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/4/41/St._Xavier%27s_College%2C_Mumbai_logo.png/220px-St._Xavier%27s_College%2C_Mumbai_logo.png",
    affiliationType: "Autonomous",
    accreditation: "NAAC A+",
    studentStrength: "< 5,000",
  },
  {
    name: "Lady Shri Ram College for Women",
    location: "New Delhi, Delhi",
    category: "Arts & Humanities",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/1/14/Lady_Shri_Ram_College_for_Women_Logo.png/220px-Lady_Shri_Ram_College_for_Women_Logo.png",
    affiliationType: "Public",
    accreditation: "NAAC A++",
    studentStrength: "< 5,000",
  },
  {
    name: "Amity University",
    location: "Noida, Uttar Pradesh",
    category: "Management",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/1/18/Amity_University_logo.svg/220px-Amity_University_logo.svg.png",
    affiliationType: "Private",
    accreditation: "NAAC A+",
    studentStrength: "10,000+",
  },
  {
    name: "Loyola College",
    location: "Chennai, Tamil Nadu",
    category: "Arts & Humanities",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/7/7b/Loyola_College_Chennai_Logo.png/220px-Loyola_College_Chennai_Logo.png",
    affiliationType: "Autonomous",
    accreditation: "NAAC A++",
    studentStrength: "5,000 - 10,000",
  },
  {
    name: "Vellore Institute of Technology",
    location: "Vellore, Tamil Nadu",
    category: "Engineering",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/c/c5/Vellore_Institute_of_Technology_seal_2017.svg/220px-Vellore_Institute_of_Technology_seal_2017.svg.png",
    affiliationType: "Private",
    accreditation: "NAAC A++",
    studentStrength: "10,000+",
  },
];

export default function CollegesPage() {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [appliedCategories, setAppliedCategories] = useState<string[]>([]);
  const [locationOpen, setLocationOpen] = useState(true);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [appliedLocations, setAppliedLocations] = useState<string[]>([]);

  const [affiliationOpen, setAffiliationOpen] = useState(true);
  const [selectedAffiliations, setSelectedAffiliations] = useState<string[]>([]);
  const [appliedAffiliations, setAppliedAffiliations] = useState<string[]>([]);

  const [accreditationOpen, setAccreditationOpen] = useState(true);
  const [selectedAccreditations, setSelectedAccreditations] = useState<string[]>([]);
  const [appliedAccreditations, setAppliedAccreditations] = useState<string[]>([]);

  const [studentStrengthOpen, setStudentStrengthOpen] = useState(true);
  const [selectedStudentStrengths, setSelectedStudentStrengths] = useState<string[]>([]);
  const [appliedStudentStrengths, setAppliedStudentStrengths] = useState<string[]>([]);

  const [searchQuery, setSearchQuery] = useState("");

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
    setAppliedAffiliations(selectedAffiliations);
    setAppliedAccreditations(selectedAccreditations);
    setAppliedStudentStrengths(selectedStudentStrengths);
  };

  const handleClearAll = () => {
    setSelectedCategories([]);
    setAppliedCategories([]);
    setSelectedLocations([]);
    setAppliedLocations([]);
    setSelectedAffiliations([]);
    setAppliedAffiliations([]);
    setSelectedAccreditations([]);
    setAppliedAccreditations([]);
    setSelectedStudentStrengths([]);
    setAppliedStudentStrengths([]);
    setSearchQuery("");
  };

  const filteredColleges = colleges.filter((college) => {
    const matchesCategory =
      appliedCategories.length === 0 || appliedCategories.includes(college.category);
    
    const matchesLocation =
      appliedLocations.length === 0 || appliedLocations.includes(college.location);

    const matchesAffiliation =
      appliedAffiliations.length === 0 || appliedAffiliations.includes(college.affiliationType);

    const matchesAccreditation =
      appliedAccreditations.length === 0 || appliedAccreditations.includes(college.accreditation);

    const matchesStudentStrength =
      appliedStudentStrengths.length === 0 || appliedStudentStrengths.includes(college.studentStrength);

    const matchesSearch =
      searchQuery.trim() === "" ||
      college.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      college.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      college.category.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesLocation && matchesAffiliation && matchesAccreditation && matchesStudentStrength && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Page header */}
      <section className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-10 px-8 py-10">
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
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Colleges by name, city, or keyword..."
              className="w-full rounded-full border border-gray-200 py-2.5 pl-9 pr-4 text-sm text-gray-700 placeholder:text-gray-400 focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto flex max-w-7xl gap-8 px-8 pb-14">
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
                {filterOptions.locations.map((loc) => (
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

          {/* Affiliation Type Filter */}
          <div className="mt-8 border-t border-gray-100 pt-6">
            <button
              onClick={() => setAffiliationOpen((o) => !o)}
              className="flex w-full items-center justify-between"
            >
              <p className="text-lg font-medium text-gray-800">Affiliation Type</p>
              <ChevronDown
                className={`h-5 w-5 text-gray-400 transition-transform ${affiliationOpen ? "rotate-180" : ""}`}
              />
            </button>
            {affiliationOpen && (
              <div className="mt-4 space-y-4">
                {filterOptions.affiliationTypes.map((aff) => (
                  <label
                    key={aff}
                    className="flex items-center gap-3 text-[15px] text-gray-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedAffiliations.includes(aff)}
                      onChange={() => toggleItem(aff, setSelectedAffiliations)}
                      className="h-5 w-5 rounded border-gray-300 accent-green-700 cursor-pointer"
                    />
                    {aff}
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Accreditation Filter */}
          <div className="mt-8 border-t border-gray-100 pt-6">
            <button
              onClick={() => setAccreditationOpen((o) => !o)}
              className="flex w-full items-center justify-between"
            >
              <p className="text-lg font-medium text-gray-800">Accreditation</p>
              <ChevronDown
                className={`h-5 w-5 text-gray-400 transition-transform ${accreditationOpen ? "rotate-180" : ""}`}
              />
            </button>
            {accreditationOpen && (
              <div className="mt-4 space-y-4">
                {filterOptions.accreditations.map((acc) => (
                  <label
                    key={acc}
                    className="flex items-center gap-3 text-[15px] text-gray-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedAccreditations.includes(acc)}
                      onChange={() => toggleItem(acc, setSelectedAccreditations)}
                      className="h-5 w-5 rounded border-gray-300 accent-green-700 cursor-pointer"
                    />
                    {acc}
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Student Strength Filter */}
          <div className="mt-8 border-t border-gray-100 pt-6">
            <button
              onClick={() => setStudentStrengthOpen((o) => !o)}
              className="flex w-full items-center justify-between"
            >
              <p className="text-lg font-medium text-gray-800">Student Strength</p>
              <ChevronDown
                className={`h-5 w-5 text-gray-400 transition-transform ${studentStrengthOpen ? "rotate-180" : ""}`}
              />
            </button>
            {studentStrengthOpen && (
              <div className="mt-4 space-y-4">
                {filterOptions.studentStrengths.map((str) => (
                  <label
                    key={str}
                    className="flex items-center gap-3 text-[15px] text-gray-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedStudentStrengths.includes(str)}
                      onChange={() => toggleItem(str, setSelectedStudentStrengths)}
                      className="h-5 w-5 rounded border-gray-300 accent-green-700 cursor-pointer"
                    />
                    {str}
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

        {/* College list */}
        <div className="flex-1 divide-y divide-gray-100 rounded-xl border border-gray-100 self-start">
          {filteredColleges.length > 0 ? (
            filteredColleges.map((college) => (
              <div
                key={college.name}
                className="flex items-center gap-5 px-5 py-4 transition-colors hover:bg-gray-50/50"
              >
                <CollegeLogo
                  src={college.logo}
                  alt={college.name}
                  fallbackText={college.name.substring(0, 2).toUpperCase()}
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{college.name}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      {college.location}
                    </span>
                    <span className="text-gray-300">•</span>
                    <span>{college.affiliationType}</span>
                    <span className="text-gray-300">•</span>
                    <span>{college.accreditation}</span>
                    <span className="text-gray-300">•</span>
                    <span>{college.studentStrength} students</span>
                  </div>
                </div>
                <span
                  className={`rounded-md px-3 py-1 text-xs font-medium ${
                    categoryStyles[college.category] ??
                    "bg-gray-50 text-gray-600"
                  }`}
                >
                  {college.category}
                </span>
                <button className="flex items-center gap-1 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-50 transition-colors">
                  View Profile
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-gray-500">
              No colleges found matching the selected filters.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}