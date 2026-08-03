"use client";

import React from 'react';
import { ChevronDown } from 'lucide-react';

interface CustomDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: { label: string; value: string }[];
  placeholder?: string;
  className?: string;
}

export default function CustomDropdown({ 
  value, 
  onChange, 
  options, 
  placeholder = "Select...", 
  className = "" 
}: CustomDropdownProps) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none w-full px-4 py-2 pr-10 border-2 border-[#15803D] rounded-full text-sm font-semibold text-gray-700 bg-white shadow-xs focus:outline-none focus:ring-2 focus:ring-[#15803D]/20 transition-colors hover:bg-slate-50 cursor-pointer"
      >
        {!value && <option value="" disabled hidden>{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-gray-600">
        <ChevronDown className="h-4 w-4 shrink-0" />
      </div>
    </div>
  );
}
