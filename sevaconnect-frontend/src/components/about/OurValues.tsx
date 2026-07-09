"use client";

import { Users, Target, ShieldCheck, Lightbulb } from "lucide-react";

const values = [
  {
    icon: <Users className="w-6 h-6 text-[#2E7D32]" />,
    title: "Collaboration",
    description: "We bring together NGOs, colleges and individuals to work towards common goals.",
  },
  {
    icon: <Target className="w-6 h-6 text-[#2E7D32]" />,
    title: "Impact",
    description: "Every connection and collaboration is designed to create measurable and lasting impact.",
  },
  {
    icon: <ShieldCheck className="w-6 h-6 text-[#2E7D32]" />,
    title: "Trust",
    description: "We ensure transparency, authenticity and accountability in every partnership.",
  },
  {
    icon: <Lightbulb className="w-6 h-6 text-[#2E7D32]" />,
    title: "Innovation",
    description: "We encourage new ideas and solutions to solve real-world challenges.",
  },
];

export default function OurValues() {
  return (
    <section className="py-16 bg-white border-t border-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl md:text-3xl font-bold text-center text-slate-900 mb-12">
          Our Values
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {values.map((val, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center text-center p-8 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md hover:border-slate-200/60 transition-all duration-300 group"
            >
              {/* Icon Container */}
              <div className="w-14 h-14 rounded-full bg-[#E8F5E9] flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-300">
                {val.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">{val.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed max-w-xs">{val.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}