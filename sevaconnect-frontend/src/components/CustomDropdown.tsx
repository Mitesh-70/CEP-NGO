"use client";

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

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
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside, true);
    document.addEventListener('touchstart', handleClickOutside, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true);
      document.removeEventListener('touchstart', handleClickOutside, true);
    };
  }, []);

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-3 px-4 py-2 border-2 border-[#5e58e6] rounded-full text-sm font-semibold text-gray-700 bg-white shadow-xs focus:outline-none focus:ring-2 focus:ring-[#5e58e6]/20 transition-colors hover:bg-slate-50 cursor-pointer"
      >
        <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        {isOpen ? <ChevronUp className="h-4 w-4 shrink-0 text-gray-600" /> : <ChevronDown className="h-4 w-4 shrink-0 text-gray-600" />}
      </button>

      {isOpen && (
        <div className="absolute z-50 min-w-full w-auto mt-2 left-0 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 max-h-60 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-150">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              className={`w-full whitespace-nowrap text-left px-4 py-2 text-sm transition-colors cursor-pointer ${
                value === opt.value
                  ? "bg-[#5e58e6]/10 text-[#5e58e6] font-bold"
                  : "text-gray-700 hover:bg-slate-50 font-medium"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
