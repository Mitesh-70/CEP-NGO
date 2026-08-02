"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  ChevronRight,
  ChevronLeft,
  Upload,
  X,
  Check,
  Calendar,
  Mail,
  Phone,
  Globe,
  MapPin,
  FileText,
  BadgeAlert,
  Loader2,
  Trash2,
  RefreshCw,
  Building,
  Award
} from "lucide-react";
import { auth } from "@/lib/api";
import { validatePassword } from "@/lib/auth";
import CustomDropdown from "@/components/CustomDropdown";

type InstType =
  | "Government"
  | "Government Aided"
  | "Private"
  | "Autonomous"
  | "Deemed University"
  | "State University"
  | "Central University"
  | "Other"
  | "";

type NaacGrade =
  | "A++"
  | "A+"
  | "A"
  | "B++"
  | "B+"
  | "B"
  | "C"
  | "Not Accredited"
  | "Not Applicable"
  | "";

const DEPARTMENTS = [
  "Agriculture",
  "Architecture",
  "Artificial Intelligence & Data Science",
  "Arts",
  "Biotechnology",
  "Chemical Engineering",
  "Civil Engineering",
  "Commerce",
  "Computer Engineering",
  "Electrical Engineering",
  "Electronics & Telecommunication",
  "Information Technology",
  "Law",
  "Management",
  "Mechanical Engineering",
  "Medical",
  "Pharmacy",
  "Printing & Packaging Technology",
  "Science",
  "Other",
];

