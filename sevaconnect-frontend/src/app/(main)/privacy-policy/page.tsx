import React from "react";
import LegalPageTemplate, { LegalSection } from "@/components/legal/LegalPageTemplate";
import { CheckCircle2, ShieldCheck, Eye, EyeOff, Server, Database } from "lucide-react";
import { Metadata } from "next";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | SevaSaarthi",
  description: "Learn how SevaSaarthi collects, uses, stores, and protects your personal and organizational information.",
  alternates: {
    canonical: "/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  const sections: LegalSection[] = [
    {
      id: "introduction",
      title: "Introduction",
      content: (
        <>
          <p>
            Welcome to <strong>SevaSaarthi</strong>. Your privacy is important to us. This Privacy Policy explains how we collect, use, store, and protect your personal and organizational information when you use our platform.
          </p>
          <p>
            By accessing or using SevaSaarthi, you agree to the practices described in this Privacy Policy.
          </p>
        </>
      ),
    },
    {
      id: "information-we-collect",
      title: "Information We Collect",
      content: (
        <>
          <p>During registration and platform usage, we may collect:</p>
          <div className="grid md:grid-cols-2 gap-6 mt-6">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                Personal Information
              </h4>
              <ul className="space-y-1.5 text-sm m-0 p-0 list-none">
                <li>• Full Name</li>
                <li>• Email Address</li>
                <li>• Mobile Number</li>
                <li>• Designation</li>
                <li>• Office Address</li>
              </ul>
            </div>
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                Organization Information
              </h4>
              <ul className="space-y-1.5 text-sm m-0 p-0 list-none">
                <li>• NGO/College Name</li>
                <li>• Registration Details</li>
                <li>• Organization Type</li>
                <li>• Website & Logo</li>
                <li>• Areas of Work</li>
                <li>• Affiliated University (for Colleges)</li>
              </ul>
            </div>
          </div>
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mt-6">
            <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
              Technical Information
            </h4>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm m-0 p-0 list-none">
              <li>• IP Address</li>
              <li>• Browser Information</li>
              <li>• Device Information</li>
              <li>• Login History</li>
              <li>• Usage Analytics</li>
            </ul>
          </div>
        </>
      ),
    },
    {
      id: "how-we-use-your-information",
      title: "How We Use Your Information",
      content: (
        <>
          <p className="mb-4">We use the collected information to:</p>
          <div className="bg-green-50/50 p-6 rounded-2xl border border-green-100">
            <ul className="grid sm:grid-cols-2 gap-y-3 gap-x-6 m-0 p-0 list-none">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                <span className="text-sm font-medium text-green-900">Verify organizations before approval</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                <span className="text-sm font-medium text-green-900">Create organization profiles</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                <span className="text-sm font-medium text-green-900">Facilitate NGO–College collaborations</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                <span className="text-sm font-medium text-green-900">Improve platform security</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                <span className="text-sm font-medium text-green-900">Prevent fraud and misuse</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                <span className="text-sm font-medium text-green-900">Respond to support requests</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                <span className="text-sm font-medium text-green-900">Maintain platform analytics</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                <span className="text-sm font-medium text-green-900">Improve user experience</span>
              </li>
            </ul>
          </div>
        </>
      ),
    },
    {
      id: "public-information",
      title: "Public Information",
      content: (
        <>
          <p className="mb-4">After approval, certain information may become publicly visible, including:</p>
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <ul className="space-y-3 m-0 p-0 list-none">
              <li className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-blue-500 shrink-0" />
                <span className="text-sm font-medium">Organization Name and Logo</span>
              </li>
              <li className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-blue-500 shrink-0" />
                <span className="text-sm font-medium">Organization Description and Website</span>
              </li>
              <li className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-blue-500 shrink-0" />
                <span className="text-sm font-medium">Areas of Work</span>
              </li>
              <li className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-blue-500 shrink-0" />
                <span className="text-sm font-medium">City and State</span>
              </li>
              <li className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-blue-500 shrink-0" />
                <span className="text-sm font-medium">Public Contact Information (only if authorized)</span>
              </li>
            </ul>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-xl mt-6 text-sm font-medium flex items-center gap-3">
            <EyeOff className="w-5 h-5 shrink-0" />
            <span><strong>Note:</strong> Confidential verification documents are never displayed publicly.</span>
          </div>
        </>
      ),
    },
    {
      id: "information-sharing",
      title: "Information Sharing",
      content: (
        <>
          <p><strong>We do not sell your personal information.</strong></p>
          <p>Information may only be shared:</p>
          <ul>
            <li>Between verified NGOs and Colleges for collaboration.</li>
            <li>When required by applicable law.</li>
            <li>With trusted service providers necessary to operate the platform (such as cloud hosting or email delivery).</li>
          </ul>
        </>
      ),
    },
    {
      id: "data-security",
      title: "Data Security",
      content: (
        <>
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex items-start gap-4 mb-4">
            <ShieldCheck className="w-8 h-8 text-green-600 shrink-0" />
            <div>
              <p className="text-slate-800 m-0">
                We implement reasonable administrative and technical safeguards to protect your information, including encrypted communication, secure authentication, and controlled administrative access.
              </p>
            </div>
          </div>
          <p className="text-sm text-slate-500 italic">
            However, no internet-based system can guarantee absolute security.
          </p>
        </>
      ),
    },
    {
      id: "data-retention",
      title: "Data Retention",
      content: (
        <>
          <p>
            Registration information is retained as long as necessary to operate the platform or comply with legal obligations.
          </p>
          <p>
            Rejected or inactive registrations may be retained for administrative and audit purposes.
          </p>
        </>
      ),
    },
    {
      id: "your-rights",
      title: "Your Rights",
      content: (
        <>
          <p className="mb-4">You may request to:</p>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center gap-3">
              <Database className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="text-sm font-medium">View your stored information</span>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center gap-3">
              <Database className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="text-sm font-medium">Correct inaccurate information</span>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center gap-3">
              <Database className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="text-sm font-medium">Update organization details</span>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center gap-3">
              <Database className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="text-sm font-medium">Request account deactivation</span>
            </div>
            <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex items-center gap-3 sm:col-span-2">
              <Database className="w-4 h-4 text-red-500 shrink-0" />
              <span className="text-sm font-medium text-red-900">Request deletion of personal data where legally permissible</span>
            </div>
          </div>
        </>
      ),
    },
    {
      id: "third-party-services",
      title: "Third-Party Services",
      content: (
        <>
          <p className="mb-4">SevaSaarthi may use trusted third-party services including:</p>
          <div className="flex flex-wrap gap-3 mb-6">
            <span className="px-4 py-2 bg-blue-50 text-blue-800 rounded-xl text-sm font-semibold border border-blue-100">Cloudinary</span>
            <span className="px-4 py-2 bg-purple-50 text-purple-800 rounded-xl text-sm font-semibold border border-purple-100">Railway</span>
            <span className="px-4 py-2 bg-slate-100 text-slate-800 rounded-xl text-sm font-semibold border border-slate-200">Vercel</span>
            <span className="px-4 py-2 bg-amber-50 text-amber-800 rounded-xl text-sm font-semibold border border-amber-100">Email Delivery Providers</span>
            <span className="px-4 py-2 bg-rose-50 text-rose-800 rounded-xl text-sm font-semibold border border-rose-100">Analytics Services</span>
          </div>
          <p className="text-sm text-slate-500 italic">These services maintain their own privacy policies.</p>
        </>
      ),
    },
    {
      id: "changes-to-this-policy",
      title: "Changes to this Policy",
      content: (
        <>
          <p>This Privacy Policy may be updated periodically.</p>
          <p>Continued use of SevaSaarthi after changes indicates acceptance of the revised policy.</p>
        </>
      ),
    },
  ];

  return (
    <LegalPageTemplate
      title="Privacy Policy"
      subtitle="Learn how we collect, use, store, and protect your personal and organizational information."
      lastUpdated="August 2026"
      sections={sections}
      currentPage="privacy-policy"
    />
  );
}
