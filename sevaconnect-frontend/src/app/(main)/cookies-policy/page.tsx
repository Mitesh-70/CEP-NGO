import React from "react";
import LegalPageTemplate, { LegalSection } from "@/components/legal/LegalPageTemplate";
import { Settings, ShieldCheck, Activity, Settings2, Cookie, CheckCircle2 } from "lucide-react";
import { Metadata } from "next";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cookie Policy | SevaSaarthi",
  description: "Learn about how SevaSaarthi uses cookies to improve website functionality and user experience.",
  alternates: {
    canonical: "/cookies-policy",
  },
};

export default function CookiesPolicyPage() {
  const sections: LegalSection[] = [
    {
      id: "what-are-cookies",
      title: "What Are Cookies?",
      content: (
        <p>
          Cookies are small text files stored on your device that help improve website functionality and user experience.
        </p>
      ),
    },
    {
      id: "cookies-we-use",
      title: "Cookies We Use",
      content: (
        <div className="space-y-6 mt-4">
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col md:flex-row gap-6">
            <div className="md:w-1/3">
              <div className="flex items-center gap-3 mb-2">
                <ShieldCheck className="w-6 h-6 text-green-600" />
                <h4 className="text-lg font-bold text-gray-900 m-0">Essential Cookies</h4>
              </div>
              <p className="text-sm text-slate-500 m-0">These cookies cannot be disabled.</p>
            </div>
            <div className="md:w-2/3">
              <p className="font-semibold text-gray-800 text-sm mb-3">Required for:</p>
              <ul className="grid sm:grid-cols-2 gap-y-2 gap-x-4 text-sm m-0 p-0 list-none">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Login</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Authentication</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Session Management</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Security</li>
              </ul>
            </div>
          </div>

          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col md:flex-row gap-6">
            <div className="md:w-1/3">
              <div className="flex items-center gap-3 mb-2">
                <Settings2 className="w-6 h-6 text-blue-500" />
                <h4 className="text-lg font-bold text-gray-900 m-0">Functional Cookies</h4>
              </div>
            </div>
            <div className="md:w-2/3">
              <p className="font-semibold text-gray-800 text-sm mb-3">Used to:</p>
              <ul className="grid sm:grid-cols-2 gap-y-2 gap-x-4 text-sm m-0 p-0 list-none">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-500" /> Remember preferences</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-500" /> Maintain language settings</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-500" /> Improve usability</li>
              </ul>
            </div>
          </div>

          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col md:flex-row gap-6">
            <div className="md:w-1/3">
              <div className="flex items-center gap-3 mb-2">
                <Activity className="w-6 h-6 text-purple-500" />
                <h4 className="text-lg font-bold text-gray-900 m-0">Analytics Cookies</h4>
              </div>
            </div>
            <div className="md:w-2/3">
              <p className="font-semibold text-gray-800 text-sm mb-3">Used to understand:</p>
              <ul className="grid sm:grid-cols-2 gap-y-2 gap-x-4 text-sm mb-4 p-0 list-none">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-500" /> Visitor traffic</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-500" /> Popular pages</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-500" /> Platform performance</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-500" /> User engagement</li>
              </ul>
              <div className="bg-green-50 border border-green-200 text-green-800 p-3 rounded-lg text-sm font-medium">
                Analytics data is aggregated and does not personally identify users.
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "third-party-cookies",
      title: "Third-Party Cookies",
      content: (
        <p>
          Certain third-party services integrated with SevaSaarthi may also place cookies, including analytics and hosting providers.
        </p>
      ),
    },
    {
      id: "managing-cookies",
      title: "Managing Cookies",
      content: (
        <>
          <p className="mb-4">Most browsers allow users to:</p>
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <ul className="grid sm:grid-cols-2 gap-y-3 gap-x-6 m-0 p-0 list-none">
              <li className="flex items-start gap-3">
                <Settings className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
                <span className="text-sm font-medium text-slate-800">View stored cookies</span>
              </li>
              <li className="flex items-start gap-3">
                <Settings className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
                <span className="text-sm font-medium text-slate-800">Delete cookies</span>
              </li>
              <li className="flex items-start gap-3">
                <Settings className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
                <span className="text-sm font-medium text-slate-800">Block future cookies</span>
              </li>
              <li className="flex items-start gap-3">
                <Settings className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
                <span className="text-sm font-medium text-slate-800">Configure cookie preferences</span>
              </li>
            </ul>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-xl mt-6 text-sm font-medium">
            <strong>Warning:</strong> Disabling essential cookies may affect platform functionality.
          </div>
        </>
      ),
    },
    {
      id: "updates",
      title: "Updates",
      content: (
        <>
          <p>This Cookie Policy may be updated from time to time.</p>
          <p>Continued use of SevaSaarthi indicates acceptance of any revisions.</p>
        </>
      ),
    },
  ];

  return (
    <LegalPageTemplate
      title="Cookie Policy"
      subtitle="Learn about how we use cookies and similar technologies to improve your experience."
      lastUpdated="August 2026"
      sections={sections}
      currentPage="cookies-policy"
    />
  );
}
