"use client";

import { useState } from "react";
import {
  X,
  MapPin,
  Calendar,
  Clock,
  Download,
  Users,
  BookOpen,
  Briefcase,
  FileText,
  MessageSquare,
  BadgeCheck,
  CheckCircle2,
  Coins,
  Globe,
  UserCheck,
  Lock
} from "lucide-react";
import { ProblemStatement } from "@/data/problemStatements";

interface ProblemStatementDetailModalProps {
  project: ProblemStatement;
  isOpen: boolean;
  onClose: () => void;
  isLoggedIn: boolean;
  onApplySuccess?: () => void;
}

export default function ProblemStatementDetailModal({
  project,
  isOpen,
  onClose,
  isLoggedIn,
  onApplySuccess
}: ProblemStatementDetailModalProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "requirements" | "deliverables" | "documents" | "comments">("overview");
  const [hasApplied, setHasApplied] = useState(false);
  const [applyMessage, setApplyMessage] = useState("");

  if (!isOpen) return null;

  const handleApply = () => {
    if (!isLoggedIn) {
      alert("Security Alert: Please login as a student to apply for this project.");
      return;
    }
    setHasApplied(true);
    setApplyMessage("You have successfully applied for this project!");
    if (onApplySuccess) {
      onApplySuccess();
    }
  };

  const handleDownload = () => {
    alert("Downloading project details & resources...");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      {/* Modal Container */}
      <div className="relative w-full max-w-6xl bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden my-8 transition-all scale-100 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 transition-colors p-1.5 rounded-full hover:bg-gray-100"
          aria-label="Close modal"
        >
          <X className="h-6 w-6" />
        </button>

        {/* Modal Content */}
        <div className="p-6 md:p-8">
          
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
            <span>Home</span>
            <span>&gt;</span>
            <span>Problem Statements</span>
            <span>&gt;</span>
            <span className="text-green-700 truncate max-w-[250px]">{project.title}</span>
          </div>

          {/* Header Layout */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-gray-100">
            <div>
              {/* Category and Status tags */}
              <div className="flex items-center gap-3 mb-3">
                <span className="px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-green-50 text-green-700 border border-green-100">
                  {project.category}
                </span>
                <span className="px-3 py-1 rounded-md text-[11px] font-bold bg-green-100 text-green-800 border border-green-200">
                  {project.status.toUpperCase()}
                </span>
              </div>

              {/* Title */}
              <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 leading-tight mb-4 flex items-center gap-3">
                {project.displayId && <span className="bg-blue-50 text-blue-700 text-sm md:text-base px-3 py-1 rounded-full border border-blue-200">#{project.displayId}</span>}
                {project.title}
              </h2>

              {/* Info Sub-row */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-500 font-medium">
                {/* NGO Name (Blurred if not logged in) */}
                <div className="flex items-center gap-2">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-50">
                    <BadgeCheck className="h-3.5 w-3.5 text-green-700" />
                  </div>
                  {isLoggedIn ? (
                    <span className="font-semibold text-gray-800">{project.ngo}</span>
                  ) : (
                    <span className="relative flex items-center gap-1.5">
                      <span className="blur-[5px] select-none font-semibold text-gray-800 pointer-events-none">
                        {project.ngo}
                      </span>
                      <span className="inline-flex items-center gap-1 bg-amber-50 text-[10px] text-amber-700 px-2 py-0.5 rounded border border-amber-200 font-semibold cursor-pointer" title="Login to view NGO name">
                        <Lock className="w-2.5 h-2.5 shrink-0" /> Login to view NGO
                      </span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <span>{project.location}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <span>Deadline: {project.applicationDeadline}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 mt-6">
                {hasApplied ? (
                  <div className="flex items-center gap-2 bg-green-50 text-green-700 border border-green-200 px-5 py-3 rounded-lg text-sm font-semibold">
                    <CheckCircle2 className="h-5 w-5" />
                    {applyMessage}
                  </div>
                ) : (
                  <button
                    onClick={handleApply}
                    className="px-6 py-3 rounded-lg bg-green-700 hover:bg-green-800 text-white font-semibold text-sm transition-all shadow-sm hover:shadow active:scale-95 cursor-pointer"
                  >
                    Apply for this Project
                  </button>
                )}

                <button
                  onClick={handleDownload}
                  className="px-6 py-3 rounded-lg border border-green-700 text-green-700 hover:bg-green-50 font-semibold text-sm transition-all active:scale-95 cursor-pointer flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download Documents
                </button>
              </div>
            </div>

            {/* Right Side Logo Badge */}
            <div className="hidden lg:flex items-center justify-center h-24 w-24 rounded-full bg-green-50 border border-green-100 shrink-0">
              <Users className="h-10 w-10 text-green-700" />
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-gray-100 mt-6 overflow-x-auto scrollbar-hide">
            {(["overview", "requirements", "deliverables", "documents", "comments"] as const).map((tab) => {
              const isActive = activeTab === tab;
              const labels: Record<string, string> = {
                overview: "Overview",
                requirements: "Requirements",
                deliverables: "Deliverables",
                documents: `Documents (${project.documentsCount})`,
                comments: `Comments (${project.commentsCount})`
              };
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3 pt-2 px-4 text-sm font-bold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? "border-green-700 text-green-700 font-extrabold"
                      : "border-transparent text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {labels[tab]}
                </button>
              );
            })}
          </div>

          {/* Tab Content & Right Status Column */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6">
            
            {/* Left Content Area (Tabs) */}
            <div className="lg:col-span-2 space-y-6 min-h-[250px]">
              {activeTab === "overview" && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-lg font-bold text-gray-900 mb-2">Objective</h4>
                    <p className="text-sm text-gray-600 leading-relaxed font-medium">
                      {project.objective}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-gray-900 mb-2">Description</h4>
                    <p className="text-sm text-gray-600 leading-relaxed font-medium">
                      {project.description}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === "requirements" && (
                <div>
                  <h4 className="text-lg font-bold text-gray-900 mb-4">Requirements</h4>
                  <ul className="space-y-3">
                    {project.requirements.map((req, i) => (
                      <li key={i} className="flex gap-3 text-sm text-gray-600 font-medium">
                        <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeTab === "deliverables" && (
                <div>
                  <h4 className="text-lg font-bold text-gray-900 mb-4">Deliverables</h4>
                  <ul className="space-y-3">
                    {project.deliverables.map((del, i) => (
                      <li key={i} className="flex gap-3 text-sm text-gray-600 font-medium">
                        <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                        <span>{del}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeTab === "documents" && (
                <div>
                  <h4 className="text-lg font-bold text-gray-900 mb-4">Project Documents</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { name: "Project Guidelines.pdf", size: "1.2 MB" },
                      { name: "Resource Mapping Guide.xlsx", size: "850 KB" },
                      { name: "Community Survey Template.docx", size: "450 KB" }
                    ].slice(0, project.documentsCount).map((doc, i) => (
                      <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-green-100 hover:bg-green-50/20 transition-all">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 bg-green-50 rounded-lg flex items-center justify-center text-green-700">
                            <FileText className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-800 truncate max-w-[180px]">{doc.name}</p>
                            <p className="text-xs text-gray-400 font-semibold">{doc.size}</p>
                          </div>
                        </div>
                        <button
                          onClick={handleDownload}
                          className="p-2 text-green-700 hover:text-white rounded-lg hover:bg-green-700 border border-green-700/10 hover:border-transparent transition-all cursor-pointer"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "comments" && (
                <div>
                  <h4 className="text-lg font-bold text-gray-900 mb-4">Discussion Board</h4>
                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                    {[
                      { author: "Rahul Sharma", role: "Student Coordinator", date: "2 days ago", content: "Is it possible to complete this project in online mode or is field presence mandatory?" },
                      { author: "Green Earth Team", role: "NGO Representative", date: "1 day ago", content: "Hi Rahul, weekly site visits are mandatory for water sampling and awareness campaigns." },
                      { author: "Dr. Alka Patil", role: "Faculty Advisor", date: "8 hours ago", content: "Our college team would love to collaborate on the survey part. Let us know when registration finishes." }
                    ].slice(0, project.commentsCount).map((comment, i) => (
                      <div key={i} className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <span className="text-sm font-bold text-gray-800">{comment.author}</span>
                            <span className="text-[11px] text-green-700 font-bold ml-2.5 bg-green-50 px-2 py-0.5 rounded border border-green-100">{comment.role}</span>
                          </div>
                          <span className="text-xs text-gray-400 font-semibold">{comment.date}</span>
                        </div>
                        <p className="text-sm text-gray-600 font-medium leading-relaxed">{comment.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Project Status Card */}
            <div>
              <div className="p-6 rounded-2xl bg-[#fcfdfc] border border-green-50 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-md font-extrabold text-gray-900">Project Status</h4>
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-green-100 text-green-800 border border-green-200">
                    {project.status.toUpperCase()}
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                      <Clock className="h-4 w-4 text-green-600" />
                      <span>Posted On</span>
                    </div>
                    <span className="text-xs font-bold text-gray-800">{project.postedOn}</span>
                  </div>

                  <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                      <Calendar className="h-4 w-4 text-green-600" />
                      <span>Application Deadline</span>
                    </div>
                    <span className="text-xs font-bold text-gray-800">{project.applicationDeadline}</span>
                  </div>

                  <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                      <Clock className="h-4 w-4 text-green-600" />
                      <span>Expected Start Date</span>
                    </div>
                    <span className="text-xs font-bold text-gray-800">{project.expectedStartDate}</span>
                  </div>

                  <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                      <Briefcase className="h-4 w-4 text-green-600" />
                      <span>Duration</span>
                    </div>
                    <span className="text-xs font-bold text-gray-800">{project.duration}</span>
                  </div>

                  <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                      <Coins className="h-4 w-4 text-green-600" />
                      <span>Budget</span>
                    </div>
                    <span className="text-xs font-bold text-gray-800">{project.budget}</span>
                  </div>

                  <div className="flex items-center justify-between pb-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                      <Globe className="h-4 w-4 text-green-600" />
                      <span>Project Reach</span>
                    </div>
                    <span className="text-xs font-bold text-gray-800">{project.projectReach}</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Bottom Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-8 pt-6 border-t border-gray-100">
            {/* Students Required */}
            <div className="p-4 rounded-xl bg-green-50/20 border border-green-50 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-green-100 rounded-lg text-green-700">
                  <Users className="h-4 w-4" />
                </div>
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Students Required</span>
              </div>
              <span className="text-md font-black text-gray-800">{project.studentsRequired}</span>
            </div>

            {/* Faculty Required */}
            <div className="p-4 rounded-xl bg-green-50/20 border border-green-50 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-green-100 rounded-lg text-green-700">
                  <UserCheck className="h-4 w-4" />
                </div>
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Faculty Required</span>
              </div>
              <span className="text-md font-black text-gray-800">{project.facultyRequired}</span>
            </div>

            {/* Skills Required */}
            <div className="p-4 rounded-xl bg-green-50/20 border border-green-50 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-green-100 rounded-lg text-green-700">
                  <BookOpen className="h-4 w-4" />
                </div>
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Skills Required</span>
              </div>
              <span className="text-xs font-bold text-gray-800 leading-tight line-clamp-2" title={project.skillsRequired}>
                {project.skillsRequired}
              </span>
            </div>

            {/* Location & Mode */}
            <div className="p-4 rounded-xl bg-green-50/20 border border-green-50 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-green-100 rounded-lg text-green-700">
                  <MapPin className="h-4 w-4" />
                </div>
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Location & Mode</span>
              </div>
              <span className="text-xs font-bold text-gray-800 leading-tight" title={project.locationAndMode}>
                {project.locationAndMode}
              </span>
            </div>

            {/* Registered (Applied) */}
            <div className="p-4 rounded-xl bg-green-50/20 border border-green-50 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-green-100 rounded-lg text-green-700">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Registered</span>
              </div>
              <span className="text-md font-black text-gray-800">{project.registered} Applied</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
