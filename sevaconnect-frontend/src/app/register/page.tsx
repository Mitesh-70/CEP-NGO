"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function RegisterSelectionPage() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-[#f4faf4] font-sans relative overflow-hidden">
      {/* Decorative leaf SVGs in corners */}
      <div className="absolute top-0 right-0 w-80 h-80 opacity-25 pointer-events-none select-none z-0">
        <svg viewBox="0 0 100 100" fill="currentColor" className="text-green-800 w-full h-full transform translate-x-12 -translate-y-12">
          {/* Leaf 1 */}
          <path d="M10,90 Q40,60 80,10 Q50,45 10,90 Z" />
          {/* Leaf 2 */}
          <path d="M25,75 Q55,50 85,25 Q55,40 25,75 Z" />
          {/* Leaf 3 */}
          <path d="M40,60 Q70,40 90,35 Q65,45 40,60 Z" />
        </svg>
      </div>
      <div className="absolute bottom-0 left-0 w-80 h-80 opacity-25 pointer-events-none select-none z-0">
        <svg viewBox="0 0 100 100" fill="currentColor" className="text-green-800 w-full h-full transform -translate-x-12 translate-y-12 rotate-180">
          {/* Leaf 1 */}
          <path d="M10,90 Q40,60 80,10 Q50,45 10,90 Z" />
          {/* Leaf 2 */}
          <path d="M25,75 Q55,50 85,25 Q55,40 25,75 Z" />
          {/* Leaf 3 */}
          <path d="M40,60 Q70,40 90,35 Q65,45 40,60 Z" />
        </svg>
      </div>

      {/* Header with Logo */}
      <header className="p-6 md:p-8 z-10 w-full max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 hover:opacity-90 transition-opacity">
          <div className="h-10 w-10 overflow-hidden shrink-0">
            <img
              src="/images-website/logo.png"
              alt="SevaSaarthi"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="text-xl font-bold text-gray-900 tracking-tight">
            Seva<span className="text-green-700">Saarthi</span>
          </span>
        </Link>
      </header>

      {/* Main Selection Area */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 md:px-8 py-10 z-10 max-w-5xl mx-auto w-full">
        {/* Main Headings */}
        <div className="text-center mb-10 max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight leading-tight">
            Join <span className="text-green-700">SevaSaarthi</span>
          </h1>
          <p className="text-sm md:text-base text-gray-500 font-medium mt-4 leading-relaxed">
            Register as an NGO or College/Institute to connect, collaborate and create meaningful impact together.
          </p>
          
          <div className="mt-8 flex flex-col items-center">
            <span className="text-sm md:text-base font-bold text-gray-800 tracking-wide">
              Who would you like to register as?
            </span>
            <div className="w-12 h-1 bg-green-600 rounded-full mt-2.5" />
          </div>
        </div>

        {/* Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl mb-10">
          {/* NGO Representative Card */}
          <Link
            href="/register/ngo"
            className="bg-white rounded-[32px] border border-slate-100 p-8 md:p-10 flex flex-col items-center text-center shadow-[0_15px_45px_-10px_rgba(0,0,0,0.03)] hover:shadow-[0_25px_55px_-10px_rgba(0,0,0,0.07)] hover:border-green-600/30 transition-all duration-300 hover:scale-[1.02] active:scale-[0.99] focus:outline-none focus:ring-4 focus:ring-green-700/10 group cursor-pointer"
          >
            {/* Custom NGO SVG (house + flag + leaf) */}
            <div className="h-24 w-24 rounded-full bg-[#EAF7EC] flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-300">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* House body */}
                <path d="M12 22V38C12 39.1046 12.8954 40 14 40H30C30.6 40 31.5 39.5 31.8 39L33.5 36.5C34.2 35.5 35.5 35 36.8 35H38C39.1046 35 40 34.1046 40 33V22L26 12L12 22Z" fill="#15803D" />
                {/* Windows */}
                <rect x="16" y="24" width="4" height="4" rx="1" fill="#EAF7EC" />
                <rect x="24" y="24" width="4" height="4" rx="1" fill="#EAF7EC" />
                <rect x="16" y="32" width="4" height="4" rx="1" fill="#EAF7EC" />
                {/* Flag */}
                <path d="M25.5 12V4H34L31 8L34 12H25.5Z" fill="#15803D" />
                <path d="M25.5 12V4" stroke="#15803D" strokeWidth="2" strokeLinecap="round" />
                {/* Leaf (drawn over bottom right) */}
                <path d="M30 40C30 31 38 27 41 27C41 27 42 35 34 40C32.5 40.9 31.2 40.5 30 40Z" fill="#22C55E" stroke="#EAF7EC" strokeWidth="2" />
                <path d="M32 38C35 35 37 32 39.5 29" stroke="#EAF7EC" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>

            <h2 className="text-xl md:text-2xl font-black text-gray-900 mb-3 group-hover:text-green-800 transition-colors">
              NGO Representative
            </h2>
            
            <p className="text-[13px] md:text-sm text-gray-400 font-medium leading-relaxed max-w-[280px] mb-8 flex-grow">
              Register your organization, share problem statements and collaborate with academia.
            </p>

            <div className="w-full py-3.5 bg-[#15803D] group-hover:bg-[#116932] text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm">
              Register as NGO <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          {/* College / Institute Representative Card */}
          <Link
            href="/register/college"
            className="bg-white rounded-[32px] border border-slate-100 p-8 md:p-10 flex flex-col items-center text-center shadow-[0_15px_45px_-10px_rgba(0,0,0,0.03)] hover:shadow-[0_25px_55px_-10px_rgba(0,0,0,0.07)] hover:border-green-600/30 transition-all duration-300 hover:scale-[1.02] active:scale-[0.99] focus:outline-none focus:ring-4 focus:ring-green-700/10 group cursor-pointer"
          >
            {/* Custom College SVG (temple/building + graduation cap) */}
            <div className="h-24 w-24 rounded-full bg-[#EAF7EC] flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-300">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Temple roof */}
                <path d="M8 18L24 10L40 18H8Z" fill="#15803D" />
                {/* Columns */}
                <rect x="12" y="22" width="4" height="12" rx="1" fill="#15803D" />
                <rect x="22" y="22" width="4" height="12" rx="1" fill="#15803D" />
                <rect x="32" y="22" width="4" height="12" rx="1" fill="#15803D" />
                {/* Base */}
                <path d="M6 34H42C43.1046 34 44 34.8954 44 36V37C44 37.5523 43.5523 38 43 38H5C4.44772 38 4 37.5523 4 37V36C4 34.8954 4.89543 34 6 34Z" fill="#15803D" />
                {/* Graduation cap */}
                <path d="M32 23L40 19L48 23L40 27L32 23Z" fill="#22C55E" stroke="#EAF7EC" strokeWidth="1.5" />
                <path d="M35 24.5V28C35 30 38 31 40 31C42 31 45 30 45 28V24.5" fill="#22C55E" stroke="#EAF7EC" strokeWidth="1.5" />
                <path d="M44 21V26" stroke="#22C55E" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>

            <h2 className="text-xl md:text-2xl font-black text-gray-900 mb-3 group-hover:text-green-800 transition-colors">
              College / Institute Representative
            </h2>
            
            <p className="text-[13px] md:text-sm text-gray-400 font-medium leading-relaxed max-w-[280px] mb-8 flex-grow">
              Register your college or institute, explore opportunities and work with NGOs.
            </p>

            <div className="w-full py-3.5 bg-[#15803D] group-hover:bg-[#116932] text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm">
              Register as College / Institute <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        </div>

        {/* Bottom Illustration */}
        <div className="w-full max-w-[500px] mb-8 select-none pointer-events-none">
          <img
            src="/images-website/home.png"
            alt="Illustration of community team work"
            className="w-full h-auto object-contain"
          />
        </div>

        {/* Already have an account */}
        <p className="text-[14px] text-gray-500 text-center font-bold tracking-wide">
          Already have an account?{" "}
          <Link href="/login" className="text-green-700 hover:text-green-800 hover:underline transition-colors ml-1">
            Login here
          </Link>
        </p>
      </main>
    </div>
  );
}
