"use client";

import Link from "next/link";
import Header from "@/components/Header";
import { GraduationCap, CheckCircle2, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center text-center px-6 py-20 bg-white border-b border-gray-100">
        <div className="max-w-3xl">
          <span className="inline-block px-3 py-1 rounded-full bg-green-50 text-green-700 text-xs font-semibold tracking-wide uppercase mb-4">
            Welcome to SevaConnect
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight leading-none mb-6">
            Collaborate. Contribute.<br className="md:hidden" /> <span className="text-green-700">Create Impact.</span>
          </h1>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
            Connecting verified colleges and non-governmental organizations (NGOs) to work together on solving real-world community challenges.
          </p>
        </div>
      </section>

      {/* Navigation Cards */}
      <main className="flex-grow max-w-5xl mx-auto px-6 py-12 w-full">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">
          Get Started by Exploring our Platform
        </h2>
        <div className="grid md:grid-cols-2 gap-8">
          {/* Colleges Portal Card */}
          <div className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-green-100 to-emerald-50 flex items-center justify-center mb-6">
                <GraduationCap className="h-6 w-6 text-green-700" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Colleges Portal</h3>
              <p className="text-gray-500 text-sm leading-relaxed mb-6">
                Explore and connect with verified colleges committed to social impact, community service, and academic collaboration.
              </p>
            </div>
            <Link
              href="/colleges"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 transition-colors w-full md:w-auto self-start"
            >
              View Colleges
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Problem Statements Portal Card */}
          <div className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-green-100 to-emerald-50 flex items-center justify-center mb-6">
                <CheckCircle2 className="h-6 w-6 text-green-700" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Problem Statements</h3>
              <p className="text-gray-500 text-sm leading-relaxed mb-6">
                Browse through real-world challenges posted by registered NGOs and discover ways to contribute skills and resources.
              </p>
            </div>
            <Link
              href="/problem-statements"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 transition-colors w-full md:w-auto self-start"
            >
              View Problem Statements
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

