"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getCachedCollegeProfileSync, colleges as collegeApi } from "@/lib/api";
import {
  Home, Camera, CheckCircle2, MapPin, Calendar, Users, ShieldCheck,
  Building2, Phone, Mail, Globe, FileText, Pencil, Check, X,
} from "lucide-react";
import { SocialCircle } from "@/components/SocialIcons";

export default function CollegeProfilePage() {
  const cached = getCachedCollegeProfileSync()?.data;
  const cExtra = cached?.extraFields as any || {};

  const [editingField, setEditingField] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const [profileLogoUrl, setProfileLogoUrl] = useState(cExtra.logoUrl || "");

  // Profile state
  const [profileName, setProfileName] = useState(cached?.name || "Pune College of Engineering");
  const [profileLocation, setProfileLocation] = useState(cExtra.location || "Pune, Maharashtra, India");
  const [profileEst, setProfileEst] = useState(cExtra.estYear || "1854");
  const [profileType, setProfileType] = useState(cExtra.collegeType || "Government Autonomous");
  const [profileRegNo, setProfileRegNo] = useState(cExtra.registrationNumber || "COEP/AUT/1854/01");
  const [profileDesc, setProfileDesc] = useState(cExtra.description || "One of the oldest and most prestigious engineering institutions in India, committed to excellence in education, research, and community upliftment.");
  const [profileAbout1, setProfileAbout1] = useState(cExtra.about1 || "Pune College of Engineering (COEP) is a premier autonomous engineering institute located in Pune, Maharashtra, India. Established in 1854, it is the third oldest engineering college in Asia, holding a rich heritage of technological excellence.");
  const [profileAbout2, setProfileAbout2] = useState(cExtra.about2 || "Our students actively participate in social innovation projects, rural development initiatives, and community service clubs, aligning engineering knowledge with social impact to serve underprivileged communities.");
  const [profilePhone, setProfilePhone] = useState(cExtra.phone || "+91 20 2550 7000");
  const [profileEmail, setProfileEmail] = useState(cExtra.email || "director@coep.ac.in");
  const [profileWebsite, setProfileWebsite] = useState(cExtra.website || "www.coep.org.in");
  const [profileAddress, setProfileAddress] = useState(cExtra.address || "Wellesley Road, Shivaji Nagar, Pune, Maharashtra - 411005, India");
  const [profilePan, setProfilePan] = useState(cExtra.pan || "AAATC8876F");
  const [profile12A, setProfile12A] = useState(cExtra.reg12A || "COEP12AEE20216");
  const [profile80G, setProfile80G] = useState(cExtra.reg80G || "COEP80GEF20216");
  const [profileFcra, setProfileFcra] = useState(cExtra.fcra || "987654321");
  const [profileFocusAreas, setProfileFocusAreas] = useState(cExtra.focusAreas || ["Technology Transfer", "Rural Development", "Skill Training"]);
  const [profileBeneficiaries, setProfileBeneficiaries] = useState(cExtra.beneficiaries || "Engineering Students, Rural Artisans, Local Communities, Environment");

  // Social media
  const [profileFacebook, setProfileFacebook] = useState(cExtra.facebook || "");
  const [profileInstagram, setProfileInstagram] = useState(cExtra.instagram || "");
  const [profileLinkedin, setProfileLinkedin] = useState(cExtra.linkedin || "");
  const [profileTwitter, setProfileTwitter] = useState(cExtra.twitter || "");
  const [profileYoutube, setProfileYoutube] = useState(cExtra.youtube || "");

  useEffect(() => {
    collegeApi.getProfile()
      .then((res: any) => {
        const colData = res.data;
        setProfileName(colData.name || "");
        const extra = colData.extraFields || {};
        setProfileRegNo(extra.registrationNumber || "");
        setProfileDesc(extra.description || "");
        setProfileLocation(extra.location || "");
        setProfileEst(extra.estYear || "");
        setProfileType(extra.collegeType || "");
        setProfileAbout1(extra.about1 || "");
        setProfileAbout2(extra.about2 || "");
        setProfilePhone(extra.phone || "");
        setProfileEmail(extra.email || "");
        setProfileWebsite(extra.website || "");
        setProfileAddress(extra.address || "");
        setProfilePan(extra.pan || "");
        setProfile12A(extra.reg12A || "");
        setProfile80G(extra.reg80G || "");
        setProfileFcra(extra.fcra || "");
        setProfileFocusAreas(extra.focusAreas || []);
        setProfileBeneficiaries(extra.beneficiaries || "");
        setProfileLogoUrl(extra.logoUrl || "");
        setProfileFacebook(extra.facebook || "");
        setProfileInstagram(extra.instagram || "");
        setProfileLinkedin(extra.linkedin || "");
        setProfileTwitter(extra.twitter || "");
        setProfileYoutube(extra.youtube || "");
      })
      .catch(() => {});
  }, []);

  const handleSaveField = (fieldName: string, value: any) => {
    const payload: any = {
      name: fieldName === "name" ? value : profileName,
      description: fieldName === "description" ? value : profileDesc,
      location: fieldName === "location" ? value : profileLocation,
      estYear: fieldName === "estYear" ? value : profileEst,
      collegeType: fieldName === "ngoType" ? value : profileType,
      registrationNumber: fieldName === "registrationNumber" ? value : profileRegNo,
      about1: fieldName === "about1" ? value : profileAbout1,
      about2: fieldName === "about2" ? value : profileAbout2,
      phone: fieldName === "phone" ? value : profilePhone,
      email: fieldName === "email" ? value : profileEmail,
      website: fieldName === "website" ? value : profileWebsite,
      address: fieldName === "address" ? value : profileAddress,
      pan: fieldName === "pan" ? value : profilePan,
      reg12A: fieldName === "reg12A" ? value : profile12A,
      reg80G: fieldName === "reg80G" ? value : profile80G,
      fcra: fieldName === "fcra" ? value : profileFcra,
      focusAreas: fieldName === "focusAreas" ? (typeof value === "string" ? value.split(",").map((s: string) => s.trim()).filter(Boolean) : value) : profileFocusAreas,
      beneficiaries: fieldName === "beneficiaries" ? value : profileBeneficiaries,
      logoUrl: fieldName === "logoUrl" ? value : profileLogoUrl,
      facebook: fieldName === "facebook" ? value : profileFacebook,
      instagram: fieldName === "instagram" ? value : profileInstagram,
      linkedin: fieldName === "linkedin" ? value : profileLinkedin,
      twitter: fieldName === "twitter" ? value : profileTwitter,
      youtube: fieldName === "youtube" ? value : profileYoutube,
    };

    // Update local state immediately
    if (fieldName === "name") setProfileName(value);
    else if (fieldName === "description") setProfileDesc(value);
    else if (fieldName === "location") setProfileLocation(value);
    else if (fieldName === "estYear") setProfileEst(value);
    else if (fieldName === "ngoType") setProfileType(value);
    else if (fieldName === "registrationNumber") setProfileRegNo(value);
    else if (fieldName === "about1") setProfileAbout1(value);
    else if (fieldName === "about2") setProfileAbout2(value);
    else if (fieldName === "phone") setProfilePhone(value);
    else if (fieldName === "email") setProfileEmail(value);
    else if (fieldName === "website") setProfileWebsite(value);
    else if (fieldName === "address") setProfileAddress(value);
    else if (fieldName === "pan") setProfilePan(value);
    else if (fieldName === "reg12A") setProfile12A(value);
    else if (fieldName === "reg80G") setProfile80G(value);
    else if (fieldName === "fcra") setProfileFcra(value);
    else if (fieldName === "focusAreas") setProfileFocusAreas(typeof value === "string" ? value.split(",").map((s: string) => s.trim()).filter(Boolean) : value);
    else if (fieldName === "beneficiaries") setProfileBeneficiaries(value);
    else if (fieldName === "logoUrl") setProfileLogoUrl(value);
    else if (fieldName === "facebook") setProfileFacebook(value);
    else if (fieldName === "instagram") setProfileInstagram(value);
    else if (fieldName === "linkedin") setProfileLinkedin(value);
    else if (fieldName === "twitter") setProfileTwitter(value);
    else if (fieldName === "youtube") setProfileYoutube(value);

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
        auth.uploadProfileImage(file).then((res) => {
          if (res.success && res.profileImage) {
            setProfileLogoUrl(res.profileImage);
            handleSaveField("logoUrl", res.profileImage);
          }
        }).catch((err) => {
          alert("Failed to upload image: " + err.message);
        });
      });
    }
  };

  const renderInlineEdit = (
    fieldKey: string,
    currentValue: string,
    className: string = "text-sm font-bold text-slate-700",
    isTextArea: boolean = false,
    placeholder: string = "Click to add details"
  ) => {
    const isEditing = editingField === fieldKey;
    if (isEditing) {
      return (
        <div className="flex items-center gap-2 w-full min-w-0 mt-1" onClick={e => e.stopPropagation()}>
          {isTextArea ? (
            <textarea
              rows={3}
              value={editingValue}
              onChange={e => setEditingValue(e.target.value)}
              className="flex-grow min-w-0 text-sm py-2 px-3 border border-blue-300 focus:border-blue-700 focus:outline-none rounded-xl bg-white text-slate-800 font-semibold resize-none break-all"
              autoFocus
            />
          ) : (
            <input
              type="text"
              value={editingValue}
              onChange={e => setEditingValue(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter") handleSaveField(fieldKey, editingValue);
                if (e.key === "Escape") setEditingField(null);
              }}
              className="flex-grow min-w-0 text-sm py-1.5 px-3 border border-blue-300 focus:border-blue-700 focus:outline-none rounded-xl bg-white text-slate-800 font-semibold break-all"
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
      <div className="flex items-center gap-2 group/edit cursor-pointer w-full min-w-0" onClick={() => { setEditingField(fieldKey); setEditingValue(currentValue); }}>
        <span className={`${className} ${!currentValue ? "text-slate-400 italic" : ""} break-all`}>
          {currentValue || placeholder}
        </span>
        <button className="opacity-0 group-hover/edit:opacity-100 p-1 text-slate-400 hover:text-slate-700 rounded-lg transition cursor-pointer shrink-0" title="Edit">
          <Pencil className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-6 flex-grow animate-in fade-in duration-200">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-bold text-gray-400 select-none">
        <Link href="/" className="hover:text-blue-700 flex items-center gap-1 transition">
          <Home className="h-3.5 w-3.5" />
        </Link>
        <span className="text-gray-300">/</span>
        <span className="text-gray-500 uppercase tracking-wide">Profile</span>
      </div>

      {/* Profile Header Card */}
      <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm relative overflow-hidden flex flex-col md:flex-row items-center md:items-start gap-6">
        <div className="absolute right-0 bottom-0 top-0 w-1/2 pointer-events-none opacity-60 select-none hidden md:block">
          <div className="absolute right-0 bottom-0 h-full w-full bg-gradient-to-l from-blue-50/40 via-transparent to-transparent"></div>
        </div>

        {/* Avatar */}
        <div className="relative shrink-0 select-none">
          <div
            onClick={() => document.getElementById("college-avatar-upload")?.click()}
            className="h-32 w-32 rounded-full border-4 border-white shadow-md overflow-hidden bg-blue-50 flex items-center justify-center cursor-pointer group relative"
            title="Click to upload new logo"
          >
            <img
              src={profileLogoUrl || "/images-website/logo.png"}
              alt="Profile"
              className="w-full h-full object-cover group-hover:opacity-75 transition"
            />
            <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition gap-1 text-center">
              <Camera className="h-5 w-5 text-white" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Change Logo</span>
            </div>
          </div>
          <input type="file" id="college-avatar-upload" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
        </div>

        {/* Details */}
        <div className="flex-grow text-center md:text-left relative z-10 w-full">
          <div className="flex flex-col md:flex-row items-center gap-3 mb-2">
            {renderInlineEdit("name", profileName, "text-2xl font-extrabold text-gray-900")}
            <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200 select-none shrink-0">
              <CheckCircle2 className="h-3 w-3" /> Verified Institute
            </span>
          </div>
          {renderInlineEdit("description", profileDesc, "text-sm text-slate-500 font-semibold leading-relaxed max-w-xl", false, "Add description / tagline...")}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 select-none">
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0"><MapPin className="h-5 w-5 text-blue-700" /></div>
          <div className="leading-snug flex-grow min-w-0">
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Registered Location</span>
            {renderInlineEdit("location", profileLocation, "block text-sm font-extrabold text-gray-900 mt-0.5", false, "Add Location")}
          </div>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0"><Calendar className="h-5 w-5 text-blue-700" /></div>
          <div className="leading-snug flex-grow min-w-0">
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Established In</span>
            {renderInlineEdit("estYear", profileEst, "block text-sm font-extrabold text-gray-900 mt-0.5", false, "Add Year")}
          </div>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0"><Users className="h-5 w-5 text-blue-700" /></div>
          <div className="leading-snug flex-grow min-w-0">
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Institute Type</span>
            {renderInlineEdit("ngoType", profileType, "block text-sm font-extrabold text-gray-900 mt-0.5", false, "Add Institute Type")}
          </div>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0"><ShieldCheck className="h-5 w-5 text-blue-700" /></div>
          <div className="leading-snug flex-grow min-w-0">
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Registration No.</span>
            {renderInlineEdit("registrationNumber", profileRegNo, "block text-sm font-extrabold text-gray-900 mt-0.5", false, "Add Reg No.")}
          </div>
        </div>
      </div>

      {/* About + Contact */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col gap-5">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-50 select-none">
            <Building2 className="h-5 w-5 text-blue-700" />
            <h3 className="text-[17px] font-extrabold text-gray-900">About Us</h3>
          </div>
          <div className="space-y-4">
            {renderInlineEdit("about1", profileAbout1, "text-sm font-semibold text-slate-500 leading-relaxed", true, "Add details about your institution...")}
            {renderInlineEdit("about2", profileAbout2, "text-sm font-semibold text-slate-500 leading-relaxed", true, "Add secondary description details...")}
          </div>
        </div>
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col gap-5">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-50 select-none">
            <Phone className="h-5 w-5 text-blue-700" />
            <h3 className="text-[17px] font-extrabold text-gray-900">Contact Information</h3>
          </div>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3.5">
              <Phone className="h-4 w-4 text-gray-400 shrink-0" />
              {renderInlineEdit("phone", profilePhone, "text-sm font-bold text-slate-700", false, "Add Phone")}
            </div>
            <div className="flex items-center gap-3.5">
              <Mail className="h-4 w-4 text-gray-400 shrink-0" />
              {renderInlineEdit("email", profileEmail, "text-sm font-bold text-slate-700", false, "Add Email")}
            </div>
            <div className="flex items-center gap-3.5">
              <Globe className="h-4 w-4 text-gray-400 shrink-0" />
              {renderInlineEdit("website", profileWebsite, "text-sm font-bold text-blue-600", false, "Add Website")}
            </div>
            <div className="flex items-start gap-3.5">
              <MapPin className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
              {renderInlineEdit("address", profileAddress, "text-sm font-bold text-slate-700 leading-relaxed", false, "Add Address")}
            </div>
          </div>
        </div>
      </div>

      {/* Social Media */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col gap-5">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-50 select-none">
          <Globe className="h-5 w-5 text-blue-700" />
          <h3 className="text-[17px] font-extrabold text-gray-900">Social Media Links</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3 min-w-0 bg-slate-50/60 p-3.5 rounded-2xl border border-slate-100/80">
            <SocialCircle platform="linkedin" href="https://linkedin.com" size="sm" className="mt-0.5" />
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">LinkedIn</span>
              {renderInlineEdit("linkedin", profileLinkedin, "text-xs font-semibold text-slate-700 break-all leading-relaxed", false, "Add LinkedIn URL")}
            </div>
          </div>
          <div className="flex items-start gap-3 min-w-0 bg-slate-50/60 p-3.5 rounded-2xl border border-slate-100/80">
            <SocialCircle platform="instagram" href="https://instagram.com" size="sm" className="mt-0.5" />
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Instagram</span>
              {renderInlineEdit("instagram", profileInstagram, "text-xs font-semibold text-slate-700 break-all leading-relaxed", false, "Add Instagram URL")}
            </div>
          </div>
          <div className="flex items-start gap-3 min-w-0 bg-slate-50/60 p-3.5 rounded-2xl border border-slate-100/80">
            <SocialCircle platform="twitter" href="https://x.com" size="sm" className="mt-0.5" />
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Twitter / X</span>
              {renderInlineEdit("twitter", profileTwitter, "text-xs font-semibold text-slate-700 break-all leading-relaxed", false, "Add Twitter / X URL")}
            </div>
          </div>
          <div className="flex items-start gap-3 min-w-0 bg-slate-50/60 p-3.5 rounded-2xl border border-slate-100/80">
            <SocialCircle platform="facebook" href="https://facebook.com" size="sm" className="mt-0.5" />
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Facebook</span>
              {renderInlineEdit("facebook", profileFacebook, "text-xs font-semibold text-slate-700 break-all leading-relaxed", false, "Add Facebook URL")}
            </div>
          </div>
          <div className="flex items-start gap-3 min-w-0 bg-slate-50/60 p-3.5 rounded-2xl border border-slate-100/80">
            <SocialCircle platform="youtube" href="https://youtube.com" size="sm" className="mt-0.5" />
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">YouTube</span>
              {renderInlineEdit("youtube", profileYoutube, "text-xs font-semibold text-slate-700 break-all leading-relaxed", false, "Add YouTube URL")}
            </div>
          </div>
        </div>
      </div>

      {/* Our Details */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col gap-5">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-50 select-none">
          <FileText className="h-5 w-5 text-blue-700" />
          <h3 className="text-[17px] font-extrabold text-gray-900">Our Details</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Institute Type</span>
              {renderInlineEdit("ngoType", profileType, "block text-sm font-bold text-slate-700", false, "Add Type")}
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">PAN Number</span>
              {renderInlineEdit("pan", profilePan, "block text-sm font-bold text-slate-700", false, "Add PAN")}
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">12A Registration No.</span>
              {renderInlineEdit("reg12A", profile12A, "block text-sm font-bold text-slate-700", false, "Add 12A Reg No.")}
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">80G Registration No.</span>
              {renderInlineEdit("reg80G", profile80G, "block text-sm font-bold text-slate-700", false, "Add 80G Reg No.")}
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">FCRA Registration No.</span>
              {renderInlineEdit("fcra", profileFcra, "block text-sm font-bold text-slate-700", false, "Add FCRA Reg No.")}
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Website</span>
              {renderInlineEdit("website", profileWebsite, "block text-sm font-bold text-blue-600", false, "Add Website")}
            </div>
          </div>
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Focus Areas</span>
                {editingField !== "focusAreas" && (
                  <button
                    onClick={() => { setEditingField("focusAreas"); setEditingValue(profileFocusAreas.join(", ")); }}
                    className="p-0.5 text-slate-400 hover:text-slate-700 rounded transition cursor-pointer"
                    title="Edit Focus Areas"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                )}
              </div>
              {editingField === "focusAreas" ? (
                <div className="flex items-center gap-2 w-full mt-1">
                  <input
                    type="text"
                    value={editingValue}
                    onChange={e => setEditingValue(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === "Enter") handleSaveField("focusAreas", editingValue);
                      if (e.key === "Escape") setEditingField(null);
                    }}
                    className="flex-grow text-xs py-1.5 px-3 border border-blue-300 focus:border-blue-700 focus:outline-none rounded-xl bg-white text-slate-800 font-semibold"
                    autoFocus
                    placeholder="Comma-separated areas"
                  />
                  <button onClick={() => handleSaveField("focusAreas", editingValue)} className="p-1 text-blue-700 hover:bg-blue-50 rounded cursor-pointer"><Check className="h-4 w-4" /></button>
                  <button onClick={() => setEditingField(null)} className="p-1 text-slate-400 hover:bg-slate-50 rounded cursor-pointer"><X className="h-4 w-4" /></button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2 mt-1">
                  {profileFocusAreas.length === 0 ? (
                    <span className="text-xs text-slate-400 italic">No focus areas added. Click pencil to add.</span>
                  ) : profileFocusAreas.map((area: string, idx: number) => (
                    <span key={idx} className="px-3 py-1 bg-blue-50 border border-blue-100 text-blue-700 rounded-xl text-xs font-bold uppercase tracking-wider">{area}</span>
                  ))}
                </div>
              )}
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Target Beneficiaries</span>
              {renderInlineEdit("beneficiaries", profileBeneficiaries, "block text-sm font-bold text-slate-700 mt-1 leading-relaxed", false, "Add target beneficiaries...")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
