"use client";

import { useState } from "react";
import { BookOpen, X } from "lucide-react";

interface SkillsListDisplayProps {
  skills: string | string[];
}

export default function SkillsListDisplay({ skills }: SkillsListDisplayProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Parse skills into an array
  let skillsList: string[] = [];
  if (Array.isArray(skills)) {
    skillsList = skills;
  } else if (typeof skills === "string") {
    skillsList = skills.split(",").map(s => s.trim()).filter(Boolean);
  }

  if (skillsList.length === 0) {
    return <span className="text-xs font-bold text-gray-800 leading-snug">None specified</span>;
  }

  const hasMore = skillsList.length > 1;

  return (
    <>
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-xs font-bold text-gray-800 leading-snug truncate max-w-[120px]" title={skillsList[0]}>
          {skillsList[0]}
        </span>
        {hasMore && (
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsOpen(true);
            }}
            className="text-[10px] font-extrabold text-green-700 bg-green-100 px-2 py-0.5 rounded-full hover:bg-green-200 transition cursor-pointer"
          >
            +{skillsList.length - 1} more
          </button>
        )}
      </div>

      {/* Pop-up for the list of skills */}
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200" onClick={(e) => e.stopPropagation()}>
          <div 
            className="bg-white rounded-2xl w-full max-w-sm shadow-xl overflow-hidden" 
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <h3 className="font-extrabold text-gray-900 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-green-700" />
                Skills Required
              </h3>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(false);
                }} 
                className="text-gray-400 hover:text-gray-600 bg-white hover:bg-gray-100 rounded-full p-1.5 transition cursor-pointer shadow-sm border border-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            
            <div className="p-5 max-h-[300px] overflow-y-auto">
              <ul className="space-y-3">
                {skillsList.map((skill, idx) => (
                  <li key={idx} className="flex items-start gap-3 bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                    <div className="h-6 w-6 rounded-full bg-green-50 text-green-700 flex items-center justify-center font-bold text-[10px] shrink-0 border border-green-100">
                      {idx + 1}
                    </div>
                    <span className="text-sm font-semibold text-gray-800 leading-snug pt-0.5">{skill}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
