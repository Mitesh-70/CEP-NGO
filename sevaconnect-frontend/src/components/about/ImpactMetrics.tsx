"use client";

import { Users, GraduationCap, FileText, Handshake } from "lucide-react";

const stats = [
  {
    icon: <Users className="w-5 h-5 text-[#2E7D32]" />,
    bg: "bg-[#E8F5E9]",
    stat: "250+",
    label: "NGOs Onboarded",
  },
  {
    icon: <GraduationCap className="w-5 h-5 text-[#2E7D32]" />,
    bg: "bg-[#E8F5E9]",
    stat: "180+",
    label: "Colleges Registered",
  },
  {
    icon: <FileText className="w-5 h-5 text-orange-600" />,
    bg: "bg-orange-50",
    stat: "420+",
    label: "Problem Statements",
  },
  {
    icon: <Handshake className="w-5 h-5 text-[#1565C0]" />,
    bg: "bg-[#E3F2FD]",
    stat: "2.5K+",
    label: "Successful Collaborations",
  },
];

export default function ImpactMetrics() {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl md:text-3xl font-bold text-center text-slate-900 mb-12">
          Our Impact So Far
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center gap-5 p-6 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300"
            >
              {/* Icon */}
              <div className={`w-12 h-12 rounded-xl ${item.bg} flex items-center justify-center flex-shrink-0`}>
                {item.icon}
              </div>
              {/* Stat & Label */}
              <div>
                <h3 className="text-2xl font-extrabold text-slate-900 leading-none mb-1.5">{item.stat}</h3>
                <p className="text-slate-500 text-sm font-medium">{item.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}