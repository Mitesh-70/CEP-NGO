"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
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
  Globe,
  UserCheck,
  Lock,
  Image as ImageIcon,
  X,
  Plus,
  Pencil,
  Coins,
} from "lucide-react";
import { toast } from "react-hot-toast";
import CustomDropdown from "@/components/CustomDropdown";

export default function NGOProblemStatementEditPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Environment");
  const [location, setLocation] = useState("");
  const [duration, setDuration] = useState("");
  const [studentsRequired, setStudentsRequired] = useState("");
  const [facultyRequired, setFacultyRequired] = useState("1 - 2");
  const [description, setDescription] = useState("");
  const [objective, setObjective] = useState("");
  const [skillsRequired, setSkillsRequired] = useState<string[]>([]);
  const [mode, setMode] = useState("Offline");
  const [applicationDeadline, setApplicationDeadline] = useState("");
  const [expectedStartDate, setExpectedStartDate] = useState("");
  const [budget, setBudget] = useState("");
  const [projectReach, setProjectReach] = useState("");
  const [image, setImage] = useState("");
  const [status, setStatus] = useState("OPEN");

  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSkillsModalOpen, setIsSkillsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchPS = async () => {
      try {
        const { problemStatements: psApi } = await import("@/lib/api");
        const all = await psApi.getMyOwn();
        const ps = all.find(p => p.id === id);
        if (ps) {
          setTitle(ps.title || "");
          setCategory(ps.category || "Environment");
          setLocation(ps.location || "");
          setDuration(ps.duration || "");
          setStudentsRequired(ps.studentsRequired || "");
          setFacultyRequired(ps.facultyRequired || "1 - 2");
          setDescription(ps.description || "");
          setStatus(ps.status || "OPEN");
          
          if (ps.extraFields) {
            setObjective(ps.extraFields.objective || "");
            if (Array.isArray(ps.extraFields.skillsRequired)) {
              setSkillsRequired(ps.extraFields.skillsRequired);
            } else if (typeof ps.extraFields.skillsRequired === 'string' && ps.extraFields.skillsRequired) {
              setSkillsRequired([ps.extraFields.skillsRequired]);
            }
            setMode(ps.extraFields.mode || "Offline");
            setApplicationDeadline(ps.extraFields.applicationDeadline || "");
            setExpectedStartDate(ps.extraFields.expectedStartDate || "");
            setBudget(ps.extraFields.budget || "");
            setProjectReach(ps.extraFields.projectReach || "");
            setImage(ps.extraFields.image || "");
          }
        }
      } catch (err) {
        console.error("Failed to load problem statement", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPS();
  }, [id]);

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    try {
      const { auth } = await import("@/lib/api");
      const res = await auth.uploadRegisterLogo(file);
      if (res.success && res.logoUrl) {
        setImage(res.logoUrl);
      }
    } catch (err) {
      alert("Failed to upload image.");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleUpdatePS = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) {
      alert("Title and Description are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      const res = await psApi.update(id, {
        title,
        category,
        location,
        duration,
        studentsRequired,
        facultyRequired,
        description,
        status,
        extraFields: {
          objective,
          skillsRequired,
          mode,
          applicationDeadline,
          expectedStartDate,
          budget,
          projectReach,
          image,
        },
      });

      alert(res.message || 'Your changes are pending admin approval.');
      router.push("/ngo-portal/problem-statement");
    } catch (err) {
      alert("Failed to update problem statement. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-150 text-left">

        {/* Back Button + Breadcrumbs row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <button
            onClick={() => router.push("/ngo-portal/problem-statement")}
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
            <span className="text-green-700 truncate max-w-[220px]">Edit</span>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-slate-400 font-semibold">
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm">Loading problem statement details...</span>
            </div>
          </div>
        ) : (
        <form onSubmit={handleUpdatePS}>
          {/* Main Content Card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

            {/* Cover Banner */}
            <div className="relative h-[240px] w-full bg-gray-100 group">
              {image ? (
                <img src={image} alt="Cover" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-r from-green-400 to-green-600 flex flex-col items-center justify-center text-white/70">
                  <ImageIcon className="h-12 w-12 mb-2" />
                  <span className="text-sm font-semibold">Add a Cover Image</span>
                </div>
              )}
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center pointer-events-none">
                <span className="text-white font-bold px-4 py-2 bg-black/50 rounded-lg">Click to Upload Image</span>
              </div>
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleUploadCover} 
                disabled={isUploadingImage}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed" 
              />
              {isUploadingImage && (
                <div className="absolute inset-0 bg-white/50 flex items-center justify-center">
                  <div className="h-8 w-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>

            {/* Header Section */}
            <div className="px-8 pt-6 pb-6 border-b border-gray-100">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="flex-1 max-w-4xl">
                  {/* Title */}
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    <input 
                      type="text" 
                      required 
                      value={title} 
                      onChange={(e) => setTitle(e.target.value)} 
                      placeholder="Project Title (e.g. Clean Energy Audits)" 
                      className="w-full text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight tracking-tight border-b-2 border-transparent focus:border-green-600 hover:border-gray-200 outline-none bg-transparent transition px-0" 
                    />
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap items-center gap-3 mb-5">
                    <CustomDropdown 
                      value={category} 
                      onChange={(val) => setCategory(val)} 
                      options={[
                        { label: "Environment", value: "Environment" },
                        { label: "Education", value: "Education" },
                        { label: "Health", value: "Health" },
                        { label: "Women Empowerment", value: "Women Empowerment" },
                        { label: "Rural Development", value: "Rural Development" },
                        { label: "Water", value: "Water" },
                        { label: "Others", value: "Others" }
                      ]}
                    />
                    <span className="px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-100">
                      NEW PROJECT
                    </span>
                  </div>

                </div>
              </div>
            </div>

            {/* Content Section */}
            <div className="p-6 md:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left: Objective & Description */}
                <div className="lg:col-span-2 space-y-7 min-h-[320px]">
                  <div>
                    <h4 className="text-base font-extrabold text-gray-900 mb-2">Objective</h4>
                    <textarea 
                      required 
                      value={objective} 
                      onChange={(e) => setObjective(e.target.value)} 
                      placeholder="Brief Project Objective (e.g. Build community libraries to promote reading...)" 
                      rows={2} 
                      className="w-full text-sm text-gray-600 leading-relaxed p-4 rounded-xl border border-gray-200 focus:outline-none focus:border-green-600 focus:ring-2 focus:ring-green-600/10 transition resize-y bg-gray-50/50" 
                    />
                  </div>
                  <div>
                    <h4 className="text-base font-extrabold text-gray-900 mb-2">Description</h4>
                    <textarea 
                      required 
                      value={description} 
                      onChange={(e) => setDescription(e.target.value)} 
                      placeholder="Explain the project context, background, and what exactly needs to be done..." 
                      rows={6} 
                      className="w-full text-sm text-gray-600 leading-relaxed p-4 rounded-xl border border-gray-200 focus:outline-none focus:border-green-600 focus:ring-2 focus:ring-green-600/10 transition resize-y bg-gray-50/50" 
                    />
                  </div>
                </div>

                {/* Right: Project Status card */}
                <div>
                  <div className="p-5 rounded-2xl bg-gray-50 border border-green-50 shadow-sm">
                    <div className="flex items-center justify-between mb-5">
                      <h4 className="text-sm font-extrabold text-gray-900">Project Status</h4>
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-green-100 text-green-800 border border-green-200">
                        NEW PROJECT
                      </span>
                    </div>

                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                          <Clock className="h-3.5 w-3.5 text-green-600 shrink-0" />
                          <span>Posted On</span>
                        </div>
                        <span className="text-xs font-bold text-gray-800">Auto-generated</span>
                      </div>

                      <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                          <Calendar className="h-3.5 w-3.5 text-green-600 shrink-0" />
                          <span>Application Deadline</span>
                        </div>
                        <input 
                          type="date" 
                          required 
                          value={applicationDeadline} 
                          onChange={(e) => setApplicationDeadline(e.target.value)} 
                          className="text-xs font-bold text-gray-800 bg-transparent text-right w-[110px] outline-none" 
                        />
                      </div>

                      <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                          <Clock className="h-3.5 w-3.5 text-green-600 shrink-0" />
                          <span>Expected Start Date</span>
                        </div>
                        <input 
                          type="date" 
                          required 
                          value={expectedStartDate} 
                          onChange={(e) => setExpectedStartDate(e.target.value)} 
                          className="text-xs font-bold text-gray-800 bg-transparent text-right w-[110px] outline-none" 
                        />
                      </div>

                      <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                          <Briefcase className="h-3.5 w-3.5 text-green-600 shrink-0" />
                          <span>Duration</span>
                        </div>
                        <input 
                          type="text" 
                          required 
                          value={duration} 
                          onChange={(e) => setDuration(e.target.value)} 
                          placeholder="e.g. 3 Months" 
                          className="text-xs font-bold text-gray-800 bg-transparent text-right w-24 outline-none placeholder-gray-300" 
                        />
                      </div>

                      <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                          <Coins className="h-3.5 w-3.5 text-green-600 shrink-0" />
                          <span>Budget</span>
                        </div>
                        <input 
                          type="text" 
                          value={budget} 
                          onChange={(e) => setBudget(e.target.value)} 
                          placeholder="e.g. 4500" 
                          className="text-xs font-bold text-gray-800 bg-transparent text-right w-24 outline-none placeholder-gray-300" 
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                          <Globe className="h-3.5 w-3.5 text-green-600 shrink-0" />
                          <span>Project Reach</span>
                        </div>
                        <input 
                          type="text" 
                          value={projectReach} 
                          onChange={(e) => setProjectReach(e.target.value)} 
                          placeholder="e.g. 5 cities" 
                          className="text-xs font-bold text-gray-800 bg-transparent text-right w-24 outline-none placeholder-gray-300" 
                        />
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
                  <input 
                    type="text" 
                    required 
                    value={studentsRequired} 
                    onChange={(e) => setStudentsRequired(e.target.value)} 
                    placeholder="e.g. 10 - 15" 
                    className="text-base font-black text-gray-800 bg-transparent border-b border-gray-200 outline-none w-full placeholder-gray-300" 
                  />
                </div>

                {/* Faculty Required */}
                <div className="p-4 rounded-xl bg-green-50/30 border border-green-100 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-green-100 rounded-lg text-green-700 shrink-0">
                      <UserCheck className="h-4 w-4" />
                    </div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider leading-tight">Faculty Required</span>
                  </div>
                  <input 
                    type="text" 
                    required 
                    value={facultyRequired} 
                    onChange={(e) => setFacultyRequired(e.target.value)} 
                    placeholder="e.g. 1 - 2" 
                    className="text-base font-black text-gray-800 bg-transparent border-b border-gray-200 outline-none w-full placeholder-gray-300" 
                  />
                </div>

                {/* Skills Required */}
                <div className="p-4 rounded-xl bg-green-50/30 border border-green-100 flex flex-col gap-2 relative">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-green-100 rounded-lg text-green-700 shrink-0">
                      <BookOpen className="h-4 w-4" />
                    </div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider leading-tight">Skills Required</span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap mt-1">
                    {skillsRequired.length === 0 ? (
                      <button type="button" onClick={() => setIsSkillsModalOpen(true)} className="text-xs font-bold text-green-700 hover:underline">
                        + Add Skills
                      </button>
                    ) : (
                      <>
                        <span className="text-xs font-bold text-gray-800 leading-snug truncate max-w-[80px]" title={skillsRequired[0]}>
                          {skillsRequired[0]}
                        </span>
                        {skillsRequired.length > 1 && (
                          <button type="button" onClick={() => setIsSkillsModalOpen(true)} className="text-[10px] font-extrabold text-green-700 bg-green-100 px-2 py-0.5 rounded-full hover:bg-green-200 transition cursor-pointer">
                            +{skillsRequired.length - 1} more
                          </button>
                        )}
                        <button type="button" onClick={() => setIsSkillsModalOpen(true)} className="ml-auto text-gray-400 hover:text-green-700 bg-white shadow-sm border border-gray-100 rounded-full p-1 cursor-pointer">
                          <Pencil className="h-3 w-3" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Location & Mode */}
                <div className="p-4 rounded-xl bg-green-50/30 border border-green-100 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-green-100 rounded-lg text-green-700 shrink-0">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider leading-tight">Location & Mode</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <input 
                      type="text" 
                      required 
                      value={location} 
                      onChange={(e) => setLocation(e.target.value)} 
                      placeholder="e.g. Pune City" 
                      className="text-xs font-bold text-gray-800 bg-transparent border-b border-gray-200 outline-none w-full placeholder-gray-300" 
                    />
                    <select 
                      value={mode} 
                      onChange={(e) => setMode(e.target.value)} 
                      className="text-[10px] font-bold text-gray-600 bg-transparent outline-none cursor-pointer border-none"
                    >
                      <option>Offline</option><option>Online</option><option>Hybrid</option>
                    </select>
                  </div>
                </div>

                {/* Registered */}
                <div className="p-4 rounded-xl bg-green-50/30 border border-green-100 flex flex-col gap-2 opacity-60 pointer-events-none">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-green-100 rounded-lg text-green-700 shrink-0">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider leading-tight">Registered</span>
                  </div>
                  <span className="text-base font-black text-gray-800">0 Applied</span>
                </div>

              </div>
              
            </div>
          </div>
          
          {/* Submit Button Outside Card */}
          <div className="mt-8 flex justify-end">
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="px-8 py-3 bg-green-700 hover:bg-green-800 text-white font-extrabold rounded-xl shadow-lg shadow-green-700/20 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-5 w-5" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
        )}
      </div>

      {/* Skills Modal */}
      {isSkillsModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setIsSkillsModalOpen(false)}>
          <div 
            className="bg-white rounded-2xl w-full max-w-sm shadow-xl overflow-hidden" 
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-green-700" />
                Skills Required
              </h3>
              <button 
                type="button"
                onClick={() => setIsSkillsModalOpen(false)} 
                className="text-gray-400 hover:text-gray-600 bg-white hover:bg-gray-100 rounded-full p-2 transition cursor-pointer shadow-sm border border-gray-100 flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            
            <div className="p-6 max-h-[350px] overflow-y-auto space-y-3 bg-gray-50/30">
              {skillsRequired.map((skill, idx) => (
                <div key={idx} className="flex items-center bg-white px-4 py-3 rounded-xl border border-gray-100 shadow-sm group">
                  <div className="flex items-center justify-center h-6 w-6 rounded-full bg-green-50 text-green-700 text-[11px] font-extrabold shrink-0 mr-3">
                    {idx + 1}
                  </div>
                  <span className="flex-1 text-[15px] font-bold text-gray-800">{skill}</span>
                  <button 
                    type="button" 
                    onClick={() => setSkillsRequired(skillsRequired.filter((_, i) => i !== idx))}
                    className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition cursor-pointer shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <div className="flex items-center gap-2 mt-4">
                <input 
                  type="text" 
                  id="new-skill-input-modal"
                  placeholder="Add a skill (e.g. Python)" 
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = e.currentTarget.value.trim();
                      if (val && !skillsRequired.includes(val)) {
                        setSkillsRequired([...skillsRequired, val]);
                        e.currentTarget.value = "";
                      }
                    }
                  }}
                  className="w-full text-sm font-semibold text-gray-900 border-b border-gray-200 focus:border-green-600 hover:border-gray-300 outline-none py-2 transition bg-transparent" 
                />
                <button 
                  type="button"
                  onClick={() => {
                    const input = document.getElementById('new-skill-input-modal') as HTMLInputElement;
                    const val = input.value.trim();
                    if (val && !skillsRequired.includes(val)) {
                      setSkillsRequired([...skillsRequired, val]);
                      input.value = "";
                    }
                  }}
                  className="shrink-0 bg-green-100 text-green-700 hover:bg-green-200 p-2 rounded-xl transition cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
