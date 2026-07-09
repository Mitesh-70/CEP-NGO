"use client";

import Link from "next/link";
import { Search } from "lucide-react";

export default function Navbar() {
  return (
    <header className="w-full bg-white border-b border-slate-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Logo Section */}
        <div className="flex items-center gap-3">
          {/* Logo Icon */}
          <div className="text-[#2E7D32] flex-shrink-0">
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12 2C11.5 4 9.5 6 7 6.5C4.5 7 3.5 9 3.5 11.5C3.5 14 5.5 16 8 16.5C10.5 17 12 19 12 22C12 19 13.5 17 16 16.5C18.5 16 20.5 14 20.5 11.5C20.5 9 19.5 7 17 6.5C14.5 6 12.5 4 12 2Z"
                fill="currentColor"
              />
              <path
                d="M12 8C13 10 15 11 16.5 11C15 12 13 13 12 15C11 13 9 12 7.5 11C9 11 11 10 12 8Z"
                fill="white"
              />
            </svg>
          </div>
          {/* Logo Text */}
          <div className="flex flex-col">
            <span className="text-xl font-bold text-slate-900 leading-tight">SevaSaarthi</span>
            <span className="text-[10px] text-slate-500 font-medium tracking-tight">
              Collaborate. Contribute. Create Impact.
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="hidden lg:flex items-center gap-8">
          <Link href="/" className="text-sm font-semibold text-slate-700 hover:text-slate-900 transition-colors">
            Home
          </Link>
          <Link href="/problem-statements" className="text-sm font-semibold text-slate-700 hover:text-slate-900 transition-colors">
            Problem Statement
          </Link>
          <Link href="/ngos" className="text-sm font-semibold text-slate-700 hover:text-slate-900 transition-colors">
            NGO
          </Link>
          <Link href="/colleges" className="text-sm font-semibold text-slate-700 hover:text-slate-900 transition-colors">
            College
          </Link>
          <Link href="/about" className="text-sm font-semibold text-[#2E7D32] relative py-1">
            About Us
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#2E7D32] rounded-full" />
          </Link>
        </nav>

        {/* Right Section: Search & Auth */}
        <div className="flex items-center gap-4">
          {/* Search Bar */}
          <div className="relative hidden md:block w-64">
            <input
              type="text"
              placeholder="Search NGOs, Colleges, Projects..."
              className="w-full text-xs py-2.5 pl-4 pr-10 rounded-lg border border-slate-200 bg-slate-50/50 placeholder-slate-400 focus:outline-none focus:border-[#2E7D32] focus:bg-white transition-all"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          </div>

          {/* Auth Buttons */}
          <Link href="/login">
            <button className="px-5 py-2.5 text-sm font-semibold border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
              Login
            </button>
          </Link>
          <Link href="/register">
            <button className="px-5 py-2.5 text-sm font-semibold bg-[#2E7D32] hover:bg-[#256428] text-white rounded-lg transition-colors shadow-sm shadow-[#2E7D32]/10">
              Register
            </button>
          </Link>
        </div>
      </div>
    </header>
  );
}