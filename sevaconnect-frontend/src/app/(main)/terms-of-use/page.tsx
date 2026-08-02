import React from "react";
import LegalPageTemplate, { LegalSection } from "@/components/legal/LegalPageTemplate";
import { CheckCircle2, AlertTriangle, ShieldCheck, Scale, FileText } from "lucide-react";
import { Metadata } from "next";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use | SevaSaarthi",
  description: "Read the rules, guidelines, and terms for using the SevaSaarthi platform.",
  alternates: {
    canonical: "/terms-of-use",
  },
};

export default function TermsOfUsePage() {
  const sections: LegalSection[] = [
    {
      id: "acceptance",
      title: "Acceptance",
      content: (
        <>
          <p>By using SevaSaarthi, you agree to these Terms of Use.</p>
          <p>If you do not agree, please discontinue using the platform.</p>
        </>
      ),
    },
    {
      id: "platform-purpose",
      title: "Platform Purpose",
      content: (
        <p>
          SevaSaarthi connects verified NGOs and educational institutions to collaborate on community engagement, research, and social impact initiatives.
        </p>
      ),
    },
    {
      id: "eligibility",
      title: "Eligibility",
      content: (
        <>
          <p className="mb-4">Users must:</p>
          <ul className="space-y-3 m-0 p-0 list-none">
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
              <span>Represent a legitimate NGO or educational institution.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
              <span>Provide accurate registration information.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
              <span>Be authorized to register on behalf of their organization.</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "account-responsibilities",
      title: "Account Responsibilities",
      content: (
        <>
          <p className="mb-4">Users are responsible for:</p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
              <span className="text-sm font-medium">Maintaining account security.</span>
            </div>
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
              <span className="text-sm font-medium">Protecting login credentials.</span>
            </div>
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
              <span className="text-sm font-medium">Promptly changing temporary passwords after account approval.</span>
            </div>
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
              <span className="text-sm font-medium">Reporting unauthorized access immediately.</span>
            </div>
          </div>
        </>
      ),
    },
    {
      id: "verification-process",
      title: "Verification Process",
      content: (
        <>
          <p>Registration does not guarantee approval.</p>
          <p>Every application is reviewed by SevaSaarthi administrators before activation.</p>
          <p>We reserve the right to approve, reject, or suspend applications.</p>
        </>
      ),
    },
    {
      id: "acceptable-use",
      title: "Acceptable Use",
      content: (
        <>
          <p className="mb-4">Users agree not to:</p>
          <div className="bg-red-50/50 p-6 rounded-2xl border border-red-100">
            <ul className="space-y-3 m-0 p-0 list-none">
              <li className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <span className="text-sm text-red-900 font-medium">Submit false information.</span>
              </li>
              <li className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <span className="text-sm text-red-900 font-medium">Impersonate another organization.</span>
              </li>
              <li className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <span className="text-sm text-red-900 font-medium">Upload harmful or illegal content.</span>
              </li>
              <li className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <span className="text-sm text-red-900 font-medium">Misuse communication features.</span>
              </li>
              <li className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <span className="text-sm text-red-900 font-medium">Attempt unauthorized system access.</span>
              </li>
            </ul>
          </div>
        </>
      ),
    },
    {
      id: "intellectual-property",
      title: "Intellectual Property",
      content: (
        <>
          <p>Users retain ownership of the content they upload.</p>
          <p>By publishing content on SevaSaarthi, you grant the platform permission to display that content for collaboration purposes.</p>
        </>
      ),
    },
    {
      id: "account-suspension",
      title: "Account Suspension",
      content: (
        <>
          <p className="mb-4">SevaSaarthi may suspend or terminate accounts that:</p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 flex items-start gap-3">
              <span className="w-2 h-2 rounded-full bg-orange-500 mt-2 shrink-0"></span>
              <span className="text-sm font-medium text-orange-900">Violate these Terms.</span>
            </div>
            <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 flex items-start gap-3">
              <span className="w-2 h-2 rounded-full bg-orange-500 mt-2 shrink-0"></span>
              <span className="text-sm font-medium text-orange-900">Misrepresent organizations.</span>
            </div>
            <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 flex items-start gap-3">
              <span className="w-2 h-2 rounded-full bg-orange-500 mt-2 shrink-0"></span>
              <span className="text-sm font-medium text-orange-900">Abuse platform functionality.</span>
            </div>
            <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 flex items-start gap-3">
              <span className="w-2 h-2 rounded-full bg-orange-500 mt-2 shrink-0"></span>
              <span className="text-sm font-medium text-orange-900">Engage in unlawful activities.</span>
            </div>
          </div>
        </>
      ),
    },
    {
      id: "limitation-of-liability",
      title: "Limitation of Liability",
      content: (
        <>
          <p>SevaSaarthi acts as a collaboration platform.</p>
          <p>We are not responsible for agreements, projects, funding, or disputes arising between participating organizations.</p>
        </>
      ),
    },
    {
      id: "modifications",
      title: "Modifications",
      content: (
        <>
          <p>These Terms may be updated periodically.</p>
          <p>Continued platform usage constitutes acceptance of revised Terms.</p>
        </>
      ),
    },
  ];

  return (
    <LegalPageTemplate
      title="Terms of Use"
      subtitle="Read the rules, guidelines, and terms governing your use of the SevaSaarthi platform."
      lastUpdated="August 2026"
      sections={sections}
      currentPage="terms-of-use"
    />
  );
}
