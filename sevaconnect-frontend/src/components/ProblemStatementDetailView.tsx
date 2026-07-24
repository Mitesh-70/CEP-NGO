"use client";

import { useEffect } from "react";

import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  Users,
  BookOpen,
  Briefcase,
  BadgeCheck,
  CheckCircle2,
  Coins,
  Globe,
  UserCheck,
  Lock
} from "lucide-react";
import { ProblemStatement } from "@/data/problemStatements";

interface ProblemStatementDetailViewProps {
  project: ProblemStatement;
  onBack: () => void;
  isLoggedIn: boolean;
}

export default function ProblemStatementDetailView({
  project,
  onBack,
  isLoggedIn,
}: ProblemStatementDetailViewProps) {
  // Scroll to very top of the page when this view mounts
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="w-full bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Back Button + Breadcrumbs row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-sm font-bold text-green-700 hover:text-green-800 transition-colors group cursor-pointer shrink-0"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Problem Statements</span>
          </button>

          <div className="flex items-center gap-2 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
            <span>Home</span>
            <span>&gt;</span>
            <span>Problem Statements</span>
            <span>&gt;</span>
            <span className="text-green-700 truncate max-w-[220px]">{project.title}</span>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

          {/* Cover Banner */}
          <div className="relative h-[240px] w-full bg-gray-100">
            {project.image ? (
              <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-green-400 to-green-600 flex items-center justify-center">
                <BookOpen className="h-16 w-16 text-white/50" />
              </div>
            )}
            <div className="absolute inset-0 bg-black/5" />
          </div>

          {/* Header Section */}
          <div className="px-8 pt-6 pb-6 border-b border-gray-100">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="flex-1 max-w-4xl">
                {/* Title */}
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight tracking-tight">
                    {project.title}
                  </h1>
                  {project.displayId && <span className="bg-blue-50 text-blue-700 text-sm font-bold px-3 py-1 rounded-full border border-blue-200">#{project.displayId}</span>}
                </div>

                {/* Tags */}
                <div className="flex items-center gap-3 mb-5">
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-green-50 text-green-700 border border-green-100">
                    {project.category}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                    project.status === 'Open' ? 'bg-green-100 text-green-800 border border-green-200' :
                    project.status === 'Under Review' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                    'bg-purple-100 text-purple-800 border border-purple-200'
                  }`}>
                    {project.status}
                  </span>
                </div>

                {/* Meta info row */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-gray-500 font-medium">
                  {/* NGO — blurred when not logged in */}
                  <div className="flex items-center gap-2">
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-50 shrink-0">
                      <BadgeCheck className="h-3.5 w-3.5 text-green-700" />
                    </div>
                    {isLoggedIn ? (
                      <span className="font-bold text-gray-800">{project.ngo}</span>
                    ) : (
                      <span className="relative flex items-center gap-2">
                        <span className="blur-[5px] select-none font-bold text-gray-800 pointer-events-none">
                          {project.ngo}
                        </span>
                        <span
                          className="inline-flex items-center gap-1 bg-amber-50 text-[10px] text-amber-700 px-2 py-0.5 rounded border border-amber-200 font-semibold cursor-pointer"
                          title="Login to view NGO name"
                        >
                          <Lock className="w-2.5 h-2.5 shrink-0" /> Login to view NGO
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-gray-400 shrink-0" />
                    <span>{project.location}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-400 shrink-0" />
                    <span>Deadline: {project.applicationDeadline}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Body — Overview + Project Status side by side */}
          <div className="p-6 md:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

              {/* Left: Objective & Description */}
              <div className="lg:col-span-2 space-y-7 min-h-[320px]">
                <div>
                  <h4 className="text-base font-extrabold text-gray-900 mb-2">Objective</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {project.objective}
                  </p>
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-gray-900 mb-2">Description</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {project.description}
                  </p>
                </div>
              </div>

              {/* Right: Project Status card */}
              <div>
                <div className="p-5 rounded-2xl bg-gray-50 border border-green-50 shadow-sm">
                  <div className="flex items-center justify-between mb-5">
                    <h4 className="text-sm font-extrabold text-gray-900">Project Status</h4>
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-green-100 text-green-800 border border-green-200">
                      {project.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                        <Clock className="h-3.5 w-3.5 text-green-600 shrink-0" />
                        <span>Posted On</span>
                      </div>
                      <span className="text-xs font-bold text-gray-800">{project.postedOn}</span>
                    </div>

                    <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                        <Calendar className="h-3.5 w-3.5 text-green-600 shrink-0" />
                        <span>Application Deadline</span>
                      </div>
                      <span className="text-xs font-bold text-gray-800">{project.applicationDeadline}</span>
                    </div>

                    <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                        <Clock className="h-3.5 w-3.5 text-green-600 shrink-0" />
                        <span>Expected Start Date</span>
                      </div>
                      <span className="text-xs font-bold text-gray-800">{project.expectedStartDate}</span>
                    </div>

                    <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                        <Briefcase className="h-3.5 w-3.5 text-green-600 shrink-0" />
                        <span>Duration</span>
                      </div>
                      <span className="text-xs font-bold text-gray-800">{project.duration}</span>
                    </div>

                    <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                        <Coins className="h-3.5 w-3.5 text-green-600 shrink-0" />
                        <span>Budget</span>
                      </div>
                      <span className="text-xs font-bold text-gray-800">{project.budget}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                        <Globe className="h-3.5 w-3.5 text-green-600 shrink-0" />
                        <span>Project Reach</span>
                      </div>
                      <span className="text-xs font-bold text-gray-800">{project.projectReach}</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom 5-column info grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-8 pt-7 border-t border-gray-100">

              {/* Students Required */}
              <div className="p-4 rounded-xl bg-green-50/30 border border-green-100 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-green-100 rounded-lg text-green-700 shrink-0">
                    <Users className="h-4 w-4" />
                  </div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider leading-tight">Students Required</span>
                </div>
                <span className="text-base font-black text-gray-800">{project.studentsRequired}</span>
              </div>

              {/* Faculty Required */}
              <div className="p-4 rounded-xl bg-green-50/30 border border-green-100 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-green-100 rounded-lg text-green-700 shrink-0">
                    <UserCheck className="h-4 w-4" />
                  </div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider leading-tight">Faculty Required</span>
                </div>
                <span className="text-base font-black text-gray-800">{project.facultyRequired}</span>
              </div>

              {/* Skills Required */}
              <div className="p-4 rounded-xl bg-green-50/30 border border-green-100 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-green-100 rounded-lg text-green-700 shrink-0">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider leading-tight">Skills Required</span>
                </div>
                <span className="text-xs font-bold text-gray-800 leading-snug" title={project.skillsRequired}>
                  {project.skillsRequired}
                </span>
              </div>

              {/* Location & Mode */}
              <div className="p-4 rounded-xl bg-green-50/30 border border-green-100 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-green-100 rounded-lg text-green-700 shrink-0">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider leading-tight">Location &amp; Mode</span>
                </div>
                <span className="text-xs font-bold text-gray-800 leading-snug" title={project.locationAndMode}>
                  {project.locationAndMode}
                </span>
              </div>

              {/* Registered */}
              <div className="p-4 rounded-xl bg-green-50/30 border border-green-100 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-green-100 rounded-lg text-green-700 shrink-0">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider leading-tight">Registered</span>
                </div>
                <span className="text-base font-black text-gray-800">{project.registered} Applied</span>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
