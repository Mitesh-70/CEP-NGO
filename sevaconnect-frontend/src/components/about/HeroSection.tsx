"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";

export default function HeroSection() {
  const scrollToMission = () => {
    const missionSection = document.getElementById("mission-vision");
    if (missionSection) {
      missionSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="py-16 md:py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Text Column */}
          <div className="flex flex-col items-start text-left max-w-xl">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 mb-8">
              About <span className="text-[#2E7D32]">SevaSaarthi</span>
            </h1>
            <p className="text-base md:text-lg text-slate-600 mb-6 leading-relaxed">
              SevaSaarthi is a unified platform that bridges NGOs and colleges to collaborate on real-world problems and create meaningful social impact together.
            </p>
            <p className="text-base md:text-lg text-slate-600 mb-10 leading-relaxed">
              We believe that when ideas meet purpose, and people work together, communities thrive and a better future becomes possible for all.
            </p>
            <button
              onClick={scrollToMission}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#2E7D32] hover:bg-[#256428] text-white font-semibold rounded-lg transition-all shadow-sm hover:shadow-md"
            >
              Our Mission
              <ArrowRight size={18} />
            </button>
          </div>

          {/* Right Image/Illustration Column */}
          <div className="relative w-full h-[320px] md:h-[450px] flex items-center justify-center">
            <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-sm border border-slate-100/50">
              <Image
                src="/puzzle_illustration.jpg"
                alt="Collaboration Illustration"
                fill
                className="object-cover object-center"
                priority
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}