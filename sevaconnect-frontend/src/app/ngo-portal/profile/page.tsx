"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Home, Camera, CheckCircle2, MapPin, Calendar, Users, ShieldCheck,
  Building2, Phone, Mail, Globe, FileText, Pencil, Check, X,
} from "lucide-react";

export default function ProfilePage() {
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const [profileLogoUrl, setProfileLogoUrl] = useState("");

  const [profileName, setProfileName] = useState("Green Earth Foundation");
  const [profileLocation, setProfileLocation] = useState("Pune, Maharashtra, India");
  const [profileEst, setProfileEst] = useState("2016");
  const [profileType, setProfileType] = useState("Trust");
  const [profileRegNo, setProfileRegNo] = useState("MH/12345/2016");
  const [profileDesc, setProfileDesc] = useState("We work towards creating a sustainable future by conserving nature, promoting awareness, and empowering communities.");
  const [profileAbout1, setProfileAbout1] = useState("Green Earth Foundation is a non-profit organization dedicated to environmental conservation, climate action, and community development. We believe in creating a balance between people and nature for a better tomorrow.");
  const [profileAbout2, setProfileAbout2] = useState("Our initiatives focus on tree plantation, waste management, water conservation, renewable energy awareness, and uplifting underprivileged communities through education and skill development.");
  const [profilePhone, setProfilePhone] = useState("+91 98765 43210");
  const [profileEmail, setProfileEmail] = useState("info@greenearthfoundation.org");
  const [profileWebsite, setProfileWebsite] = useState("www.greenearthfoundation.org");
  const [profileAddress, setProfileAddress] = useState("123, Green Avenue, Baner, Pune, Maharashtra - 411045, India");
  const [profilePan, setProfilePan] = useState("AABTG1234E");
  const [profile12A, setProfile12A] = useState("AABTG1234EE20216");
  const [profile80G, setProfile80G] = useState("AABTG1234EF20216");
  const [profileFcra, setProfileFcra] = useState("123456789");
  const [profileFocusAreas, setProfileFocusAreas] = useState(["Environment", "Education", "Community Development"]);
  const [profileBeneficiaries, setProfileBeneficiaries] = useState("Children, Youth, Women, Rural Communities, Environment");

  const loadProfile = () => {
    import("@/lib/api").then(({ ngo }) => {
      ngo.getProfile()
        .then((res) => {
          const ngoData = res.data;
          setProfileName(ngoData.name || "");
          setProfileRegNo(ngoData.registrationNumber || "");

          const extra = ngoData.extraFields || {};
          setProfileDesc(extra.description || "");
          setProfileLocation(extra.location || "");
          setProfileEst(extra.estYear || "");
          setProfileType(extra.ngoType || "");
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
        })
        .catch(() => {
          // fallback or silent handle
        });
    });
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSaveField = (fieldName: string, value: any) => {
    const payload: any = {
      name: fieldName === "name" ? value : profileName,
      registrationNumber: fieldName === "registrationNumber" ? value : profileRegNo,
      domainCategory: profileFocusAreas[0] || "Environment",
      description: fieldName === "description" ? value : profileDesc,
      location: fieldName === "location" ? value : profileLocation,
      estYear: fieldName === "estYear" ? value : profileEst,
      ngoType: fieldName === "ngoType" ? value : profileType,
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
      focusAreas: fieldName === "focusAreas" ? (typeof value === "string" ? value.split(",").map(s => s.trim()).filter(Boolean) : value) : profileFocusAreas,
      beneficiaries: fieldName === "beneficiaries" ? value : profileBeneficiaries,
      logoUrl: fieldName === "logoUrl" ? value : profileLogoUrl,
    };

    import("@/lib/api").then(({ ngo }) => {
      ngo.updateProfile(payload)
        .then(() => {
          loadProfile();
          setEditingField(null);
        })
        .catch((err) => {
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
            // Also save to NGO profile for backward compatibility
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
        <div className="flex items-center gap-2 w-full mt-1" onClick={e => e.stopPropagation()}>
          {isTextArea ? (
            <textarea
              rows={3}
              value={editingValue}
              onChange={e => setEditingValue(e.target.value)}
              className="flex-grow text-sm py-2 px-3 border border-green-300 focus:border-green-700 focus:outline-none rounded-xl bg-white text-slate-800 font-semibold resize-none"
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
              className="flex-grow text-sm py-1.5 px-3 border border-green-300 focus:border-green-700 focus:outline-none rounded-xl bg-white text-slate-800 font-semibold"
              autoFocus
            />
          )}
          <button onClick={() => handleSaveField(fieldKey, editingValue)} className="p-1.5 text-green-700 hover:bg-green-50 rounded-lg shrink-0 cursor-pointer" title="Save">
            <Check className="h-4.5 w-4.5" />
          </button>
          <button onClick={() => setEditingField(null)} className="p-1.5 text-slate-400 hover:bg-slate-50 rounded-lg shrink-0 cursor-pointer" title="Cancel">
            <X className="h-4.5 w-4.5" />
          </button>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2 group/edit cursor-pointer w-full" onClick={() => { setEditingField(fieldKey); setEditingValue(currentValue); }}>
        <span className={`${className} ${!currentValue ? "text-slate-400 italic" : ""}`}>
          {currentValue || placeholder}
        </span>
        <button className="opacity-0 group-hover/edit:opacity-100 p-1 text-slate-450 hover:text-slate-700 rounded-lg transition cursor-pointer shrink-0" title="Edit">
          <Pencil className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-6 flex-grow animate-in fade-in duration-200">
      <div className="flex items-center gap-2 text-xs font-bold text-gray-400 select-none">
        <Link href="/" className="hover:text-green-700 flex items-center gap-1 transition">
          <Home className="h-3.5 w-3.5" />
        </Link>
        <span className="text-gray-300">/</span>
        <span className="text-gray-500 uppercase tracking-wide">Profile</span>
      </div>

      <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-3xs relative overflow-hidden flex flex-col md:flex-row items-center md:items-start gap-6">
        <div className="absolute right-0 bottom-0 top-0 w-1/2 pointer-events-none opacity-60 select-none hidden md:block">
          <div className="absolute right-0 bottom-0 h-[100%] w-full bg-gradient-to-l from-emerald-50/40 via-transparent to-transparent"></div>
          <svg className="w-full h-full text-emerald-800/10" viewBox="0 0 300 120" fill="currentColor">
            <path d="M220,30 Q225,25 230,30 Q232,27 235,30 Q229,28 220,30 Z" />
            <path d="M250,20 Q253,16 257,20 Q259,18 261,20 Q256,18 250,20 Z" />
            <path d="M280,120 L280,70 L265,95 L275,95 L260,110 L295,110 L280,70 Z" />
            <path d="M255,120 L255,80 L245,100 L250,100 L240,115 L270,115 L255,80 Z" />
            <path d="M225,120 L225,90 L218,105 L222,105 L215,115 L235,115 L225,90 Z" />
          </svg>
        </div>

        <div className="relative shrink-0 select-none">
          <div
            onClick={() => document.getElementById("ngo-avatar-upload")?.click()}
            className="h-32 w-32 rounded-full border-4 border-white shadow-md overflow-hidden bg-emerald-50 flex items-center justify-center cursor-pointer group relative"
            title="Click to upload new logo"
          >
            <img src={profileLogoUrl || "/images-website/logo.png"} alt="Profile" className="w-full h-full object-cover group-hover:opacity-75 transition" />
            <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition gap-1 text-center">
              <Camera className="h-5.5 w-5.5 text-white" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Change Logo</span>
            </div>
          </div>
          <input type="file" id="ngo-avatar-upload" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
        </div>

        <div className="flex-grow text-center md:text-left relative z-10 w-full">
          <div className="flex flex-col justify-between gap-4">
            <div>
              <div className="flex flex-col md:flex-row items-center gap-3">
                {renderInlineEdit("name", profileName, "text-2xl font-extrabold text-gray-900")}
                <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-green-50 text-green-700 border border-green-200 select-none shrink-0">
                  <CheckCircle2 className="h-3 w-3" /> Verified NGO
                </span>
              </div>
              <div className="mt-2.5 max-w-xl">
                {renderInlineEdit("description", profileDesc, "text-sm text-slate-500 font-semibold mt-2.5 max-w-xl leading-relaxed", false, "Add description / tagline...")}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 select-none">
        <div className="bg-white border border-slate-100 rounded-2xl p-4.5 shadow-3xs flex items-center gap-4.5">
          <div className="h-11 w-11 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center shrink-0">
            <MapPin className="h-5 w-5 text-green-700" />
          </div>
          <div className="leading-snug flex-grow min-w-0">
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Registered Location</span>
            {renderInlineEdit("location", profileLocation, "block text-sm font-extrabold text-gray-900 mt-0.5", false, "Add Location")}
          </div>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl p-4.5 shadow-3xs flex items-center gap-4.5">
          <div className="h-11 w-11 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center shrink-0">
            <Calendar className="h-5 w-5 text-green-700" />
          </div>
          <div className="leading-snug flex-grow min-w-0">
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Established In</span>
            {renderInlineEdit("estYear", profileEst, "block text-sm font-extrabold text-gray-900 mt-0.5", false, "Add Year")}
          </div>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl p-4.5 shadow-3xs flex items-center gap-4.5">
          <div className="h-11 w-11 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center shrink-0">
            <Users className="h-5 w-5 text-green-700" />
          </div>
          <div className="leading-snug flex-grow min-w-0">
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">NGO Type</span>
            {renderInlineEdit("ngoType", profileType, "block text-sm font-extrabold text-gray-900 mt-0.5", false, "Add NGO Type")}
          </div>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl p-4.5 shadow-3xs flex items-center gap-4.5">
          <div className="h-11 w-11 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center shrink-0">
            <ShieldCheck className="h-5 w-5 text-green-700" />
          </div>
          <div className="leading-snug flex-grow min-w-0">
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Registration No.</span>
            {renderInlineEdit("registrationNumber", profileRegNo, "block text-sm font-extrabold text-gray-900 mt-0.5", false, "Add Reg No.")}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-100 rounded-3xl p-6.5 shadow-3xs flex flex-col gap-5">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-50 select-none">
            <Building2 className="h-5.5 w-5.5 text-green-700" />
            <h3 className="text-[17px] font-extrabold text-gray-900">About Us</h3>
          </div>
          <div className="space-y-4">
            {renderInlineEdit("about1", profileAbout1, "text-sm font-semibold text-slate-500 leading-relaxed", true, "Add details about your organization...")}
            {renderInlineEdit("about2", profileAbout2, "text-sm font-semibold text-slate-500 leading-relaxed", true, "Add secondary description details...")}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-3xl p-6.5 shadow-3xs flex flex-col gap-5">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-50 select-none">
            <Phone className="h-5.5 w-5.5 text-green-700" />
            <h3 className="text-[17px] font-extrabold text-gray-900">Contact Information</h3>
          </div>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3.5">
              <Phone className="h-4.5 w-4.5 text-gray-400 shrink-0" />
              {renderInlineEdit("phone", profilePhone, "text-sm font-bold text-slate-700", false, "Add Phone")}
            </div>
            <div className="flex items-center gap-3.5">
              <Mail className="h-4.5 w-4.5 text-gray-400 shrink-0" />
              {renderInlineEdit("email", profileEmail, "text-sm font-bold text-slate-700", false, "Add Email")}
            </div>
            <div className="flex items-center gap-3.5">
              <Globe className="h-4.5 w-4.5 text-gray-400 shrink-0" />
              {renderInlineEdit("website", profileWebsite, "text-sm font-bold text-[#15803D]", false, "Add Website")}
            </div>
            <div className="flex items-start gap-3.5">
              <MapPin className="h-4.5 w-4.5 text-gray-400 mt-0.5 shrink-0" />
              {renderInlineEdit("address", profileAddress, "text-sm font-bold text-slate-700 leading-relaxed", false, "Add Address")}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-100 rounded-3xl p-6.5 shadow-3xs flex flex-col gap-5">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-50 select-none">
          <FileText className="h-5.5 w-5.5 text-green-700" />
          <h3 className="text-[17px] font-extrabold text-gray-900">Our Details</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">NGO Type</span>
              {renderInlineEdit("ngoType", profileType, "block text-sm font-bold text-slate-750", false, "Add Type")}
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">PAN Number</span>
              {renderInlineEdit("pan", profilePan, "block text-sm font-bold text-slate-750", false, "Add PAN")}
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">12A Registration No.</span>
              {renderInlineEdit("reg12A", profile12A, "block text-sm font-bold text-slate-750", false, "Add 12A Reg No.")}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">80G Registration No.</span>
              {renderInlineEdit("reg80G", profile80G, "block text-sm font-bold text-slate-750", false, "Add 80G Reg No.")}
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">FCRA Registration No.</span>
              {renderInlineEdit("fcra", profileFcra, "block text-sm font-bold text-slate-750", false, "Add FCRA Reg No.")}
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Website</span>
              {renderInlineEdit("website", profileWebsite, "block text-sm font-bold text-[#15803D]", false, "Add Website")}
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Focus Areas</span>
                {editingField !== "focusAreas" && (
                  <button
                    onClick={() => { setEditingField("focusAreas"); setEditingValue(profileFocusAreas.join(", ")); }}
                    className="p-0.5 text-slate-450 hover:text-slate-700 rounded transition cursor-pointer"
                    title="Edit Focus Areas"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                )}
              </div>
              {editingField === "focusAreas" ? (
                <div className="flex items-center gap-2 w-full mt-1" onClick={e => e.stopPropagation()}>
                  <input
                    type="text"
                    value={editingValue}
                    onChange={e => setEditingValue(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === "Enter") handleSaveField("focusAreas", editingValue);
                      if (e.key === "Escape") setEditingField(null);
                    }}
                    className="flex-grow text-xs py-1.5 px-3 border border-green-300 focus:border-green-700 focus:outline-none rounded-xl bg-white text-slate-800 font-semibold"
                    autoFocus
                  />
                  <button onClick={() => handleSaveField("focusAreas", editingValue)} className="p-1 text-green-700 hover:bg-green-50 rounded cursor-pointer" title="Save">
                    <Check className="h-4 w-4" />
                  </button>
                  <button onClick={() => setEditingField(null)} className="p-1 text-slate-400 hover:bg-slate-50 rounded cursor-pointer" title="Cancel">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2 mt-1">
                  {profileFocusAreas.length === 0 ? (
                    <span className="text-xs text-slate-405 italic">No focus areas added. Click pencil to add.</span>
                  ) : (
                    profileFocusAreas.map((area, idx) => (
                      <span key={idx} className="px-3 py-1 bg-green-50 border border-green-100 text-green-700 rounded-xl text-xs font-bold uppercase tracking-wider">
                        {area}
                      </span>
                    ))
                  )}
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