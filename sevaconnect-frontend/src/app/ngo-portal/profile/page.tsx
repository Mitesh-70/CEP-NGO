"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getCachedNgoProfileSync, ngo as ngoApi } from "@/lib/api";
import {
  Home, Camera, CheckCircle2, MapPin, Calendar, Users, ShieldCheck,
  Building2, Phone, Mail, Globe, FileText, Pencil, Check, X,
  Target, Lightbulb, Image as ImageIcon
} from "lucide-react";
import { SocialCircle } from "@/components/SocialIcons";

export default function ProfilePage() {
  const cached = getCachedNgoProfileSync()?.data;
  const cExtra = cached?.extraFields as any || {};

  const [activeTab, setActiveTab] = useState<"about" | "details">("about");
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const [profileLogoUrl, setProfileLogoUrl] = useState(cExtra.logoUrl || "");
  const [profileCoverUrl, setProfileCoverUrl] = useState(cExtra.coverUrl || "");

  const [profileName, setProfileName] = useState(cached?.name || "Green Earth Foundation");
  const [profileLocation, setProfileLocation] = useState(cExtra.location || "Pune, Maharashtra, India");
  const [profileEst, setProfileEst] = useState(cExtra.estYear || "2016");
  const [profileType, setProfileType] = useState(cExtra.ngoType || "Trust");
  const [profileRegNo, setProfileRegNo] = useState(cached?.registrationNumber || "MH/12345/2016");
  const [profileDesc, setProfileDesc] = useState(cExtra.description || "We work towards creating a sustainable future by conserving nature, promoting awareness, and empowering communities.");
  
  // About tab fields
  const [profileAbout1, setProfileAbout1] = useState(cExtra.about1 || "Green Earth Foundation is a non-profit organization dedicated to environmental conservation, climate action, and community development. We believe in creating a balance between people and nature for a better tomorrow.");
  const [profileAbout2, setProfileAbout2] = useState(cExtra.about2 || "Our initiatives focus on tree plantation, waste management, water conservation, renewable energy awareness, and uplifting underprivileged communities through education and skill development.");
  const [profileVision, setProfileVision] = useState(cExtra.vision || "A sustainable and greener tomorrow for every community.");
  const [profileMission, setProfileMission] = useState(cExtra.mission || "To empower communities through environmental education.");
  
  const [profilePhone, setProfilePhone] = useState(cExtra.phone || "+91 98765 43210");
  const [profileEmail, setProfileEmail] = useState(cExtra.email || "info@greenearthfoundation.org");
  const [profileWebsite, setProfileWebsite] = useState(cExtra.website || "https://greenfuture.org");
  const [profileAddress, setProfileAddress] = useState(cExtra.address || "12, Green Street, Kothrud, Pune, Maharashtra");
  
  // Details tab fields
  const [profilePan, setProfilePan] = useState(cExtra.pan || "AABTG1234E");
  const [profile12A, setProfile12A] = useState(cExtra.reg12A || "AABTG1234EE20216");
  const [profile80G, setProfile80G] = useState(cExtra.reg80G || "AABTG1234EF20216");
  const [profileFcra, setProfileFcra] = useState(cExtra.fcra || "123456789");
  const [profileFocusAreas, setProfileFocusAreas] = useState(cExtra.focusAreas || ["Environment", "Education", "Community Development"]);
  const [profileBeneficiaries, setProfileBeneficiaries] = useState(cExtra.beneficiaries || "Children, Youth, Women, Rural Communities, Environment");

  // Social media
  const [profileFacebook, setProfileFacebook] = useState(cExtra.facebook || "");
  const [profileInstagram, setProfileInstagram] = useState(cExtra.instagram || "");
  const [profileLinkedin, setProfileLinkedin] = useState(cExtra.linkedin || "");
  const [profileTwitter, setProfileTwitter] = useState(cExtra.twitter || "");
  const [profileYoutube, setProfileYoutube] = useState(cExtra.youtube || "");

  const loadProfile = () => {
    ngoApi.getProfile()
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
        setProfileVision(extra.vision || "");
        setProfileMission(extra.mission || "");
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
        setProfileCoverUrl((extra as any).coverUrl || "");
        setProfileVision((extra as any).vision || "");
        setProfileMission((extra as any).mission || "");
        setProfileFacebook((extra as any).facebook || "");
        setProfileInstagram((extra as any).instagram || "");
        setProfileLinkedin((extra as any).linkedin || "");
        setProfileTwitter((extra as any).twitter || "");
        setProfileYoutube((extra as any).youtube || "");
      })
      .catch(() => {
        // fallback or silent handle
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
      vision: fieldName === "vision" ? value : profileVision,
      mission: fieldName === "mission" ? value : profileMission,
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
      coverUrl: fieldName === "coverUrl" ? value : profileCoverUrl,
      facebook: fieldName === "facebook" ? value : profileFacebook,
      instagram: fieldName === "instagram" ? value : profileInstagram,
      linkedin: fieldName === "linkedin" ? value : profileLinkedin,
      twitter: fieldName === "twitter" ? value : profileTwitter,
      youtube: fieldName === "youtube" ? value : profileYoutube,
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
            handleSaveField("logoUrl", res.profileImage);
          }
        }).catch((err) => {
          alert("Failed to upload image: " + err.message);
        });
      });
    }
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      import("@/lib/api").then(({ auth }) => {
        // Reuse uploadProfileImage for cover image for now
        auth.uploadProfileImage(file).then((res) => {
          if (res.success && res.profileImage) {
            setProfileCoverUrl(res.profileImage);
            handleSaveField("coverUrl", res.profileImage);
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
        <div className="flex items-start gap-2 w-full mt-1" onClick={e => e.stopPropagation()}>
          {isTextArea ? (
            <textarea
              rows={3}
              value={editingValue}
              onChange={e => setEditingValue(e.target.value)}
              className="flex-grow text-[14px] py-2 px-3 border border-green-300 focus:border-[#008A4B] focus:outline-none rounded-xl bg-white text-slate-800 font-medium resize-none shadow-sm"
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
              className="flex-grow text-[14px] py-1.5 px-3 border border-green-300 focus:border-[#008A4B] focus:outline-none rounded-xl bg-white text-slate-800 font-medium shadow-sm"
              autoFocus
            />
          )}
          <div className="flex flex-col gap-1">
            <button onClick={() => handleSaveField(fieldKey, editingValue)} className="p-1.5 text-white bg-[#008A4B] hover:bg-[#00703C] rounded-lg shrink-0 cursor-pointer shadow-sm transition" title="Save">
              <Check className="h-4 w-4" />
            </button>
            <button onClick={() => setEditingField(null)} className="p-1.5 text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-lg shrink-0 cursor-pointer shadow-sm transition" title="Cancel">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="flex items-start gap-2 group/edit cursor-pointer w-full min-w-0" onClick={() => { setEditingField(fieldKey); setEditingValue(currentValue); }}>
        <span className={`${className} ${!currentValue ? "text-slate-400 italic" : ""} break-all`}>
          {currentValue || placeholder}
        </span>
        <button className="opacity-0 group-hover/edit:opacity-100 p-1 text-gray-400 hover:text-[#008A4B] rounded-lg transition cursor-pointer shrink-0 mt-0.5" title="Edit">
          <Pencil className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-6 flex-grow animate-in fade-in duration-200 pb-12">
      <div className="flex items-center gap-2 text-xs font-bold text-gray-400 select-none">
        <Link href="/" className="hover:text-green-700 flex items-center gap-1 transition">
          <Home className="h-3.5 w-3.5" />
        </Link>
        <span className="text-gray-300">/</span>
        <span className="text-gray-500 uppercase tracking-wide">Profile</span>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Cover Banner */}
        <div className="relative h-[240px] w-full bg-[#E5E9E2]">
          {profileCoverUrl ? (
            <img src={profileCoverUrl} alt="Cover" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-emerald-100 to-green-50 flex items-center justify-center">
              <h1 className="text-5xl font-black text-green-800/10 uppercase tracking-widest text-center px-4 leading-tight">
                THE NEW GREEN EARTH FOUNDATION
              </h1>
            </div>
          )}
          <div className="absolute inset-0 bg-black/5" />
          <div className="absolute top-4 right-4">
             <button
                onClick={() => document.getElementById("ngo-cover-upload")?.click()}
                className="flex items-center gap-2 bg-black/40 hover:bg-black/60 text-white px-4 py-2 rounded-lg text-[13px] font-bold backdrop-blur-sm transition-colors cursor-pointer"
             >
                <ImageIcon className="h-4 w-4" /> Change Cover
             </button>
             <input type="file" id="ngo-cover-upload" accept="image/*" onChange={handleCoverUpload} className="hidden" />
          </div>
        </div>

        {/* Logo + Name row */}
        <div className="px-8 pb-0">
          {/* Row 1: Logo circle */}
          <div className="relative -mt-12 mb-4">
            <div 
              className="group h-[100px] w-[100px] rounded-full border-[4px] border-white shadow-md flex items-center justify-center bg-white overflow-hidden shrink-0 cursor-pointer relative"
              onClick={() => document.getElementById("ngo-avatar-upload")?.click()}
              title="Click to upload new logo"
            >
              {profileLogoUrl ? (
                <img src={profileLogoUrl} alt="Profile" className="w-full h-full object-cover group-hover:opacity-75 transition" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-red-500 via-orange-400 to-yellow-300 flex items-center justify-center">
                   <span className="text-white font-black text-xl">SHCC</span>
                </div>
              )}
              <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition gap-1 text-center">
                <Camera className="h-5.5 w-5.5 text-white" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Change Logo</span>
              </div>
            </div>
            <input type="file" id="ngo-avatar-upload" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          </div>

          {/* Row 2: NGO name + badges + buttons */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="flex-1 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                {renderInlineEdit("name", profileName, "text-2xl font-extrabold text-gray-900", false, "Add NGO Name")}
                <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-green-50 text-green-700 border border-green-200 shrink-0">
                  <CheckCircle2 className="h-3 w-3" /> Verified NGO
                </span>
              </div>
              {renderInlineEdit("description", profileDesc, "text-[14px] text-gray-500 font-medium italic", true, "Add description / tagline...")}
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-3 shrink-0 pt-2">
              <a
                href={profileWebsite.startsWith('http') ? profileWebsite : `https://${profileWebsite}`}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2 rounded-lg border border-gray-200 text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Visit Website
              </a>
            </div>
          </div>
          
          {/* Tabs */}
          <div className="flex gap-6 mt-6">
            <button 
              className={`pb-4 text-[15px] font-bold border-b-2 transition-colors cursor-pointer ${activeTab === 'about' ? 'border-[#008A4B] text-[#008A4B]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('about')}
            >
              About
            </button>
            <button 
              className={`pb-4 text-[15px] font-bold border-b-2 transition-colors flex items-center justify-center cursor-pointer ${activeTab === 'details' ? 'border-[#008A4B] text-[#008A4B]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('details')}
            >
              Our Details
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-8 border-t border-gray-100 bg-white">
          {activeTab === 'about' && (
             <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
               <div className="lg:col-span-7 flex flex-col gap-8">
                 <div>
                   <div className="flex items-center gap-2 mb-3">
                     <Building2 className="h-5 w-5 text-[#008A4B]" />
                     <h3 className="text-[16px] font-extrabold text-gray-900">About Us</h3>
                   </div>
                   <div className="space-y-4 pl-7">
                     {renderInlineEdit("about1", profileAbout1, "text-[14px] font-medium text-gray-600 leading-relaxed", true, "Add details about your organization...")}
                     {renderInlineEdit("about2", profileAbout2, "text-[14px] font-medium text-gray-600 leading-relaxed", true, "Add secondary description details...")}
                   </div>
                 </div>

                 <div>
                    <div className="flex items-center gap-2 mb-2">
                       <span className="flex items-center justify-center h-6 w-6 rounded-full bg-green-50 text-green-600">
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                       </span>
                       <h3 className="text-[16px] font-extrabold text-gray-900">Vision</h3>
                    </div>
                    <div className="pl-8">
                       {renderInlineEdit("vision", profileVision, "text-[14px] font-medium text-gray-600 leading-relaxed", true, "Add vision...")}
                    </div>
                 </div>

                 <div>
                    <div className="flex items-center gap-2 mb-2">
                       <span className="flex items-center justify-center h-6 w-6 rounded-full bg-green-50 text-green-600">
                          <Target className="h-4 w-4" />
                       </span>
                       <h3 className="text-[16px] font-extrabold text-gray-900">Mission</h3>
                    </div>
                    <div className="pl-8">
                       {renderInlineEdit("mission", profileMission, "text-[14px] font-medium text-gray-600 leading-relaxed", true, "Add mission...")}
                    </div>
                 </div>

                 <div>
                    <div className="flex items-center gap-2 mb-3">
                       <Globe className="h-5 w-5 text-[#008A4B]" />
                       <h3 className="text-[16px] font-extrabold text-gray-900">Focus Areas</h3>
                       {editingField !== "focusAreas" && (
                         <button
                           onClick={() => { setEditingField("focusAreas"); setEditingValue(profileFocusAreas.join(", ")); }}
                           className="p-1 text-gray-400 hover:text-[#008A4B] rounded transition cursor-pointer"
                           title="Edit Focus Areas"
                         >
                           <Pencil className="h-3 w-3" />
                         </button>
                       )}
                    </div>
                    
                    {editingField === "focusAreas" ? (
                      <div className="flex items-start gap-2 w-full mt-1 pl-7" onClick={e => e.stopPropagation()}>
                        <input
                          type="text"
                          value={editingValue}
                          onChange={e => setEditingValue(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === "Enter") handleSaveField("focusAreas", editingValue);
                            if (e.key === "Escape") setEditingField(null);
                          }}
                          className="flex-grow text-xs py-2 px-3 border border-green-300 focus:border-[#008A4B] focus:outline-none rounded-xl bg-white text-slate-800 font-semibold shadow-sm"
                          autoFocus
                          placeholder="e.g. Environment, Education..."
                        />
                        <button onClick={() => handleSaveField("focusAreas", editingValue)} className="p-1.5 bg-[#008A4B] text-white hover:bg-[#00703C] rounded-lg cursor-pointer shadow-sm">
                          <Check className="h-4 w-4" />
                        </button>
                        <button onClick={() => setEditingField(null)} className="p-1.5 bg-gray-100 text-gray-500 hover:bg-gray-200 rounded-lg cursor-pointer shadow-sm">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2 pl-7 mt-1">
                        {profileFocusAreas.length === 0 ? (
                          <span className="text-[13px] text-gray-400 italic">No focus areas added. Click pencil to add.</span>
                        ) : (
                          profileFocusAreas.map((area: string, idx: number) => (
                            <span key={idx} className="px-4 py-1 bg-green-50 border border-green-100 text-green-700 rounded-full text-xs font-bold">
                              {area}
                            </span>
                          ))
                        )}
                      </div>
                    )}
                 </div>
               </div>

                <div className="lg:col-span-5">
                 <div className="flex items-center gap-2 pb-4">
                   <Phone className="h-5 w-5 text-[#008A4B]" />
                   <h3 className="text-[16px] font-extrabold text-gray-900">Contact Information</h3>
                 </div>
                 <div className="flex flex-col gap-4">
                   <div className="flex items-center gap-3">
                     <Phone className="h-4.5 w-4.5 text-gray-400 shrink-0" />
                     {renderInlineEdit("phone", profilePhone, "text-[14px] font-semibold text-gray-800", false, "Add Phone")}
                   </div>
                   <div className="flex items-center gap-3">
                     <Mail className="h-4.5 w-4.5 text-gray-400 shrink-0" />
                     {renderInlineEdit("email", profileEmail, "text-[14px] font-semibold text-gray-800", false, "Add Email")}
                   </div>
                   <div className="flex items-center gap-3">
                     <Globe className="h-4.5 w-4.5 text-gray-400 shrink-0" />
                     {renderInlineEdit("website", profileWebsite, "text-[14px] font-bold text-gray-800", false, "Add Website")}
                   </div>
                   <div className="flex items-start gap-3">
                     <MapPin className="h-4.5 w-4.5 text-gray-400 mt-0.5 shrink-0" />
                     {renderInlineEdit("address", profileAddress, "text-[14px] font-semibold text-gray-800 leading-snug min-w-0 break-all", true, "Add Address")}
                   </div>
                 </div>

                 {/* Social Media Section */}
                 <div className="mt-8 pt-6 border-t border-gray-100">
                   <div className="flex items-center gap-2 mb-4">
                     <span className="text-[14px] font-extrabold text-gray-800">Social Media Links</span>
                   </div>
                   <div className="flex flex-col gap-3.5">
                     <div className="flex items-start gap-3 min-w-0">
                       <SocialCircle platform="linkedin" href="https://linkedin.com" size="sm" className="mt-0.5" />
                       {renderInlineEdit("linkedin", profileLinkedin, "text-[13px] font-semibold text-gray-700 break-all leading-relaxed", false, "Add LinkedIn URL")}
                     </div>
                     <div className="flex items-start gap-3 min-w-0">
                       <SocialCircle platform="instagram" href="https://instagram.com" size="sm" className="mt-0.5" />
                       {renderInlineEdit("instagram", profileInstagram, "text-[13px] font-semibold text-gray-700 break-all leading-relaxed", false, "Add Instagram URL")}
                     </div>
                     <div className="flex items-start gap-3 min-w-0">
                       <SocialCircle platform="twitter" href="https://x.com" size="sm" className="mt-0.5" />
                       {renderInlineEdit("twitter", profileTwitter, "text-[13px] font-semibold text-gray-700 break-all leading-relaxed", false, "Add Twitter / X URL")}
                     </div>
                     <div className="flex items-start gap-3 min-w-0">
                       <SocialCircle platform="facebook" href="https://facebook.com" size="sm" className="mt-0.5" />
                       {renderInlineEdit("facebook", profileFacebook, "text-[13px] font-semibold text-gray-700 break-all leading-relaxed", false, "Add Facebook URL")}
                     </div>
                     <div className="flex items-start gap-3 min-w-0">
                       <SocialCircle platform="youtube" href="https://youtube.com" size="sm" className="mt-0.5" />
                       {renderInlineEdit("youtube", profileYoutube, "text-[13px] font-semibold text-gray-700 break-all leading-relaxed", false, "Add YouTube URL")}
                     </div>
                   </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4 mt-8">
                    <div className="bg-[#f8fcf9] p-4 rounded-xl border border-gray-100/60">
                       <div className="flex items-center gap-2 mb-2">
                          <MapPin className="h-3.5 w-3.5 text-green-600" />
                          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Location</span>
                       </div>
                       {renderInlineEdit("location", profileLocation, "text-[13px] font-extrabold text-gray-900", false, "Add Location")}
                    </div>
                    <div className="bg-[#f8fcf9] p-4 rounded-xl border border-gray-100/60">
                       <div className="flex items-center gap-2 mb-2">
                          <Calendar className="h-3.5 w-3.5 text-green-600" />
                          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Est. Year</span>
                       </div>
                       {renderInlineEdit("estYear", profileEst, "text-[13px] font-extrabold text-gray-900", false, "Add Est. Year")}
                    </div>
                    <div className="bg-[#f8fcf9] p-4 rounded-xl border border-gray-100/60">
                       <div className="flex items-center gap-2 mb-2">
                          <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
                          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Reg No.</span>
                       </div>
                       {renderInlineEdit("registrationNumber", profileRegNo, "text-[13px] font-extrabold text-gray-900", false, "Add Reg No.")}
                    </div>
                    <div className="bg-[#f8fcf9] p-4 rounded-xl border border-gray-100/60">
                       <div className="flex items-center gap-2 mb-2">
                          <Users className="h-3.5 w-3.5 text-green-600" />
                          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">NGO Type</span>
                       </div>
                       {renderInlineEdit("ngoType", profileType, "text-[13px] font-extrabold text-gray-900", false, "Add NGO Type")}
                    </div>
                 </div>
               </div>
             </div>
          )}

          {activeTab === 'details' && (
             <div className="animate-in fade-in">
                <div className="flex items-center gap-2 pb-6">
                   <FileText className="h-5 w-5 text-[#008A4B]" />
                   <h3 className="text-[16px] font-extrabold text-gray-900">Our Details</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-10">
                   <div>
                      <span className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">NGO Type</span>
                      {renderInlineEdit("ngoType", profileType, "block text-[14px] font-bold text-gray-900", false, "Add Type")}
                   </div>
                   <div>
                      <span className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">80G Registration No.</span>
                      {renderInlineEdit("reg80G", profile80G, "block text-[14px] font-bold text-gray-900", false, "Add 80G Reg No.")}
                   </div>
                   <div>
                       <div className="flex items-center gap-2 mb-2">
                          <span className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider">Focus Areas</span>
                          {editingField !== "focusAreas" && (
                            <button
                              onClick={() => { setEditingField("focusAreas"); setEditingValue(profileFocusAreas.join(", ")); }}
                              className="p-0.5 text-gray-400 hover:text-[#008A4B] rounded transition cursor-pointer"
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
                             className="flex-grow text-[13px] py-1.5 px-3 border border-green-300 focus:border-[#008A4B] focus:outline-none rounded-lg bg-white text-slate-800 font-semibold"
                             autoFocus
                           />
                           <button onClick={() => handleSaveField("focusAreas", editingValue)} className="p-1 bg-[#008A4B] text-white rounded cursor-pointer">
                             <Check className="h-4 w-4" />
                           </button>
                           <button onClick={() => setEditingField(null)} className="p-1 bg-gray-100 text-gray-500 rounded cursor-pointer">
                             <X className="h-4 w-4" />
                           </button>
                         </div>
                       ) : (
                         <div className="flex flex-wrap gap-1 mt-1">
                           {profileFocusAreas.length === 0 ? (
                             <span className="text-[13px] text-gray-400 italic">No focus areas added. Click pencil to add.</span>
                           ) : (
                             profileFocusAreas.map((area: string, idx: number) => (
                               <span key={idx} className="px-2 py-0.5 bg-transparent border-none text-gray-900 text-[14px] font-bold">
                                 {area}{idx < profileFocusAreas.length - 1 ? ',' : ''}
                               </span>
                             ))
                           )}
                         </div>
                       )}
                   </div>

                   <div>
                      <span className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">PAN Number</span>
                      {renderInlineEdit("pan", profilePan, "block text-[14px] font-bold text-gray-900", false, "Add PAN")}
                   </div>
                   <div>
                      <span className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">FCRA Registration No.</span>
                      {renderInlineEdit("fcra", profileFcra, "block text-[14px] font-bold text-gray-900", false, "Add FCRA Reg No.")}
                   </div>
                   <div>
                      <span className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Target Beneficiaries</span>
                      {renderInlineEdit("beneficiaries", profileBeneficiaries, "block text-[14px] font-bold text-gray-900 leading-relaxed", true, "Add target beneficiaries...")}
                   </div>

                   <div>
                      <span className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">12A Registration No.</span>
                      {renderInlineEdit("reg12A", profile12A, "block text-[14px] font-bold text-gray-900", false, "Add 12A Reg No.")}
                   </div>
                   <div>
                      <span className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Website</span>
                      {renderInlineEdit("website", profileWebsite, "block text-[14px] font-bold text-gray-900", false, "Add Website")}
                   </div>
                </div>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}