export default function CollegeRegisterPage() {
  const router = useRouter();

  // Wizard state
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // --- Step 1 Fields: Institution Info ---
  const [collegeName, setCollegeName] = useState("");
  const [instType, setInstType] = useState<InstType>("");
  const [affiliatedUniversity, setAffiliatedUniversity] = useState("");
  const [estYear, setEstYear] = useState("");
  const [departments, setDepartments] = useState<string[]>([]);
  const [otherDepartmentText, setOtherDepartmentText] = useState("");
  const [naacGrade, setNaacGrade] = useState<NaacGrade>("");
  const [nirfRanking, setNirfRanking] = useState("");
  const [website, setWebsite] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  // Logo uploading states
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Searchable year picker states
  const [yearSearch, setYearSearch] = useState("");
  const [showYearDropdown, setShowYearDropdown] = useState(false);
  const yearDropdownRef = useRef<HTMLDivElement>(null);

  // Dynamic range from 1900 to current year
  const currentYear = new Date().getFullYear();
  const yearsList = Array.from({ length: currentYear - 1900 + 1 }, (_, i) => String(currentYear - i));
  const filteredYears = yearsList.filter(yr => yr.includes(yearSearch));

  // --- Step 2 Fields: Authorized Representative Info ---
  const [repName, setRepName] = useState("");
  const [designation, setDesignation] = useState("");
  const [repEmail, setRepEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [officeAddress, setOfficeAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pinCode, setPinCode] = useState("");

  // --- Step 3 Fields: Collaboration Preferences ---
  const [commModes, setCommModes] = useState<string[]>([]);
  const [multiNgoCollab, setMultiNgoCollab] = useState<string>("");
  const [interdisciplinaryCollab, setInterdisciplinaryCollab] = useState<string>("");

  // --- Step 4 Fields: Consent & Declaration ---
  const [consentTruth, setConsentTruth] = useState(false);
  const [consentDisplay, setConsentDisplay] = useState(false);
  const [consentContact, setConsentContact] = useState(false);
  const [consentPrivacy, setConsentPrivacy] = useState(false);

  // Validation Errors
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Close year dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (yearDropdownRef.current && !yearDropdownRef.current.contains(event.target as Node)) {
        setShowYearDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Update maxVisitedStep
  useEffect(() => {
    if (step > maxVisitedStep) {
      setMaxVisitedStep(step);
    }
  }, [step, maxVisitedStep]);

  // Helpers
  const toggleDepartment = (val: string) => {
    if (departments.includes(val)) {
      setDepartments(departments.filter((item) => item !== val));
    } else {
      setDepartments([...departments, val]);
    }
  };

  const toggleCommMode = (val: string) => {
    if (commModes.includes(val)) {
      setCommModes(commModes.filter((item) => item !== val));
    } else {
      setCommModes([...commModes, val]);
    }
  };

  // Direct backend logo upload
  const handleLogoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);

    // Enforce formats
    const allowedTypes = ["image/png", "image/jpeg", "image/jpg", "image/svg+xml"];
    if (!allowedTypes.includes(file.type)) {
      setUploadError("Invalid file type. Only PNG, JPG, JPEG, and SVG are supported.");
      return;
    }

    // Enforce size (5 MB)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("File size exceeds 5 MB. Please upload a smaller logo.");
      return;
    }

    setLogoFile(file);
    setIsUploading(true);
    setUploadProgress(30);

    try {
      setUploadProgress(60);
      const res = await auth.uploadRegisterLogo(file);
      setUploadProgress(100);
      setLogoUrl(res.logoUrl);
    } catch (err: any) {
      console.warn("Logo upload error:", err?.message || err);
      setUploadError(err?.message || "Logo upload failed. Please verify Cloudinary configuration on server.");
      setLogoUrl(null);
      setLogoFile(null);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const removeLogo = () => {
    setLogoUrl(null);
    setLogoFile(null);
    setUploadError(null);
  };

  // --- VALIDATION LOGIC ---
  const validateCurrentStep = (): boolean => {
    const errors: Record<string, string> = {};

    if (step === 1) {
      if (!collegeName.trim()) {
        errors.collegeName = "Name of the College / Institute is required.";
      } else if (!/^[A-Za-z\s]+$/.test(collegeName.trim())) {
        errors.collegeName = "College Name must contain only alphabets and spaces.";
      }

      if (!instType) errors.instType = "Type of Institution is required.";
      
      if (!affiliatedUniversity.trim()) {
        errors.affiliatedUniversity = "Affiliated University is required.";
      } else if (!/^[A-Za-z\s]+$/.test(affiliatedUniversity.trim())) {
        errors.affiliatedUniversity = "Affiliated University must contain only alphabets and spaces.";
      }

      if (!estYear) {
        errors.estYear = "Year of Establishment is required.";
      } else if (!/^(18|19|20)\d{2}$/.test(estYear)) {
        errors.estYear = "Year must be a valid 4-digit number between 1800 and 2099.";
      }
      if (departments.length === 0) errors.departments = "Select at least one Department.";
      if (departments.includes("Other") && !otherDepartmentText.trim()) {
        errors.otherDepartmentText = "Please specify the other department.";
      }

      // NIRF ranking check (positive integer)
      if (nirfRanking.trim()) {
        const val = Number(nirfRanking.trim());
        if (!Number.isInteger(val) || val <= 0) {
          errors.nirfRanking = "NIRF Ranking must be a positive whole number.";
        }
      }

      // Website check
      if (!website.trim()) {
        errors.website = "Official Website is required.";
      } else {
        let testUrl = website.trim();
        if (!/^https?:\/\//i.test(testUrl)) {
          testUrl = "https://" + testUrl;
        }
        try {
          new URL(testUrl);
        } catch {
          errors.website = "Invalid website URL format.";
        }
      }
    }

    if (step === 2) {
      if (!repName.trim()) {
        errors.repName = "Name of College Representative is required.";
      } else if (!/^[A-Za-z\s]+$/.test(repName.trim())) {
        errors.repName = "Representative Name must contain only alphabets and spaces.";
      }

      if (!designation.trim()) {
        errors.designation = "Designation is required.";
      } else if (!/^[A-Za-z\s]+$/.test(designation.trim())) {
        errors.designation = "Designation must contain only alphabets and spaces.";
      }
      
      // Email
      if (!repEmail.trim()) {
        errors.repEmail = "Official Email Address is required.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(repEmail.trim())) {
        errors.repEmail = "Invalid email format.";
      }

      // Indian Mobile (10 digits starting 6-9)
      if (!mobileNumber.trim()) {
        errors.mobileNumber = "Mobile Number is required.";
      } else if (!/^[6-9]\d{9}$/.test(mobileNumber.trim())) {
        errors.mobileNumber = "Must be a valid 10-digit Indian mobile number.";
      }

      if (!officeAddress.trim()) errors.officeAddress = "Office Address is required.";
      
      if (!city.trim()) {
        errors.city = "City is required.";
      } else if (!/^[A-Za-z\s]+$/.test(city.trim())) {
        errors.city = "City must contain only alphabets and spaces.";
      }

      if (!state.trim()) {
        errors.state = "State is required.";
      } else if (!/^[A-Za-z\s]+$/.test(state.trim())) {
        errors.state = "State must contain only alphabets and spaces.";
      }

      // PIN Code (6 digits)
      if (!pinCode.trim()) {
        errors.pinCode = "PIN Code is required.";
      } else if (!/^\d{6}$/.test(pinCode.trim())) {
        errors.pinCode = "PIN Code must be exactly 6 digits.";
      }
    }

    if (step === 3) {
      if (commModes.length === 0) errors.commModes = "Select at least one mode of communication.";
      if (!multiNgoCollab) errors.multiNgoCollab = "Please select an option.";
      if (!interdisciplinaryCollab) errors.interdisciplinaryCollab = "Please select an option.";
    }

    if (step === 4) {
      if (!consentTruth) errors.consentTruth = "You must agree to the truthfulness declaration.";
      if (!consentDisplay) errors.consentDisplay = "You must consent to displaying institution profile info.";
      if (!consentContact) errors.consentContact = "You must consent to being contacted by NGOs.";
      if (!consentPrivacy) errors.consentPrivacy = "You must acknowledge the privacy statement.";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleContinue = () => {
    if (validateCurrentStep()) {
      setStep((prev) => (prev + 1) as any);
    }
  };

  const handlePrevious = () => {
    if (step > 1) {
      setStep((prev) => (prev - 1) as any);
    }
  };

  const handleStepClick = (targetStep: 1 | 2 | 3 | 4) => {
    if (targetStep <= maxVisitedStep) {
      setStep(targetStep);
      setValidationErrors({});
    }
  };

  // --- SUBMISSION ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!validateCurrentStep()) return;

    setIsSubmitting(true);
    setSubmitError(null);

    // Generate random secure password for structural validation
    const generatedPassword = Math.random().toString(36).slice(-6) + "!" + Math.random().toString(36).slice(-5).toUpperCase();

    // Format website URL
    let finalWebsite = website.trim();
    if (finalWebsite && !/^https?:\/\//i.test(finalWebsite)) {
      finalWebsite = "https://" + finalWebsite;
    }

    // Assemble completely flat payload matching RegisterDto
    const collapseSpaces = (val: string) => val ? val.trim().replace(/\s+/g, ' ') : '';
    const payload = {
      email: collapseSpaces(repEmail),
      password: generatedPassword,
      role: "COLLEGE_REP" as const,
      collegeName: collapseSpaces(collegeName),
      institutionType: collapseSpaces(instType),
      affiliatedUniversity: collapseSpaces(affiliatedUniversity),
      estYear: collapseSpaces(estYear),
      departments: departments.includes("Other")
        ? [...departments.filter((d) => d !== "Other"), collapseSpaces(otherDepartmentText)]
        : departments.map(collapseSpaces),
      otherDepartment: collapseSpaces(otherDepartmentText) || undefined,
      naacGrade: collapseSpaces(naacGrade) || undefined,
      nirfRanking: nirfRanking.trim() ? parseInt(nirfRanking.trim(), 10) : undefined,
      website: finalWebsite || undefined,
      logoUrl: logoUrl || undefined,
      repName: collapseSpaces(repName),
      designation: collapseSpaces(designation),
      repEmail: collapseSpaces(repEmail),
      mobileNumber: collapseSpaces(mobileNumber),
      officeAddress: collapseSpaces(officeAddress),
      city: collapseSpaces(city),
      state: collapseSpaces(state),
      pinCode: collapseSpaces(pinCode),
      communicationPreferences: commModes,
      simultaneousCollab: multiNgoCollab,
      interdisciplinaryCollab: interdisciplinaryCollab,
      consentTruth,
      consentDisplay,
      consentContact,
      consentPrivacy,
    };

    try {
      await auth.register(payload as any);
      setSuccess(true);
    } catch (err: any) {
      setSubmitError(err instanceof Error ? err.message : "Registration submission failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- Success View ---
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4faf4] p-6 font-sans">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 max-w-xl w-full p-10 text-center flex flex-col items-center">
          <div className="h-20 w-20 bg-green-50 rounded-full flex items-center justify-center mb-6">
            <Check className="h-10 w-10 text-green-600 stroke-[3px]" />
          </div>
          
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Registration Submitted!
          </h2>
          
          <p className="text-sm md:text-base text-gray-500 mt-4 leading-relaxed max-w-md">
            Your College / Institute registration has been submitted successfully and is now <strong className="text-green-700">awaiting admin review</strong>.
          </p>

          <p className="text-xs md:text-sm text-gray-400 mt-3 mb-8 leading-relaxed max-w-md">
            Once your institution has been reviewed and approved, you will receive further communication via email. 
            Instructions for account activation and setting your login credentials will be shared upon approval.
          </p>

          <button
            onClick={() => router.push("/")}
            className="px-8 py-3.5 bg-[#15803D] hover:bg-[#116932] text-white font-semibold rounded-xl transition-all shadow-md hover:scale-[1.02] cursor-pointer"
          >
            Go to Homepage
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#f4faf4] font-sans relative overflow-hidden pb-12">
      {/* Decorative foliage SVG in top-right */}
      <div className="absolute top-0 right-0 w-80 h-80 opacity-15 pointer-events-none select-none z-0">
        <svg viewBox="0 0 100 100" fill="currentColor" className="text-green-800 w-full h-full transform translate-x-12 -translate-y-12">
          <path d="M10,90 Q40,60 80,10 Q50,45 10,90 Z" />
          <path d="M25,75 Q55,50 85,25 Q55,40 25,75 Z" />
          <path d="M40,60 Q70,40 90,35 Q65,45 40,60 Z" />
        </svg>
      </div>

      {/* Header */}
      <header className="p-6 md:p-8 z-10 w-full max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="h-10 w-10 overflow-hidden shrink-0">
            <img src="/images-website/logo.png" alt="SevaSaarthi" className="w-full h-full object-contain" />
          </div>
          <span className="text-xl font-bold text-gray-900 tracking-tight">
            Seva<span className="text-green-700">Saarthi</span>
          </span>
        </Link>
      </header>

      {/* Hero Registration Banner */}
      <section className="px-6 max-w-7xl w-full mx-auto z-10 mb-8">
        <div className="w-full bg-white rounded-3xl p-6 md:p-8 border border-slate-100/50 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
          <div className="z-10">
            <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight">
              Register Your Institution with SevaSaarthi
            </h1>
            <p className="text-sm text-gray-500 font-medium mt-1 leading-relaxed">
              Connect your college or institute to collaborate on real-world community engagement projects with verified NGOs.
            </p>
          </div>
          {/* Clipboard Banner Graphic */}
          <div className="hidden lg:block w-32 h-20 relative shrink-0">
            <svg viewBox="0 0 100 100" fill="none" className="w-full h-full text-green-700/10">
              <rect x="25" y="15" width="50" height="70" rx="6" fill="currentColor" stroke="currentColor" strokeWidth="2" />
              <rect x="35" y="30" width="30" height="6" rx="2" fill="currentColor" opacity="0.4" />
              <rect x="35" y="45" width="30" height="6" rx="2" fill="currentColor" opacity="0.4" />
              <rect x="35" y="60" width="20" height="6" rx="2" fill="currentColor" opacity="0.4" />
              <path d="M42 15h16v-5a3 3 0 0 0-3-3h-10a3 3 0 0 0-3 3v5z" fill="currentColor" opacity="0.6" />
            </svg>
          </div>
        </div>
      </section>

      {/* Progress Wizard Header */}
      <section className="px-6 max-w-7xl w-full mx-auto z-10 mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-2 overflow-x-auto py-2 bg-white rounded-2xl border border-slate-100/30 p-4 shadow-sm scrollbar-none">
          {[
            { num: 1, title: "Institution Info", sub: "Step 1 of 4" },
            { num: 2, title: "Representative Info", sub: "Step 2 of 4" },
            { num: 3, title: "Preferences", sub: "Step 3 of 4" },
            { num: 4, title: "Consent & Declaration", sub: "Step 4 of 4" },
          ].map((s) => {
            const isActive = step === s.num;
            const isCompleted = maxVisitedStep >= s.num;
            const isSelectable = s.num <= maxVisitedStep;

            return (
              <button
                key={s.num}
                type="button"
                onClick={() => isSelectable && handleStepClick(s.num as any)}
                disabled={!isSelectable}
                className={`flex items-center gap-3 select-none text-left shrink-0 pb-1 border-b-2 md:border-b-0 md:pb-0 ${
                  isSelectable ? "cursor-pointer hover:opacity-85" : "cursor-default"
                } ${isActive ? "border-green-600" : "border-transparent"}`}
              >
                <div
                  className={`h-9 w-9 rounded-full font-bold flex items-center justify-center transition-all ${
                    isActive
                      ? "bg-green-700 text-white shadow-sm ring-4 ring-green-100"
                      : isCompleted
                      ? "bg-green-50 text-green-700 border border-green-200"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {isCompleted && !isActive ? <Check className="h-4 w-4 stroke-[3px]" /> : s.num}
                </div>
                <div>
                  <p className={`text-xs md:text-sm font-extrabold ${isActive ? "text-green-800" : isCompleted ? "text-gray-800" : "text-gray-400"}`}>
                    {s.title}
                  </p>
                  <p className="text-[10px] text-gray-400 font-bold">{s.sub}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Content Area */}
      <section className="px-6 max-w-7xl w-full mx-auto z-10 flex flex-col lg:flex-row gap-8 items-start">
        {/* Left Column: Form Card */}
        <form onSubmit={handleSubmit} className="w-full lg:w-3/4 bg-white rounded-3xl p-8 border border-slate-100 shadow-[0_15px_40px_rgba(0,0,0,0.03)] flex flex-col min-h-[500px]">
          
          {/* STEP 1: INSTITUTION INFORMATION */}
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div>
                <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-green-700" /> Institution Information
                </h2>
                <p className="text-xs text-gray-400 font-medium mt-0.5">Please provide core details about your college or institute.</p>
              </div>

              {/* Name of College / Institute */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Name of the College / Institute *</label>
                <input
                  type="text"
                  placeholder="Enter full name of the institution"
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value.replace(/[^A-Za-z\s]/g, ''))}
                  className={`w-full text-sm py-3.5 px-4 rounded-xl border ${
                    validationErrors.collegeName ? "border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#15803D] focus:ring-green-100"
                  } focus:outline-none focus:ring-4 transition-all text-slate-800 bg-white placeholder-slate-400`}
                />
                {validationErrors.collegeName && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.collegeName}</p>}
              </div>

              {/* Type of Institution & Affiliated University */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Type of Institution *</label>
                  <CustomDropdown
                    value={instType}
                    onChange={(val) => setInstType(val as InstType)}
                    options={[
                      { label: "Select type", value: "" },
                      { label: "Government", value: "Government" },
                      { label: "Government Aided", value: "Government Aided" },
                      { label: "Private", value: "Private" },
                      { label: "Autonomous", value: "Autonomous" },
                      { label: "Deemed University", value: "Deemed University" },
                      { label: "State University", value: "State University" },
                      { label: "Central University", value: "Central University" },
                      { label: "Other", value: "Other" }
                    ]}
                    className="w-full"
                  />
                  {validationErrors.instType && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.instType}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Affiliated University *</label>
                  <input
                    type="text"
                    placeholder="e.g. Mumbai University, Delhi University"
                    value={affiliatedUniversity}
                    onChange={(e) => setAffiliatedUniversity(e.target.value.replace(/[^A-Za-z\s]/g, ''))}
                    className={`w-full text-sm py-3.5 px-4 rounded-xl border ${
                      validationErrors.affiliatedUniversity ? "border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#15803D] focus:ring-green-100"
                    } focus:outline-none focus:ring-4 transition-all text-slate-800 bg-white placeholder-slate-400`}
                  />
                  {validationErrors.affiliatedUniversity && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.affiliatedUniversity}</p>}
                </div>
              </div>

              {/* Year of Establishment & NAAC Accreditation Grade */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5 relative" ref={yearDropdownRef}>
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Year of Establishment *</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder={estYear || "Search or select year"}
                      value={yearSearch}
                      onFocus={() => setShowYearDropdown(true)}
                      onChange={(e) => {
                        setYearSearch(e.target.value.replace(/\D/g, '').slice(0, 4));
                        setShowYearDropdown(true);
                      }}
                      className={`w-full text-sm py-3.5 pl-4 pr-10 rounded-xl border ${
                        validationErrors.estYear ? "border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#15803D] focus:ring-green-100"
                      } focus:outline-none focus:ring-4 transition-all text-slate-800 bg-white placeholder-slate-400`}
                    />
                    <Calendar className="absolute right-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                  </div>
                  {validationErrors.estYear && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.estYear}</p>}

                  {showYearDropdown && (
                    <div className="absolute left-0 right-0 mt-1.5 max-h-56 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-xl z-25 py-1">
                      {filteredYears.length > 0 ? (
                        filteredYears.map((yr) => (
                          <button
                            key={yr}
                            type="button"
                            onClick={() => {
                              setEstYear(yr);
                              setYearSearch("");
                              setShowYearDropdown(false);
                            }}
                            className={`w-full text-left px-4 py-2 text-sm hover:bg-green-50 hover:text-green-700 transition ${
                              estYear === yr ? "bg-green-50/50 text-green-700 font-bold" : "text-gray-700"
                            }`}
                          >
                            {yr}
                          </button>
                        ))
                      ) : (
                        <p className="text-xs text-gray-400 text-center py-3">No years found</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">NAAC Accreditation Grade (Optional)</label>
                  <CustomDropdown
                    value={naacGrade}
                    onChange={(val) => setNaacGrade(val as NaacGrade)}
                    options={[
                      { label: "Select Grade", value: "" },
                      { label: "A++", value: "A++" },
                      { label: "A+", value: "A+" },
                      { label: "A", value: "A" },
                      { label: "B++", value: "B++" },
                      { label: "B+", value: "B+" },
                      { label: "B", value: "B" },
                      { label: "C", value: "C" },
                      { label: "Not Accredited", value: "Not Accredited" },
                      { label: "Not Applicable", value: "Not Applicable" }
                    ]}
                    className="w-full"
                  />
                </div>
              </div>

              {/* NIRF Ranking & Official Website */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">NIRF Ranking (Optional)</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    placeholder="e.g. 45"
                    value={nirfRanking}
                    onChange={(e) => setNirfRanking(e.target.value.replace(/\D/g, ''))}
                    className={`w-full text-sm py-3.5 px-4 rounded-xl border ${
                      validationErrors.nirfRanking ? "border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#15803D] focus:ring-green-100"
                    } focus:outline-none focus:ring-4 transition-all text-slate-800 bg-white placeholder-slate-400`}
                  />
                  {validationErrors.nirfRanking && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.nirfRanking}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Official Website *</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                      <Globe className="h-5 w-5" />
                    </span>
                    <input
                      type="text"
                      placeholder="e.g. www.college.edu.in"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value.replace(/\s/g, ''))}
                      className={`w-full text-sm py-3.5 pl-11 pr-4 rounded-xl border ${
                        validationErrors.website ? "border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#15803D] focus:ring-green-100"
                      } focus:outline-none focus:ring-4 transition-all text-slate-800 bg-white placeholder-slate-400`}
                    />
                  </div>
                  {validationErrors.website && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.website}</p>}
                </div>
              </div>

              {/* Institution Logo Upload Zone */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Institution Logo (Optional)</label>
                
                {logoUrl ? (
                  <div className="flex items-center gap-5 p-4 rounded-2xl bg-green-50/50 border border-green-200/50 max-w-md">
                    <div className="h-16 w-16 bg-white rounded-xl border border-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                      <img src={logoUrl} alt="Logo Preview" className="h-full w-full object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-gray-700 truncate">Logo Uploaded</p>
                      <p className="text-[10px] text-gray-400 font-medium">Ready for submission</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => document.getElementById("college-logo-upload-input")?.click()}
                        className="p-2 hover:bg-green-100/50 text-green-700 rounded-lg transition cursor-pointer"
                        title="Replace Logo"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={removeLogo}
                        className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition cursor-pointer"
                        title="Remove Logo"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => document.getElementById("college-logo-upload-input")?.click()}
                    className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center cursor-pointer transition-all hover:bg-slate-50 flex flex-col items-center justify-center"
                  >
                    <input
                      type="file"
                      id="college-logo-upload-input"
                      accept=".png,.jpg,.jpeg,.svg"
                      onChange={handleLogoSelect}
                      className="hidden"
                    />
                    
                    {isUploading ? (
                      <div className="flex flex-col items-center">
                        <Loader2 className="h-8 w-8 text-green-600 animate-spin mb-2" />
                        <p className="text-xs text-gray-700 font-bold">Uploading to server ({uploadProgress}%)</p>
                      </div>
                    ) : (
                      <>
                        <Upload className="h-8 w-8 text-gray-400 mb-2" />
                        <p className="text-xs font-bold text-gray-700">Click to upload institution logo</p>
                        <p className="text-[10px] text-gray-400 mt-1">PNG, JPG, JPEG, or SVG up to 5 MB</p>
                      </>
                    )}
                  </div>
                )}
                {uploadError && <p className="text-xs text-red-500 font-bold mt-1">{uploadError}</p>}
              </div>

              {/* Departments Available */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Departments Available * (Select all that apply)</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {DEPARTMENTS.map((dept) => {
                    const isChecked = departments.includes(dept);
                    return (
                      <label
                        key={dept}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-100 transition-all select-none cursor-pointer ${
                          isChecked ? "bg-green-50/50 border-green-200 text-green-800" : "bg-white hover:bg-slate-50 text-gray-700"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleDepartment(dept)}
                          className="h-4 w-4 text-green-600 rounded border-gray-300 focus:ring-green-500"
                        />
                        <span className="text-xs font-bold">{dept}</span>
                      </label>
                    );
                  })}
                </div>
                {validationErrors.departments && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.departments}</p>}

                {departments.includes("Other") && (
                  <div className="space-y-1.5 animate-in slide-in-from-top-2 duration-200">
                    <label className="text-xs font-bold text-green-800">Please specify other department *</label>
                    <input
                      type="text"
                      placeholder="e.g. Design, Humanities, Environmental Science"
                      value={otherDepartmentText}
                      onChange={(e) => setOtherDepartmentText(e.target.value.replace(/[^A-Za-z\s]/g, ''))}
                      className={`w-full text-sm py-3.5 px-4 rounded-xl border ${
                        validationErrors.otherDepartmentText ? "border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#15803D] focus:ring-green-100"
                      } focus:outline-none focus:ring-4 transition-all text-slate-800 bg-white placeholder-slate-400`}
                    />
                    {validationErrors.otherDepartmentText && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.otherDepartmentText}</p>}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: AUTHORIZED REPRESENTATIVE INFO */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div>
                <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-green-700" /> Authorized Representative Information
                </h2>
                <p className="text-xs text-gray-400 font-medium mt-0.5">Details of the institution&apos;s designated coordinator or official representative.</p>
              </div>

              {/* Name & Designation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Name of College Representative *</label>
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={repName}
                    onChange={(e) => setRepName(e.target.value.replace(/[^A-Za-z\s]/g, ''))}
                    className={`w-full text-sm py-3.5 px-4 rounded-xl border ${
                      validationErrors.repName ? "border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#15803D] focus:ring-green-100"
                    } focus:outline-none focus:ring-4 transition-all text-slate-800 bg-white`}
                  />
                  {validationErrors.repName && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.repName}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Designation *</label>
                  <input
                    type="text"
                    placeholder="e.g., Dean, Placement Officer"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value.replace(/[^A-Za-z\s]/g, ''))}
                    className={`w-full text-sm py-3.5 px-4 rounded-xl border ${
                      validationErrors.designation ? "border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#15803D] focus:ring-green-100"
                    } focus:outline-none focus:ring-4 transition-all text-slate-800 bg-white`}
                  />
                  <p className="text-[10px] text-gray-400 font-medium mt-1">
                    Examples: Community Engagement Coordinator, NSS Officer, Faculty Coordinator, Dean, Head of Dept, Principal Nominee.
                  </p>
                  {validationErrors.designation && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.designation}</p>}
                </div>
              </div>

              {/* Email & Mobile */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Official Email Address *</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                      <Mail className="h-5 w-5" />
                    </span>
                    <input
                      type="email"
                      placeholder="e.g. rep@college.edu.in"
                      value={repEmail}
                      onChange={(e) => setRepEmail(e.target.value)}
                      className={`w-full text-sm py-3.5 pl-11 pr-4 rounded-xl border ${
                        validationErrors.repEmail ? "border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#15803D] focus:ring-green-100"
                      } focus:outline-none focus:ring-4 transition-all text-slate-800 bg-white`}
                    />
                  </div>
                  {validationErrors.repEmail && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.repEmail}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Mobile Number *</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                      <Phone className="h-5 w-5" />
                    </span>
                    <input
                      type="tel"
                      placeholder="Enter 10-digit mobile number"
                      maxLength={10}
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ""))}
                      className={`w-full text-sm py-3.5 pl-11 pr-4 rounded-xl border ${
                        validationErrors.mobileNumber ? "border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#15803D] focus:ring-green-100"
                      } focus:outline-none focus:ring-4 transition-all text-slate-800 bg-white`}
                    />
                  </div>
                  {validationErrors.mobileNumber && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.mobileNumber}</p>}
                </div>
              </div>

              {/* Office Address */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Office Address *</label>
                <textarea
                  rows={3}
                  placeholder="Enter campus mailing address"
                  value={officeAddress}
                  onChange={(e) => setOfficeAddress(e.target.value)}
                  className={`w-full text-sm py-3.5 px-4 rounded-xl border ${
                    validationErrors.officeAddress ? "border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#15803D] focus:ring-green-100"
                  } focus:outline-none focus:ring-4 transition-all text-slate-800 bg-white`}
                />
                {validationErrors.officeAddress && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.officeAddress}</p>}
              </div>

              {/* City, State, PIN Code */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">City *</label>
                  <input
                    type="text"
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value.replace(/[^A-Za-z\s]/g, ''))}
                    className={`w-full text-sm py-3.5 px-4 rounded-xl border ${
                      validationErrors.city ? "border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#15803D] focus:ring-green-100"
                    } focus:outline-none focus:ring-4 transition-all text-slate-800 bg-white`}
                  />
                  {validationErrors.city && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.city}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">State *</label>
                  <input
                    type="text"
                    placeholder="State"
                    value={state}
                    onChange={(e) => setState(e.target.value.replace(/[^A-Za-z\s]/g, ''))}
                    className={`w-full text-sm py-3.5 px-4 rounded-xl border ${
                      validationErrors.state ? "border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#15803D] focus:ring-green-100"
                    } focus:outline-none focus:ring-4 transition-all text-slate-800 bg-white`}
                  />
                  {validationErrors.state && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.state}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">PIN Code *</label>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="6-digit PIN"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ""))}
                    className={`w-full text-sm py-3.5 px-4 rounded-xl border ${
                      validationErrors.pinCode ? "border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#15803D] focus:ring-green-100"
                    } focus:outline-none focus:ring-4 transition-all text-slate-800 bg-white`}
                  />
                  {validationErrors.pinCode && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.pinCode}</p>}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: PREFERENCES */}
          {step === 3 && (
            <div className="space-y-8 animate-in fade-in duration-300">
              <div>
                <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-green-700" /> Collaboration Preferences
                </h2>
                <p className="text-xs text-gray-400 font-medium mt-0.5">Set up how your institution prefers to partner with NGOs.</p>
              </div>

              {/* Mode of Communication */}
              <div className="space-y-4">
                <label className="text-sm font-bold text-gray-800">Preferred Mode of Communication *</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {["Email", "Phone Call", "WhatsApp", "Portal Messaging"].map((mode) => {
                    const isChecked = commModes.includes(mode);
                    return (
                      <label
                        key={mode}
                        className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border border-slate-100 transition-all select-none cursor-pointer ${
                          isChecked ? "bg-green-50/50 border-green-200 text-green-800 font-bold" : "bg-white hover:bg-slate-50 text-gray-700"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleCommMode(mode)}
                          className="h-4 w-4 text-green-600 rounded border-gray-300 focus:ring-green-500"
                        />
                        <span className="text-xs font-bold">{mode}</span>
                      </label>
                    );
                  })}
                </div>
                {validationErrors.commModes && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.commModes}</p>}
              </div>

              {/* Multiple NGOs Collaboration */}
              <div className="space-y-4">
                <label className="text-sm font-bold text-gray-800">Is your institution willing to collaborate with multiple NGOs simultaneously? *</label>
                <div className="flex flex-col gap-3">
                  {[
                    { id: "multi-yes", label: "Yes", desc: "Open to partnering with several NGOs concurrently." },
                    { id: "multi-no", label: "No", desc: "Prefer single-NGO partnerships at a time." },
                    { id: "multi-depends", label: "Depends on the Project", desc: "Decided based on scope and department bandwidth." },
                  ].map((opt) => {
                    const isSelected = multiNgoCollab === opt.label;
                    return (
                      <label
                        key={opt.id}
                        className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 select-none ${
                          isSelected ? "bg-green-50/50 border-green-300" : "bg-white border-slate-100 hover:bg-slate-50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="multiNgoScope"
                          checked={isSelected}
                          onChange={() => setMultiNgoCollab(opt.label)}
                          className="h-4.5 w-4.5 text-green-600 border-gray-300 focus:ring-green-500 mt-0.5"
                        />
                        <div>
                          <p className={`text-xs font-bold ${isSelected ? "text-green-800" : "text-gray-800"}`}>
                            {opt.label}
                          </p>
                          <p className="text-[10px] text-gray-400 font-medium mt-0.5">{opt.desc}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
                {validationErrors.multiNgoCollab && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.multiNgoCollab}</p>}
              </div>

              {/* Interdisciplinary projects */}
              <div className="space-y-4">
                <label className="text-sm font-bold text-gray-800">Are multiple departments encouraged to work on interdisciplinary projects? *</label>
                <div className="flex flex-col gap-3">
                  {[
                    { id: "inter-yes", label: "Yes", desc: "Cross-departmental student and faculty collaboration is actively encouraged." },
                    { id: "inter-no", label: "No", desc: "Projects are kept within individual specific departments." },
                    { id: "inter-depends", label: "Depends on the Project", desc: "Cross-department team formation is evaluated per problem statement." },
                  ].map((opt) => {
                    const isSelected = interdisciplinaryCollab === opt.label;
                    return (
                      <label
                        key={opt.id}
                        className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 select-none ${
                          isSelected ? "bg-green-50/50 border-green-300" : "bg-white border-slate-100 hover:bg-slate-50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="interdisciplinaryScope"
                          checked={isSelected}
                          onChange={() => setInterdisciplinaryCollab(opt.label)}
                          className="h-4.5 w-4.5 text-green-600 border-gray-300 focus:ring-green-500 mt-0.5"
                        />
                        <div>
                          <p className={`text-xs font-bold ${isSelected ? "text-green-800" : "text-gray-800"}`}>
                            {opt.label}
                          </p>
                          <p className="text-[10px] text-gray-400 font-medium mt-0.5">{opt.desc}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
                {validationErrors.interdisciplinaryCollab && <p className="text-xs text-red-500 font-bold mt-1">{validationErrors.interdisciplinaryCollab}</p>}
              </div>

            </div>
          )}

          {/* STEP 4: CONSENT & DECLARATION */}
          {step === 4 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div>
                <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                  <BadgeAlert className="h-5 w-5 text-green-700" /> Consent & Declaration
                </h2>
                <p className="text-xs text-gray-400 font-medium mt-0.5">Please review and confirm institutional authorizations before submitting.</p>
              </div>

              {submitError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs md:text-sm text-red-600 font-bold flex items-center gap-2">
                  <BadgeAlert className="h-5 w-5 shrink-0" /> {submitError}
                </div>
              )}

              {/* Cards Container */}
              <div className="space-y-4">
                
                {/* Truthfulness Declaration */}
                <div className={`p-5 rounded-2xl border transition-all ${consentTruth ? "border-green-300 bg-green-50/20" : "border-slate-150"}`}>
                  <p className="text-xs font-bold text-gray-700 leading-relaxed mb-4">
                    &quot;I hereby declare that the information provided in this form is true and accurate to the best of my knowledge and that I am authorized to register this institution on behalf of the college/institute.&quot;
                  </p>
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={consentTruth}
                      onChange={(e) => setConsentTruth(e.target.checked)}
                      className="h-4 w-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                    />
                    <span className="text-xs font-extrabold text-gray-800">I Agree</span>
                  </label>
                  {validationErrors.consentTruth && <p className="text-[10px] text-red-500 font-bold mt-1">{validationErrors.consentTruth}</p>}
                </div>

                {/* Profile Display Permission */}
                <div className={`p-5 rounded-2xl border transition-all ${consentDisplay ? "border-green-300 bg-green-50/20" : "border-slate-150"}`}>
                  <p className="text-xs font-bold text-gray-700 leading-relaxed mb-4">
                    &quot;I authorize SevaSaarthi to display my institution&apos;s approved profile information, description, and publicly shared contact details on the platform for collaboration with NGOs.&quot;
                  </p>
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={consentDisplay}
                      onChange={(e) => setConsentDisplay(e.target.checked)}
                      className="h-4 w-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                    />
                    <span className="text-xs font-extrabold text-gray-800">Yes, I Authorize</span>
                  </label>
                  {validationErrors.consentDisplay && <p className="text-[10px] text-red-500 font-bold mt-1">{validationErrors.consentDisplay}</p>}
                </div>

                {/* Permission for NGOs to Contact */}
                <div className={`p-5 rounded-2xl border transition-all ${consentContact ? "border-green-300 bg-green-50/20" : "border-slate-150"}`}>
                  <p className="text-xs font-bold text-gray-700 leading-relaxed mb-4">
                    &quot;I authorize verified NGOs to contact the designated College Representative regarding collaboration opportunities through the SevaSaarthi platform or the approved communication channels.&quot;
                  </p>
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={consentContact}
                      onChange={(e) => setConsentContact(e.target.checked)}
                      className="h-4 w-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                    />
                    <span className="text-xs font-extrabold text-gray-800">Yes, I Authorize</span>
                  </label>
                  {validationErrors.consentContact && <p className="text-[10px] text-red-500 font-bold mt-1">{validationErrors.consentContact}</p>}
                </div>

                {/* Privacy Acknowledgement */}
                <div className={`p-5 rounded-2xl border transition-all ${consentPrivacy ? "border-green-300 bg-green-50/20" : "border-slate-150"}`}>
                  <p className="text-xs font-bold text-gray-700 leading-relaxed mb-4">
                    &quot;I understand that confidential documents submitted for verification purposes will not be publicly displayed without explicit permission.&quot;
                  </p>
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={consentPrivacy}
                      onChange={(e) => setConsentPrivacy(e.target.checked)}
                      className="h-4 w-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                    />
                    <span className="text-xs font-extrabold text-gray-800">Yes, I Understand</span>
                  </label>
                  {validationErrors.consentPrivacy && <p className="text-[10px] text-red-500 font-bold mt-1">{validationErrors.consentPrivacy}</p>}
                </div>

              </div>
            </div>
          )}

          {/* Bottom Actions Area */}
          <div className="border-t border-slate-100 mt-auto pt-6 flex justify-between gap-4">
            <div>
              {step > 1 && (
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="px-5 py-3 border border-slate-200 text-gray-700 font-bold rounded-xl hover:bg-slate-50 transition flex items-center gap-1.5 cursor-pointer text-xs md:text-sm select-none"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </button>
              )}
            </div>

            <div>
              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleContinue}
                  className="px-6 py-3 bg-[#15803D] hover:bg-[#116932] text-white font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer text-xs md:text-sm select-none shadow-sm"
                >
                  Continue <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-3 bg-[#15803D] hover:bg-[#116932] disabled:bg-green-700/60 disabled:pointer-events-none text-white font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer text-xs md:text-sm select-none shadow-sm disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
                    </>
                  ) : (
                    "Submit Registration"
                  )}
                </button>
              )}
            </div>
          </div>

        </form>

        {/* Right Column: Sidebar */}
        <aside className="w-full lg:w-1/4 space-y-6 shrink-0 z-10">
          
          {/* Why Join Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_15px_40px_rgba(0,0,0,0.02)]">
            <h3 className="text-sm font-extrabold text-[#15803D] flex items-center gap-2 uppercase tracking-wider mb-4 border-b border-green-50 pb-3">
              Why Join SevaSaarthi?
            </h3>
            <ul className="space-y-4">
              {[
                { title: "Collaborate with NGOs", desc: "Partner with verified NGOs on community projects." },
                { title: "Real-World Projects", desc: "Access community problem statements for students." },
                { title: "Support CEP", desc: "Drive structured Community Engagement Programmes." },
                { title: "Interdisciplinary Innovation", desc: "Encourage cross-departmental student participation." },
                { title: "Social Impact", desc: "Elevate your institution's NIRF & NAAC social contributions." },
              ].map((item, idx) => (
                <li key={idx} className="flex gap-3">
                  <div className="h-5 w-5 rounded-full bg-green-50 border border-green-200/50 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="h-3 w-3 text-green-700 stroke-[3px]" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 leading-snug">{item.title}</h4>
                    <p className="text-[10px] text-gray-400 font-medium leading-normal mt-0.5">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Need Help Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_15px_40px_rgba(0,0,0,0.02)]">
            <h3 className="text-sm font-extrabold text-gray-800 flex items-center gap-2 uppercase tracking-wider mb-3">
              Need Help?
            </h3>
            <p className="text-[11px] text-gray-400 font-medium leading-relaxed mb-4">
              If you have any questions or require assistance during institutional onboarding, our team is ready to help.
            </p>
            <a
              href="mailto:info@sevasaarthi.in"
              className="mt-4 inline-block w-full rounded-xl border border-green-200 bg-white px-6 py-3 text-center font-bold text-green-700 shadow-sm transition-all hover:bg-green-50"
            >
              info@sevasaarthi.in
            </a>
          </div>

        </aside>
      </section>
    </div>
  );
}
