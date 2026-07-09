"use client";

import Link from "next/link";
import Header from "@/components/Header";
import {
  FileText,
  Users,
  Building,
  GraduationCap,
  ArrowRight,
  Bookmark,
  MapPin,
  Clock,
  BadgeCheck,
  ChevronRight
} from "lucide-react";
import { useState } from "react";

const stats = [
  {
    icon: FileText,
    iconBg: "bg-green-50",
    iconColor: "text-green-600",
    value: "250+",
    label: "Problem Statements",
  },
  {
    icon: Users,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    value: "120+",
    label: "NGOs Involved",
  },
  {
    icon: Building,
    iconBg: "bg-teal-50",
    iconColor: "text-teal-600",
    value: "85+",
    label: "Colleges Engaged",
  },
  {
    icon: GraduationCap,
    iconBg: "bg-green-50",
    iconColor: "text-green-600",
    value: "5000+",
    label: "Students Impacted",
  },
];

const latestProblemStatements = [
  {
    title: "Water Conservation Awareness Campaign",
    category: "Environment",
    ngo: "Green Earth Foundation",
    location: "Pune Rural",
    duration: "3 Months",
    image: "/water_conservation_1783531951482.jpg",
    description: "Need awareness campaign in villages regarding water conservation practices.",
    students: "20 - 30",
    status: "Open",
    statusColor: "bg-green-50 text-green-700",
  },
  {
    title: "Digital Literacy Program for Rural Students",
    category: "Education",
    ngo: "EduRise NGO",
    location: "Pune Rural",
    duration: "6 Months",
    image: "/digital_literacy_1783531967735.jpg",
    description: "Provide basic computer training and digital literacy awareness.",
    students: "15 - 25",
    status: "Under Review",
    statusColor: "bg-blue-50 text-blue-700",
  },
  {
    title: "Waste Management Awareness Drive",
    category: "Environment",
    ngo: "Clean Planet Initiative",
    location: "Pune City",
    duration: "2 Months",
    image: "/waste_management_1783531982655.jpg",
    description: "Awareness drive on segregation of waste and clean environment.",
    students: "25 - 35",
    status: "Assigned",
    statusColor: "bg-purple-50 text-purple-700",
  },
  {
    title: "Nutrition Awareness Program in Communities",
    category: "Health",
    ngo: "Health For All",
    location: "Pune Rural",
    duration: "3 Months",
    image: "/nutrition_awareness_1783531996666.jpg",
    description: "Promoting health awareness and providing nutrition support.",
    students: "20 - 30",
    status: "Open",
    statusColor: "bg-green-50 text-green-700",
  },
];

const categoryStyles: Record<string, string> = {
  Environment: "bg-green-50 text-green-700",
  Education: "bg-orange-50 text-orange-700",
  Health: "bg-red-50 text-red-700",
};

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Header />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative bg-[#f8fcf8] pt-16 pb-32 px-8 overflow-hidden">
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10">
            {/* Left Content */}
            <div className="max-w-2xl">
              <h1 className="text-[52px] font-extrabold text-gray-900 leading-[1.1] mb-6">
                Bridging NGOs and Colleges<br />
                for a Better <span className="text-[#15803D]">Tomorrow</span>
              </h1>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed max-w-xl">
                Discover meaningful projects, connect with verified NGOs and
                colleges, and work together to create a positive impact in communities.
              </p>
              
              <div className="flex items-center gap-4">
                <Link
                  href="/problem-statements"
                  className="rounded-lg bg-[#15803D] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-300 hover:bg-[#116932] shadow-sm"
                >
                  Explore Problem Statements
                </Link>
                <Link
                  href="/ngos"
                  className="rounded-lg border border-[#15803D] bg-white px-6 py-3.5 text-[15px] font-semibold text-[#15803D] transition-colors duration-300 hover:bg-green-50 shadow-sm"
                >
                  Explore NGOs & Colleges
                </Link>
              </div>
            </div>
            
            {/* Right Illustration */}
            <div className="hidden lg:block relative flex-1 h-[320px]">
              <img
                src="/images-website/home.png"
                className="absolute right-0 top-[50%] -translate-y-1/2 w-[550px] h-auto object-contain"
                alt="People planting trees"
              />
            </div>
          </div>
        </section>

        {/* Floating Stats Bar */}
        <div className="max-w-7xl mx-auto px-8 relative z-20 -mt-16 mb-16">
          <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 flex flex-wrap items-center justify-between gap-8 border border-gray-100">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="flex items-center gap-5 flex-1 min-w-[200px]">
                  <div className={`h-12 w-12 rounded-xl ${stat.iconBg} flex items-center justify-center shrink-0`}>
                    <Icon className={`h-6 w-6 ${stat.iconColor}`} strokeWidth={2} />
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold text-gray-900">{stat.value}</h4>
                    <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Latest Problem Statements Section */}
        <section className="max-w-[1400px] mx-auto px-8 pb-20 relative">
          <div className="flex items-end justify-between mb-8">
            <h2 className="text-[26px] font-bold text-gray-900">Latest Problem Statements</h2>
            <Link 
              href="/problem-statements"
              className="text-sm font-semibold text-[#15803D] hover:underline flex items-center gap-1"
            >
              View All Problem Statements <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {latestProblemStatements.map((ps, idx) => (
              <div 
                key={idx} 
                className="group flex flex-col bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
              >
                {/* Image & Bookmark */}
                <div className="relative h-44 w-full bg-gray-100 shrink-0">
                  <img src={ps.image} alt={ps.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  <button className="absolute top-3 right-3 h-8 w-8 bg-white rounded-lg shadow-sm flex items-center justify-center hover:bg-gray-50 transition-colors">
                    <Bookmark className="h-4 w-4 text-gray-600" />
                  </button>
                </div>
                
                {/* Content */}
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-center justify-between mb-3">
                    <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider ${categoryStyles[ps.category] || "bg-gray-50 text-gray-600"}`}>
                      {ps.category}
                    </span>
                    <span className={`px-3 py-1 rounded-md text-[11px] font-bold ${ps.statusColor}`}>
                      {ps.status}
                    </span>
                  </div>
                  
                  <h3 className="text-base font-bold text-gray-900 leading-snug mb-3 line-clamp-2">
                    {ps.title}
                  </h3>
                  
                  <div className="flex items-center gap-1.5 mb-2.5">
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100">
                      <BadgeCheck className="h-3 w-3 text-green-700" />
                    </div>
                    <span className="text-xs font-semibold text-gray-700">{ps.ngo}</span>
                    <BadgeCheck className="h-3.5 w-3.5 text-green-600" />
                  </div>
                  
                  <div className="flex items-center gap-4 text-xs font-medium text-gray-500 mb-4">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {ps.location}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {ps.duration}
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-600 leading-relaxed mb-6 line-clamp-2">
                    {ps.description}
                  </p>
                  
                  <div className="mt-auto pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                      <Users className="h-4 w-4 text-gray-400" />
                      {ps.students} Students Required
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Right chevron for horizontal scroll feel (decorative) */}
          <button className="absolute right-3 top-1/2 -translate-y-1/2 mt-8 h-10 w-10 bg-white border border-gray-100 shadow-md rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors z-10 hidden xl:flex">
            <ChevronRight className="h-5 w-5" />
          </button>
        </section>
      </main>
    </div>
  );
}
