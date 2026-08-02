"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getCachedCollegeProfileSync, colleges as collegeApi } from "@/lib/api";
import {
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  Mail,
  GraduationCap,
  ShieldCheck,
  Users,
  BookOpen,
  Layers,
  FileText,
  Globe,
  Pencil,
  Check,
  X,
  Camera,
  BookMarked,
  Phone,
} from "lucide-react";
import { SocialCircle } from "@/components/SocialIcons";

// ── Initials logo helper ───────────────────────────────────────────────────

function CollegeInitials({ name }: { name: string }) {
  const initials =
    (name || "")
      .split(" ")
      .filter((w) => w.length > 2)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() ||
    (name || "").slice(0, 2).toUpperCase() ||
    "CO";
  return (
    <div className="h-full w-full flex items-center justify-center bg-blue-50 text-blue-700 font-extrabold text-2xl select-none">
      {initials}
    </div>
  );
}

// ── Detail row helper matching College Home Page ───────────────────────────

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  if (!value) return null;
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</span>
      <div>{value}</div>
    </div>
  );
}

export default function CollegeProfilePage() {
  const cached = getCachedCollegeProfileSync()?.data;
  const cExtra = (cached?.extraFields as any) || {};

  const [activeTab, setActiveTab] = useState<"about" | "departments">("about");
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState("");

  // Profile states matching College Home Page
  const [profileName, setProfileName] = useState(cached?.name || "Pune College of Engineering");
  const [profileCollegeType, setProfileCollegeType] = useState(cExtra.collegeType || "Government Autonomous");
  const [profileAffiliatedUniv, setProfileAffiliatedUniv] = useState(cached?.affiliatedUniversity || cExtra.affiliatedUniversity || "Savitribai Phule Pune University");
  const [profileEstYear, setProfileEstYear] = useState(cExtra.estYear || "1854");
  const [profileNaacGrade, setProfileNaacGrade] = useState(cExtra.naacGrade || "A+");
  const [profileNirfRanking, setProfileNirfRanking] = useState(cExtra.nirfRanking || "45");
  const [profileRegNo, setProfileRegNo] = useState(cExtra.registrationNumber || "COEP/AUT/1854/01");
  const [profileAbout1, setProfileAbout1] = useState(
    cExtra.about1 || cExtra.description || "Pune College of Engineering (COEP) is a premier autonomous engineering institute located in Pune, Maharashtra, India. Established in 1854, it is the third oldest engineering college in Asia, holding a rich heritage of technological excellence."
  );
  const [profileAbout2, setProfileAbout2] = useState(
    cExtra.about2 || "Our students actively participate in social innovation projects, rural development initiatives, and community service clubs, aligning engineering knowledge with social impact to serve underprivileged communities."
  );
  const [profileFocusAreas, setProfileFocusAreas] = useState<string[]>(
    cExtra.focusAreas || ["Technology Transfer", "Rural Development", "Skill Training", "Sustainable Tech"]
  );
  const [profileBeneficiaries, setProfileBeneficiaries] = useState(
    cExtra.beneficiaries || "Engineering Students, Rural Artisans, Local Communities, Environment"
  );
  const [profileAddress, setProfileAddress] = useState(cExtra.address || "Wellesley Road, Shivaji Nagar, Pune, Maharashtra - 411005");
  const [profileEmail, setProfileEmail] = useState(cExtra.email || "director@coep.ac.in");
  const [profilePhone, setProfilePhone] = useState(cExtra.phone || "+91 20 2550 7000");
  const [profileWebsite, setProfileWebsite] = useState(cExtra.website || "www.coep.org.in");
  const [profileLogoUrl, setProfileLogoUrl] = useState(cExtra.logoUrl || "");

  // Registration & Rep details
  const [profileRepName, setProfileRepName] = useState(cExtra.repName || "Dr. B. B. Ahuja");
  const [profileDesignation, setProfileDesignation] = useState(cExtra.designation || "Director");
  const [profileMobileNumber, setProfileMobileNumber] = useState(cExtra.mobileNumber || "+91 98220 12345");
  const [profileRepEmail, setProfileRepEmail] = useState(cExtra.repEmail || "director@coep.ac.in");
  const [profileOfficeAddress, setProfileOfficeAddress] = useState(cExtra.officeAddress || "Wellesley Road, Shivaji Nagar");
  const [profileCity, setProfileCity] = useState(cExtra.city || "Pune");
  const [profileState, setProfileState] = useState(cExtra.state || "Maharashtra");
  const [profilePinCode, setProfilePinCode] = useState(cExtra.pinCode || "411005");
  const [profilePan, setProfilePan] = useState(cExtra.pan || "AAATC8876F");
  const [profile12A, setProfile12A] = useState(cExtra.reg12A || "COEP12AEE20216");
  const [profile80G, setProfile80G] = useState(cExtra.reg80G || "COEP80GEF20216");
  const [profileFcra, setProfileFcra] = useState(cExtra.fcra || "987654321");
  const [profileSimultaneousCollab, setProfileSimultaneousCollab] = useState(cExtra.simultaneousCollab || "Yes (Up to 5 projects)");
  const [profileInterdisciplinaryCollab, setProfileInterdisciplinaryCollab] = useState(cExtra.interdisciplinaryCollab || "Encouraged & Active");

  // Social Links
  const [profileFacebook, setProfileFacebook] = useState(cExtra.facebook || "");
  const [profileInstagram, setProfileInstagram] = useState(cExtra.instagram || "");
  const [profileLinkedin, setProfileLinkedin] = useState(cExtra.linkedin || "");
  const [profileTwitter, setProfileTwitter] = useState(cExtra.twitter || "");
  const [profileYoutube, setProfileYoutube] = useState(cExtra.youtube || "");

  // Departments
  const [profileDepartments, setProfileDepartments] = useState<string[]>(
    cExtra.departments || ["Computer Engineering", "Mechanical Engineering", "Civil Engineering", "Electrical Engineering", "Electronics & Telecom", "Metallurgy"]
  );

  const loadProfile = () => {
    collegeApi
      .getProfile()
      .then((res: any) => {
        const colData = res.data;
        if (colData.name) setProfileName(colData.name);
        if (colData.affiliatedUniversity) setProfileAffiliatedUniv(colData.affiliatedUniversity);
        const extra = colData.extraFields || {};
        if (extra.collegeType) setProfileCollegeType(extra.collegeType);
        if (extra.estYear) setProfileEstYear(extra.estYear);
        if (extra.naacGrade) setProfileNaacGrade(extra.naacGrade);
        if (extra.nirfRanking) setProfileNirfRanking(extra.nirfRanking);
        if (extra.registrationNumber) setProfileRegNo(extra.registrationNumber);
        if (extra.about1 || extra.description) setProfileAbout1(extra.about1 || extra.description);
        if (extra.about2) setProfileAbout2(extra.about2);
        if (extra.phone) setProfilePhone(extra.phone);
        if (extra.email) setProfileEmail(extra.email);
        if (extra.website) setProfileWebsite(extra.website);
        if (extra.address) setProfileAddress(extra.address);
        if (extra.repName) setProfileRepName(extra.repName);
        if (extra.designation) setProfileDesignation(extra.designation);
        if (extra.mobileNumber) setProfileMobileNumber(extra.mobileNumber);
        if (extra.repEmail) setProfileRepEmail(extra.repEmail);
        if (extra.officeAddress) setProfileOfficeAddress(extra.officeAddress);
        if (extra.city) setProfileCity(extra.city);
        if (extra.state) setProfileState(extra.state);
        if (extra.pinCode) setProfilePinCode(extra.pinCode);
        if (extra.pan) setProfilePan(extra.pan);
        if (extra.reg12A) setProfile12A(extra.reg12A);
        if (extra.reg80G) setProfile80G(extra.reg80G);
        if (extra.fcra) setProfileFcra(extra.fcra);
        if (extra.focusAreas) setProfileFocusAreas(extra.focusAreas);
        if (extra.beneficiaries) setProfileBeneficiaries(extra.beneficiaries);
        if (extra.simultaneousCollab) setProfileSimultaneousCollab(extra.simultaneousCollab);
        if (extra.interdisciplinaryCollab) setProfileInterdisciplinaryCollab(extra.interdisciplinaryCollab);
        if (extra.logoUrl) setProfileLogoUrl(extra.logoUrl);
        if (extra.facebook) setProfileFacebook(extra.facebook);
        if (extra.instagram) setProfileInstagram(extra.instagram);
        if (extra.linkedin) setProfileLinkedin(extra.linkedin);
        if (extra.twitter) setProfileTwitter(extra.twitter);
        if (extra.youtube) setProfileYoutube(extra.youtube);
        if (extra.departments) setProfileDepartments(extra.departments);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSaveField = (fieldName: string, value: any) => {
    const newFocusAreas =
      fieldName === "focusAreas"
        ? typeof value === "string"
          ? value.split(",").map((s) => s.trim()).filter(Boolean)
          : value
        : profileFocusAreas;

    const newDepartments =
      fieldName === "departments"
        ? typeof value === "string"
          ? value.split(",").map((s) => s.trim()).filter(Boolean)
          : value
        : profileDepartments;

    const payload: any = {
      name: fieldName === "name" ? value : profileName,
      collegeType: fieldName === "collegeType" ? value : profileCollegeType,
      affiliatedUniversity: fieldName === "affiliatedUniversity" ? value : profileAffiliatedUniv,
      estYear: fieldName === "estYear" ? value : profileEstYear,
      naacGrade: fieldName === "naacGrade" ? value : profileNaacGrade,
      nirfRanking: fieldName === "nirfRanking" ? value : profileNirfRanking,
      registrationNumber: fieldName === "registrationNumber" ? value : profileRegNo,
      description: fieldName === "about1" ? value : profileAbout1,
      about1: fieldName === "about1" ? value : profileAbout1,
      about2: fieldName === "about2" ? value : profileAbout2,
      phone: fieldName === "phone" ? value : profilePhone,
      email: fieldName === "email" ? value : profileEmail,
      website: fieldName === "website" ? value : profileWebsite,
      address: fieldName === "address" ? value : profileAddress,
      repName: fieldName === "repName" ? value : profileRepName,
      designation: fieldName === "designation" ? value : profileDesignation,
      mobileNumber: fieldName === "mobileNumber" ? value : profileMobileNumber,
      repEmail: fieldName === "repEmail" ? value : profileRepEmail,
      officeAddress: fieldName === "officeAddress" ? value : profileOfficeAddress,
      city: fieldName === "city" ? value : profileCity,
      state: fieldName === "state" ? value : profileState,
      pinCode: fieldName === "pinCode" ? value : profilePinCode,
      pan: fieldName === "pan" ? value : profilePan,
      reg12A: fieldName === "reg12A" ? value : profile12A,
      reg80G: fieldName === "reg80G" ? value : profile80G,
      fcra: fieldName === "fcra" ? value : profileFcra,
      focusAreas: newFocusAreas,
      beneficiaries: fieldName === "beneficiaries" ? value : profileBeneficiaries,
      simultaneousCollab: fieldName === "simultaneousCollab" ? value : profileSimultaneousCollab,
      interdisciplinaryCollab: fieldName === "interdisciplinaryCollab" ? value : profileInterdisciplinaryCollab,
      logoUrl: fieldName === "logoUrl" ? value : profileLogoUrl,
      facebook: fieldName === "facebook" ? value : profileFacebook,
      instagram: fieldName === "instagram" ? value : profileInstagram,
      linkedin: fieldName === "linkedin" ? value : profileLinkedin,
      twitter: fieldName === "twitter" ? value : profileTwitter,
      youtube: fieldName === "youtube" ? value : profileYoutube,
      departments: newDepartments,
    };

    // Immediate state updates
    if (fieldName === "name") setProfileName(value);
    else if (fieldName === "collegeType") setProfileCollegeType(value);
    else if (fieldName === "affiliatedUniversity") setProfileAffiliatedUniv(value);
    else if (fieldName === "estYear") setProfileEstYear(value);
    else if (fieldName === "naacGrade") setProfileNaacGrade(value);
    else if (fieldName === "nirfRanking") setProfileNirfRanking(value);
    else if (fieldName === "registrationNumber") setProfileRegNo(value);
    else if (fieldName === "about1") setProfileAbout1(value);
    else if (fieldName === "about2") setProfileAbout2(value);
    else if (fieldName === "phone") setProfilePhone(value);
    else if (fieldName === "email") setProfileEmail(value);
    else if (fieldName === "website") setProfileWebsite(value);
    else if (fieldName === "address") setProfileAddress(value);
    else if (fieldName === "repName") setProfileRepName(value);
    else if (fieldName === "designation") setProfileDesignation(value);
    else if (fieldName === "mobileNumber") setProfileMobileNumber(value);
    else if (fieldName === "repEmail") setProfileRepEmail(value);
    else if (fieldName === "officeAddress") setProfileOfficeAddress(value);
    else if (fieldName === "city") setProfileCity(value);
    else if (fieldName === "state") setProfileState(value);
    else if (fieldName === "pinCode") setProfilePinCode(value);
    else if (fieldName === "pan") setProfilePan(value);
    else if (fieldName === "reg12A") setProfile12A(value);
    else if (fieldName === "reg80G") setProfile80G(value);
    else if (fieldName === "fcra") setProfileFcra(value);
    else if (fieldName === "focusAreas") setProfileFocusAreas(newFocusAreas);
    else if (fieldName === "beneficiaries") setProfileBeneficiaries(value);
    else if (fieldName === "simultaneousCollab") setProfileSimultaneousCollab(value);
    else if (fieldName === "interdisciplinaryCollab") setProfileInterdisciplinaryCollab(value);
    else if (fieldName === "logoUrl") setProfileLogoUrl(value);
    else if (fieldName === "facebook") setProfileFacebook(value);
    else if (fieldName === "instagram") setProfileInstagram(value);
    else if (fieldName === "linkedin") setProfileLinkedin(value);
    else if (fieldName === "twitter") setProfileTwitter(value);
    else if (fieldName === "youtube") setProfileYoutube(value);
    else if (fieldName === "departments") setProfileDepartments(newDepartments);

    setEditingField(null);

    import("@/lib/api").then(({ colleges }) => {
      colleges.updateProfile(payload).catch((err: any) => {
        alert(err.message || "Failed to update profile details.");
      });
    });
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      import("@/lib/api").then(({ auth }) => {
        auth
          .uploadProfileImage(file)
          .then((res) => {
            if (res.success && res.profileImage) {
              setProfileLogoUrl(res.profileImage);
              handleSaveField("logoUrl", res.profileImage);
            }
          })
          .catch((err) => {
            alert("Failed to upload image: " + err.message);
          });
      });
    }
  };

  const renderInlineEdit = (
    fieldKey: string,
    currentValue: string,
    className: string = "text-sm font-semibold text-slate-800",
    isTextArea: boolean = false,
    placeholder: string = "Click pencil to edit"
  ) => {
    const isEditing = editingField === fieldKey;
    if (isEditing) {
      return (
        <div className="flex items-center gap-2 w-full min-w-0 mt-1" onClick={(e) => e.stopPropagation()}>
          {isTextArea ? (
            <textarea
              rows={3}
              value={editingValue}
              onChange={(e) => setEditingValue(e.target.value)}
              className="flex-grow min-w-0 text-sm py-2 px-3 border border-blue-400 focus:border-blue-600 focus:outline-none rounded-xl bg-white text-slate-800 font-medium resize-none"
              autoFocus
            />
          ) : (
            <input
              type="text"
              value={editingValue}
              onChange={(e) => setEditingValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSaveField(fieldKey, editingValue);
                if (e.key === "Escape") setEditingField(null);
              }}
              className="flex-grow min-w-0 text-sm py-1.5 px-3 border border-blue-400 focus:border-blue-600 focus:outline-none rounded-xl bg-white text-slate-800 font-semibold"
              autoFocus
            />
          )}
          <button
            onClick={() => handleSaveField(fieldKey, editingValue)}
            className="p-1.5 text-blue-700 hover:bg-blue-50 rounded-lg shrink-0 cursor-pointer"
            title="Save"
          >
            <Check className="h-4 w-4" />
          </button>
          <button
            onClick={() => setEditingField(null)}
            className="p-1.5 text-slate-400 hover:bg-slate-50 rounded-lg shrink-0 cursor-pointer"
            title="Cancel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      );
    }

    return (
      <div
        className="flex items-center gap-2 group/edit cursor-pointer inline-flex max-w-full min-w-0"
        onClick={() => {
          setEditingField(fieldKey);
          setEditingValue(currentValue);
        }}
      >
        <span className={`${className} ${!currentValue ? "text-slate-400 italic font-normal" : ""} truncate`}>
          {currentValue || placeholder}
        </span>
        <button
          className="opacity-0 group-hover/edit:opacity-100 p-0.5 text-slate-400 hover:text-slate-700 rounded transition cursor-pointer shrink-0"
          title="Edit"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  };

  return (
    <div className="bg-[#f8f9fa] font-sans text-slate-800 flex-1 w-full h-full pb-16">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-16">
        {/* Breadcrumbs matching College Home Page */}
        <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-400 mb-3.5 select-none">
          <Link href="/" className="hover:text-blue-600 transition-colors flex items-center gap-1">
            <span>Home</span>
          </Link>
          <span className="text-slate-300">&gt;</span>
          <span className="text-slate-600 font-semibold truncate max-w-[280px]">Profile Settings</span>
        </div>

        {/* Outer Card matching College Home Page */}
        <div className="w-full bg-white rounded-2xl border border-slate-200/70 shadow-2xs overflow-hidden">
          {/* Header Block with Logo & Profile Info */}
          <div className="px-6 sm:px-8 pt-6 pb-0">
            {/* Circular Logo Avatar with Camera Upload */}
            <div className="mb-4">
              <div
                onClick={() => document.getElementById("college-avatar-upload")?.click()}
                className="h-[90px] w-[90px] rounded-full border-[3px] border-slate-100 shadow-sm flex items-center justify-center bg-white overflow-hidden shrink-0 relative group cursor-pointer"
                title="Click to upload new logo"
              >
                {profileLogoUrl ? (
                  <img src={profileLogoUrl} alt={profileName} className="h-full w-full object-cover group-hover:opacity-75 transition" />
                ) : (
                  <CollegeInitials name={profileName} />
                )}
                <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition gap-0.5 text-center">
                  <Camera className="h-4 w-4 text-white" />
                  <span className="text-[9px] font-extrabold uppercase tracking-wider">Change</span>
                </div>
              </div>
              <input type="file" id="college-avatar-upload" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </div>

            {/* Name + Badges + Action Buttons Row */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  {renderInlineEdit("name", profileName, "text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight")}
                  <span className="inline-flex items-center justify-center text-blue-600" title="Verified College">
                    <CheckCircle2 className="h-5.5 w-5.5 fill-blue-600 text-white" />
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 text-xs mt-2">
                  <span className="px-2.5 py-0.5 rounded-md font-semibold bg-blue-50 text-blue-700 border border-blue-100/60">
                    {renderInlineEdit("collegeType", profileCollegeType, "text-xs font-semibold text-blue-700", false, "Add Institution Type")}
                  </span>
                  <span className="flex items-center gap-1 font-medium text-slate-500">
                    <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
                    {renderInlineEdit("affiliatedUniversity", profileAffiliatedUniv, "font-medium text-slate-500 text-xs", false, "Add Affiliated University")}
                  </span>
                  <span className="flex items-center gap-1 font-medium text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    Est. {renderInlineEdit("estYear", profileEstYear, "font-medium text-slate-500 text-xs", false, "Est. Year")}
                  </span>
                </div>
              </div>

              {/* Action Buttons matching College Home Page */}
              <div className="flex items-center gap-2.5 shrink-0 pt-1 md:pt-0">
                {profileWebsite && (
                  <a
                    href={profileWebsite.startsWith("http") ? profileWebsite : `https://${profileWebsite}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-lg border border-blue-600/80 text-blue-600 hover:bg-blue-50 text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-2xs"
                  >
                    Visit Website
                  </a>
                )}
              </div>
            </div>

            {/* Tabs Header */}
            <div className="flex items-center gap-7 border-b border-slate-100">
              <button
                className={`pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                  activeTab === "about" ? "border-[#2563eb] text-[#2563eb]" : "border-transparent text-slate-500 hover:text-slate-700"
                }`}
                onClick={() => setActiveTab("about")}
              >
                About
              </button>
              <button
                className={`pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                  activeTab === "departments" ? "border-[#2563eb] text-[#2563eb]" : "border-transparent text-slate-500 hover:text-slate-700"
                }`}
                onClick={() => setActiveTab("departments")}
              >
                Departments ({profileDepartments.length})
              </button>
            </div>
          </div>

          {/* Tab Content Body */}
          <div className="p-6 sm:p-8 bg-white">
            {activeTab === "about" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10">
                {/* Left Column: About description, Focus areas, Beneficiaries */}
                <div className="lg:col-span-7 space-y-6">
                  {/* About Text */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4.5 w-4.5 text-blue-600" />
                        <h3 className="text-sm font-bold text-slate-900">About Us</h3>
                      </div>
                    </div>
                    <div className="pl-6 space-y-3">
                      {renderInlineEdit("about1", profileAbout1, "text-[13.5px] sm:text-[14px] text-slate-600 font-normal leading-relaxed block", true, "Add primary about details...")}
                      {renderInlineEdit("about2", profileAbout2, "text-[13.5px] sm:text-[14px] text-slate-600 font-normal leading-relaxed block", true, "Add secondary description details...")}
                    </div>
                  </div>

                  {/* Focus / Research Areas */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2">
                        <BookMarked className="h-4.5 w-4.5 text-blue-600" />
                        <h3 className="text-sm font-bold text-slate-900">Focus / Research Areas</h3>
                      </div>
                      {editingField !== "focusAreas" && (
                        <button
                          onClick={() => {
                            setEditingField("focusAreas");
                            setEditingValue(profileFocusAreas.join(", "));
                          }}
                          className="p-1 text-slate-400 hover:text-slate-700 rounded transition cursor-pointer"
                          title="Edit Focus Areas"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="pl-6">
                      {editingField === "focusAreas" ? (
                        <div className="flex items-center gap-2 w-full mt-1">
                          <input
                            type="text"
                            value={editingValue}
                            onChange={(e) => setEditingValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleSaveField("focusAreas", editingValue);
                              if (e.key === "Escape") setEditingField(null);
                            }}
                            className="flex-grow text-xs py-1.5 px-3 border border-blue-300 focus:border-blue-700 focus:outline-none rounded-xl bg-white text-slate-800 font-semibold"
                            autoFocus
                            placeholder="Comma-separated areas"
                          />
                          <button onClick={() => handleSaveField("focusAreas", editingValue)} className="p-1 text-blue-700 hover:bg-blue-50 rounded cursor-pointer">
                            <Check className="h-4 w-4" />
                          </button>
                          <button onClick={() => setEditingField(null)} className="p-1 text-slate-400 hover:bg-slate-50 rounded cursor-pointer">
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {profileFocusAreas.length === 0 ? (
                            <span className="text-xs text-slate-400 italic">No focus areas added. Click pencil to add.</span>
                          ) : (
                            profileFocusAreas.map((area, idx) => (
                              <span key={idx} className="px-3 py-1 bg-blue-50/70 border border-blue-100 text-blue-800 rounded-lg text-xs font-medium">
                                {area}
                              </span>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Beneficiaries */}
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <Users className="h-4.5 w-4.5 text-blue-600" />
                      <h3 className="text-sm font-bold text-slate-900">Target Beneficiaries</h3>
                    </div>
                    <div className="pl-6">
                      {renderInlineEdit("beneficiaries", profileBeneficiaries, "text-[13.5px] text-slate-600 font-normal leading-relaxed block", false, "Add target beneficiaries...")}
                    </div>
                  </div>
                </div>

                {/* Right Column: Organization Details Card matching College Home Page */}
                <div className="lg:col-span-5">
                  <div className="bg-[#fafafa]/90 border border-slate-200/60 rounded-xl p-5 sm:p-6 shadow-2xs">
                    <h3 className="text-sm font-bold text-slate-900 mb-4">Organization Details</h3>

                    <div className="space-y-3.5 text-xs sm:text-[13px]">
                      {/* Established */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-slate-500 font-medium">
                          <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>Established</span>
                        </div>
                        <span className="font-semibold text-slate-900">
                          {renderInlineEdit("estYear", profileEstYear, "font-semibold text-slate-900", false, "Add Year")}
                        </span>
                      </div>

                      {/* Registration No. */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-slate-500 font-medium">
                          <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>Registration No.</span>
                        </div>
                        <span className="font-semibold text-slate-900 uppercase">
                          {renderInlineEdit("registrationNumber", profileRegNo, "font-semibold text-slate-900 uppercase", false, "Add Reg No.")}
                        </span>
                      </div>

                      {/* NAAC Grade */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-slate-500 font-medium">
                          <ShieldCheck className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>NAAC Grade</span>
                        </div>
                        <span className="font-semibold text-slate-900">
                          {renderInlineEdit("naacGrade", profileNaacGrade, "font-semibold text-slate-900", false, "Add Grade")}
                        </span>
                      </div>

                      {/* NIRF Rank */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-slate-500 font-medium">
                          <GraduationCap className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>NIRF Rank</span>
                        </div>
                        <span className="font-semibold text-slate-900">
                          {renderInlineEdit("nirfRanking", profileNirfRanking, "font-semibold text-slate-900", false, "Add Rank")}
                        </span>
                      </div>

                      {/* Address */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2 text-slate-500 font-medium shrink-0">
                          <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                          <span>Address</span>
                        </div>
                        <span className="font-semibold text-slate-900 text-right leading-snug max-w-[210px]">
                          {renderInlineEdit("address", profileAddress, "font-semibold text-slate-900 text-right leading-snug", false, "Add Address")}
                        </span>
                      </div>

                      {/* Email */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-slate-500 font-medium">
                          <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>Email</span>
                        </div>
                        <span className="font-semibold text-slate-900">
                          {renderInlineEdit("email", profileEmail, "font-semibold text-slate-900", false, "Add Email")}
                        </span>
                      </div>

                      {/* Phone */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-slate-500 font-medium">
                          <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>Phone</span>
                        </div>
                        <span className="font-semibold text-slate-900">
                          {renderInlineEdit("phone", profilePhone, "font-semibold text-slate-900", false, "Add Phone")}
                        </span>
                      </div>

                      {/* Social Links */}
                      <div className="pt-1.5 border-t border-slate-200/50">
                        <div className="flex items-center gap-2 text-slate-500 font-medium mb-2.5 mt-1">
                          <Globe className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>Social Links</span>
                        </div>

                        <div className="space-y-2.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <SocialCircle platform="linkedin" href={profileLinkedin || "https://linkedin.com"} size="sm" />
                            <div className="flex-1 min-w-0">
                              {renderInlineEdit("linkedin", profileLinkedin, "text-xs font-semibold text-slate-700 truncate block max-w-[170px] sm:max-w-[190px]", false, "Add LinkedIn URL")}
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 min-w-0">
                            <SocialCircle platform="instagram" href={profileInstagram || "https://instagram.com"} size="sm" />
                            <div className="flex-1 min-w-0">
                              {renderInlineEdit("instagram", profileInstagram, "text-xs font-semibold text-slate-700 truncate block max-w-[170px] sm:max-w-[190px]", false, "Add Instagram URL")}
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 min-w-0">
                            <SocialCircle platform="twitter" href={profileTwitter || "https://x.com"} size="sm" />
                            <div className="flex-1 min-w-0">
                              {renderInlineEdit("twitter", profileTwitter, "text-xs font-semibold text-slate-700 truncate block max-w-[170px] sm:max-w-[190px]", false, "Add Twitter URL")}
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 min-w-0">
                            <SocialCircle platform="facebook" href={profileFacebook || "https://facebook.com"} size="sm" />
                            <div className="flex-1 min-w-0">
                              {renderInlineEdit("facebook", profileFacebook, "text-xs font-semibold text-slate-700 truncate block max-w-[170px] sm:max-w-[190px]", false, "Add Facebook URL")}
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 min-w-0">
                            <SocialCircle platform="youtube" href={profileYoutube || "https://youtube.com"} size="sm" />
                            <div className="flex-1 min-w-0">
                              {renderInlineEdit("youtube", profileYoutube, "text-xs font-semibold text-slate-700 truncate block max-w-[170px] sm:max-w-[190px]", false, "Add YouTube URL")}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Detailed Specifications / Registration Data Section - inside About tab */}
                <div className="col-span-full border-t border-slate-100 pt-6 mt-2">
                  <h3 className="text-sm font-extrabold text-slate-900 mb-5">Institution &amp; Registration Information</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-5 gap-x-8">
                    <DetailRow label="Name of College / Institute" value={renderInlineEdit("name", profileName, "text-[13.5px] font-semibold text-slate-800")} />
                    <DetailRow label="Type of Institution" value={renderInlineEdit("collegeType", profileCollegeType, "text-[13.5px] font-semibold text-slate-800")} />
                    <DetailRow label="Affiliated University" value={renderInlineEdit("affiliatedUniversity", profileAffiliatedUniv, "text-[13.5px] font-semibold text-slate-800")} />
                    <DetailRow label="Year of Establishment" value={renderInlineEdit("estYear", profileEstYear, "text-[13.5px] font-semibold text-slate-800")} />
                    <DetailRow label="NAAC Accreditation Grade" value={renderInlineEdit("naacGrade", profileNaacGrade, "text-[13.5px] font-semibold text-slate-800")} />
                    <DetailRow label="NIRF Ranking" value={renderInlineEdit("nirfRanking", profileNirfRanking, "text-[13.5px] font-semibold text-slate-800")} />
                    <DetailRow label="Official Website" value={renderInlineEdit("website", profileWebsite, "text-[13.5px] font-semibold text-blue-600")} />
                    <DetailRow label="Registration Number" value={renderInlineEdit("registrationNumber", profileRegNo, "text-[13.5px] font-semibold text-slate-800 uppercase")} />
                    <DetailRow label="Representative Name" value={renderInlineEdit("repName", profileRepName, "text-[13.5px] font-semibold text-slate-800")} />
                    <DetailRow label="Representative Contact" value={renderInlineEdit("mobileNumber", profileMobileNumber, "text-[13.5px] font-semibold text-slate-800")} />
                    <DetailRow label="Representative Email" value={renderInlineEdit("repEmail", profileRepEmail, "text-[13.5px] font-semibold text-slate-800")} />
                    <DetailRow label="Office Address" value={renderInlineEdit("officeAddress", profileOfficeAddress, "text-[13.5px] font-semibold text-slate-800")} />
                    <DetailRow label="PAN" value={renderInlineEdit("pan", profilePan, "text-[13.5px] font-semibold text-slate-800")} />
                    <DetailRow label="12A Registration" value={renderInlineEdit("reg12A", profile12A, "text-[13.5px] font-semibold text-slate-800")} />
                    <DetailRow label="80G Registration" value={renderInlineEdit("reg80G", profile80G, "text-[13.5px] font-semibold text-slate-800")} />
                    <DetailRow label="FCRA" value={renderInlineEdit("fcra", profileFcra, "text-[13.5px] font-semibold text-slate-800")} />
                    <DetailRow label="Beneficiaries" value={renderInlineEdit("beneficiaries", profileBeneficiaries, "text-[13.5px] font-semibold text-slate-800")} />
                    <DetailRow label="Simultaneous Collaborations" value={renderInlineEdit("simultaneousCollab", profileSimultaneousCollab, "text-[13.5px] font-semibold text-slate-800")} />
                    <DetailRow label="Interdisciplinary Projects" value={renderInlineEdit("interdisciplinaryCollab", profileInterdisciplinaryCollab, "text-[13.5px] font-semibold text-slate-800")} />
                  </div>
                </div>
              </div>
            )}

            {/* Departments Tab */}
            {activeTab === "departments" && (
              <div>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4.5 w-4.5 text-blue-600" />
                    <h3 className="text-sm font-bold text-slate-900">Departments ({profileDepartments.length})</h3>
                  </div>
                  {editingField !== "departments" && (
                    <button
                      onClick={() => {
                        setEditingField("departments");
                        setEditingValue(profileDepartments.join(", "));
                      }}
                      className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1"
                    >
                      <Pencil className="h-3 w-3" /> Edit Departments
                    </button>
                  )}
                </div>

                {editingField === "departments" ? (
                  <div className="flex items-center gap-2 w-full mb-4">
                    <input
                      type="text"
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveField("departments", editingValue);
                        if (e.key === "Escape") setEditingField(null);
                      }}
                      className="flex-grow text-xs py-2 px-3 border border-blue-300 focus:border-blue-700 focus:outline-none rounded-xl bg-white text-slate-800 font-semibold"
                      autoFocus
                      placeholder="Comma-separated departments (e.g. Computer Engineering, Mechanical, Civil)"
                    />
                    <button onClick={() => handleSaveField("departments", editingValue)} className="p-2 text-blue-700 hover:bg-blue-50 rounded-lg cursor-pointer">
                      <Check className="h-4 w-4" />
                    </button>
                    <button onClick={() => setEditingField(null)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg cursor-pointer">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : null}

                {profileDepartments.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {profileDepartments.map((dept, idx) => (
                      <div key={idx} className="flex items-center gap-3 px-4 py-3 bg-blue-50/70 border border-blue-100/80 text-blue-900 rounded-xl text-xs sm:text-sm font-bold shadow-2xs">
                        <Layers className="h-4 w-4 text-blue-600 shrink-0" />
                        <span>{dept}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">No departments listed. Click "Edit Departments" to add.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
