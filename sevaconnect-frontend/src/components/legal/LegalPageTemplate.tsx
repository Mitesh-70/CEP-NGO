"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight, Mail, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface LegalSection {
  id: string;
  title: string;
  content: React.ReactNode;
}

interface LegalPageTemplateProps {
  title: string;
  subtitle: string;
  lastUpdated: string;
  sections: LegalSection[];
  currentPage: "privacy-policy" | "terms-of-use" | "cookies-policy";
}

export default function LegalPageTemplate({
  title,
  subtitle,
  lastUpdated,
  sections,
  currentPage,
}: LegalPageTemplateProps) {
  const [activeSection, setActiveSection] = useState<string>(sections[0]?.id || "");
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  // Scroll Spy logic
  useEffect(() => {
    const handleScroll = () => {
      const sectionElements = sections.map((s) => document.getElementById(s.id));
      const scrollPosition = window.scrollY + window.innerHeight / 3;

      for (let i = sectionElements.length - 1; i >= 0; i--) {
        const el = sectionElements[i];
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(sections[i].id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [sections]);

  const scrollToSection = (id: string) => {
    setMobileTocOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const y = element.getBoundingClientRect().top + window.scrollY - 100; // Offset for sticky header
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  const getOtherPolicies = () => {
    const all = [
      { id: "privacy-policy", label: "Privacy Policy", path: "/privacy-policy" },
      { id: "terms-of-use", label: "Terms of Use", path: "/terms-of-use" },
      { id: "cookies-policy", label: "Cookies Policy", path: "/cookies-policy" },
    ];
    return all.filter((p) => p.id !== currentPage);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-20">
      {/* Hero Section */}
      <div className="relative bg-[#f4faf4] pt-24 pb-20 border-b border-green-100/50 overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-0 right-0 w-96 h-96 opacity-10 pointer-events-none select-none">
          <svg viewBox="0 0 100 100" fill="currentColor" className="text-green-800 w-full h-full transform translate-x-12 -translate-y-12">
            <path d="M10,90 Q40,60 80,10 Q50,45 10,90 Z" />
            <path d="M25,75 Q55,50 85,25 Q55,40 25,75 Z" />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          <Link
            href="/"
            className="inline-flex items-center text-sm font-semibold text-green-700 hover:text-green-800 transition-colors mb-8 bg-green-50 px-4 py-1.5 rounded-full"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-4">
            {title}
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-6">
            {subtitle}
          </p>
          <div className="inline-block bg-white px-5 py-2 rounded-xl shadow-sm border border-slate-100 text-sm font-bold text-slate-500 uppercase tracking-wide">
            Last Updated: <span className="text-green-700">{lastUpdated}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-12 flex flex-col lg:flex-row gap-12 items-start relative">
        
        {/* Desktop Sticky Table of Contents */}
        <div className="hidden lg:block w-72 shrink-0 sticky top-24">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-5 px-2">
              Table of Contents
            </h3>
            <ul className="space-y-1 relative">
              <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-slate-100 rounded-full" />
              {sections.map((section, idx) => {
                const isActive = activeSection === section.id;
                return (
                  <li key={section.id} className="relative z-10">
                    <button
                      onClick={() => scrollToSection(section.id)}
                      className={`w-full text-left flex items-center px-3 py-2.5 rounded-xl transition-all text-sm font-medium ${
                        isActive
                          ? "text-green-700 bg-green-50/80 font-bold"
                          : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[11px] mr-3 border ${
                          isActive
                            ? "bg-green-600 border-green-600 text-white"
                            : "bg-white border-slate-200 text-slate-400"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="truncate pr-2">{section.title}</span>
                      {isActive && <ChevronRight className="w-4 h-4 ml-auto opacity-70" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Mobile Accordion Table of Contents */}
        <div className="lg:hidden w-full">
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
            <button
              onClick={() => setMobileTocOpen(!mobileTocOpen)}
              className="w-full flex items-center justify-between p-5 bg-slate-50/50"
            >
              <span className="font-bold text-gray-900 flex items-center gap-2">
                Table of Contents
                <span className="bg-green-100 text-green-800 text-[10px] px-2 py-0.5 rounded-full ml-2">
                  {sections.length} Sections
                </span>
              </span>
              {mobileTocOpen ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
            </button>
            <AnimatePresence>
              {mobileTocOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-slate-100"
                >
                  <ul className="p-3 space-y-1 max-h-[300px] overflow-y-auto">
                    {sections.map((section, idx) => {
                      const isActive = activeSection === section.id;
                      return (
                        <li key={section.id}>
                          <button
                            onClick={() => scrollToSection(section.id)}
                            className={`w-full text-left flex items-center px-3 py-3 rounded-lg transition-all text-sm font-medium ${
                              isActive ? "text-green-700 bg-green-50" : "text-slate-600"
                            }`}
                          >
                            <span className="mr-3 text-slate-400 text-xs w-4">{idx + 1}.</span>
                            {section.title}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 max-w-4xl min-w-0">
          <div className="space-y-8 lg:space-y-12">
            {sections.map((section, idx) => (
              <motion.section
                key={section.id}
                id={section.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5 }}
                className="bg-white rounded-3xl p-8 md:p-10 border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.02)] scroll-mt-28"
              >
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
                  <span className="shrink-0 w-10 h-10 rounded-2xl bg-green-50 text-green-700 font-black text-lg flex items-center justify-center border border-green-100/50">
                    {idx + 1}
                  </span>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
                    {section.title}
                  </h2>
                </div>
                <div className="prose prose-slate prose-lg max-w-none prose-headings:text-gray-900 prose-headings:font-bold prose-p:leading-relaxed prose-a:text-green-700 prose-a:no-underline hover:prose-a:underline prose-li:marker:text-green-600">
                  {section.content}
                </div>
              </motion.section>
            ))}
          </div>

          {/* Need Help / Footer Links */}
          <div className="mt-16 bg-green-50/50 rounded-3xl p-8 md:p-10 border border-green-100/50 text-center">
            <div className="w-16 h-16 bg-green-100 text-green-700 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm">
              <Mail className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-extrabold text-gray-900 mb-2">Need Help?</h3>
            <p className="text-slate-600 mb-6 max-w-md mx-auto">
              If you have any questions or concerns regarding our policies, please don't hesitate to reach out to our support team.
            </p>
            <a
              href="mailto:info@sevasaarthi.in"
              className="inline-flex items-center justify-center px-6 py-3 bg-[#15803D] hover:bg-[#116932] text-white font-semibold rounded-xl transition-all shadow-md hover:scale-[1.02]"
            >
              info@sevasaarthi.in
            </a>

            <div className="mt-10 pt-8 border-t border-green-200/50 flex flex-wrap justify-center gap-4">
              {getOtherPolicies().map((policy) => (
                <Link
                  key={policy.id}
                  href={policy.path}
                  className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 font-semibold rounded-xl hover:border-green-300 hover:bg-green-50 transition-colors text-sm"
                >
                  View {policy.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
