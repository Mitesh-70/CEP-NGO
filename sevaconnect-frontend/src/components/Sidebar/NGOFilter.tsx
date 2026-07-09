// src/components/Sidebar/NGOFilter.tsx
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

const CATEGORIES = [
  "All Categories",
  "Education",
  "Health",
  "Environment",
  "Women Empowerment",
  "Rural Development",
  "Disability Support",
  "Animal Welfare",
  "Disaster Relief",
  "Others",
];

interface AccordionSectionProps {
  title: string;
  children?: React.ReactNode;
  defaultOpen?: boolean;
}

function AccordionSection({
  title,
  children,
  defaultOpen = false,
}: AccordionSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-t border-gray-100 py-6">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-lg font-medium text-gray-800">{title}</span>
        <ChevronDown
          className={`h-5 w-5 text-gray-400 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && children && <div className="mt-4 space-y-4">{children}</div>}
    </div>
  );
}

interface NGOFilterProps {
  selectedCategories: string[];
  onCategoryChange: (category: string) => void;
  onClearAll: () => void;
}

export default function NGOFilter({
  selectedCategories,
  onCategoryChange,
  onClearAll,
}: NGOFilterProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className=""
    >
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-bold text-gray-900">Filters</h2>
        <button
          type="button"
          onClick={onClearAll}
          className="text-base text-green-700 hover:underline font-medium"
        >
          Clear All
        </button>
      </div>

      <AccordionSection title="Categories" defaultOpen>
        <div className="space-y-4">
          {CATEGORIES.map((category) => (
            <label
              key={category}
              className="flex cursor-pointer items-center gap-3 text-[15px] text-gray-700"
            >
              <input
                type="checkbox"
                checked={selectedCategories.includes(category)}
                onChange={() => onCategoryChange(category)}
                className="h-5 w-5 rounded border-gray-300 accent-green-700 cursor-pointer"
              />
              <span>{category}</span>
            </label>
          ))}
        </div>
      </AccordionSection>

      <AccordionSection title="Location">
        <p className="text-sm text-gray-500">
          Filter by city or district coming soon.
        </p>
      </AccordionSection>

      <AccordionSection title="Areas of Focus">
        <p className="text-sm text-gray-500">
          Additional focus tags coming soon.
        </p>
      </AccordionSection>

      <AccordionSection title="Verified Status">
        <label className="flex items-center gap-3 text-[15px] text-gray-700">
          <input
            type="checkbox"
            className="h-5 w-5 rounded border-gray-300 accent-green-700 cursor-pointer"
          />
          <span>Verified Only</span>
        </label>
      </AccordionSection>

      <motion.button
        whileTap={{ scale: 0.96 }}
        whileHover={{ scale: 1.02 }}
        className="mt-8 w-full rounded-lg bg-green-700 py-3 text-[15px] font-semibold text-white shadow-sm transition-colors duration-300 hover:bg-green-800"
      >
        Apply Filters
      </motion.button>
    </motion.div>
  );
}