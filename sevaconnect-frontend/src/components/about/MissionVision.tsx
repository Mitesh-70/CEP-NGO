"use client";

import { Target, Eye } from "lucide-react";

export default function MissionVision() {
  return (
    <section id="mission-vision" className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Mission Card */}
          <div className="flex flex-col md:flex-row gap-6 p-8 md:p-10 bg-[#E8F5E9]/30 rounded-3xl border border-emerald-50/50">
            <div className="flex-shrink-0">
              <div className="w-16 h-16 rounded-full bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
                <Target className="w-8 h-8" />
              </div>
            </div>
            <div className="flex flex-col justify-start">
              <h3 className="text-xl font-extrabold text-slate-900 mb-3">Our Mission</h3>
              <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                To empower NGOs and colleges to collaborate effectively, address pressing social issues, and build a stronger, more sustainable society through collective action.
              </p>
            </div>
          </div>

          {/* Vision Card */}
          <div className="flex flex-col md:flex-row gap-6 p-8 md:p-10 bg-[#E3F2FD]/30 rounded-3xl border border-blue-50/50">
            <div className="flex-shrink-0">
              <div className="w-16 h-16 rounded-full bg-[#E3F2FD] text-[#1565C0] flex items-center justify-center">
                <Eye className="w-8 h-8" />
              </div>
            </div>
            <div className="flex flex-col justify-start">
              <h3 className="text-xl font-extrabold text-slate-900 mb-3">Our Vision</h3>
              <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                To be the leading platform that inspires partnerships and drives meaningful change across communities and generations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}