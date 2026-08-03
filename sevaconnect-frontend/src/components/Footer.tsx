"use client";

import Link from "next/link";
import { Send } from "lucide-react";

export default function Footer() {
  return (
    <footer className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-16 mb-8 relative z-10">
      <div className="bg-[#F8FAF9] border border-slate-200/60 rounded-[32px] p-8 md:p-12 relative overflow-hidden">
        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 relative z-10">
          
          {/* Brand Info Area (Left) */}
          <div className="lg:col-span-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 select-none">
                <img src="/images-website/logo.png" alt="SevaSaarthi Logo" className="h-10 w-10 object-contain" />
                <div className="leading-tight">
                  <p className="text-xl font-extrabold text-gray-900">
                    Seva<span className="text-green-700">Saarthi</span>
                  </p>
                  <p className="text-[10px] text-slate-400 font-bold tracking-wide">
                    Collaborate. Contribute. Create Impact.
                  </p>
                </div>
              </div>
              <p className="text-sm text-slate-600 mt-6 leading-relaxed max-w-sm font-medium">
                Bridging NGOs and colleges to collaborate on meaningful projects and build a stronger, better tomorrow.
              </p>
            </div>
          </div>

          {/* Vertical Divider (only large screens) */}
          <div className="hidden lg:block lg:col-span-1 w-[1px] bg-slate-200/80 my-2 justify-self-center" />

          {/* Links & Subscriptions Area (Right) */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-12 gap-8 lg:gap-10">
            
            {/* Quick Links Column */}
            <div className="sm:col-span-3">
              <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Quick Links</h4>
              <div className="h-[2px] w-6 bg-green-700 mt-1.5 mb-4" />
              <ul className="flex flex-col gap-2.5">
                <li>
                  <Link href="/" className="text-slate-600 hover:text-green-700 text-[14px] font-semibold transition">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="text-slate-600 hover:text-green-700 text-[14px] font-semibold transition">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/problem-statements" className="text-slate-600 hover:text-green-700 text-[14px] font-semibold transition">
                    Problem Statement
                  </Link>
                </li>
                <li>
                  <Link href="/about#contact" className="text-slate-600 hover:text-green-700 text-[14px] font-semibold transition">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* For NGOs Column */}
            <div className="sm:col-span-2">
              <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider">For NGOs</h4>
              <div className="h-[2px] w-6 bg-green-700 mt-1.5 mb-4" />
              <ul className="flex flex-col gap-2.5">
                <li>
                  <Link href="/register/ngo" className="text-slate-600 hover:text-green-700 text-[14px] font-semibold transition">
                    Register NGO
                  </Link>
                </li>
                <li>
                  <Link href="/colleges" className="text-slate-600 hover:text-green-700 text-[14px] font-semibold transition">
                    Colleges
                  </Link>
                </li>
              </ul>
            </div>

            {/* For Colleges Column */}
            <div className="sm:col-span-3">
              <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider">For Colleges</h4>
              <div className="h-[2px] w-6 bg-green-700 mt-1.5 mb-4" />
              <ul className="flex flex-col gap-2.5">
                <li>
                  <Link href="/register/college" className="text-slate-600 hover:text-green-700 text-[14px] font-semibold transition">
                    Register College
                  </Link>
                </li>
                <li>
                  <Link href="/ngos" className="text-slate-600 hover:text-green-700 text-[14px] font-semibold transition">
                    NGOs
                  </Link>
                </li>
              </ul>
            </div>

            {/* Stay Updated Column */}
            <div className="sm:col-span-4">
              <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Stay Updated</h4>
              <div className="h-[2px] w-6 bg-green-700 mt-1.5 mb-4" />
              <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                Subscribe to our newsletter to get the latest updates on projects and events.
              </p>
              
              <form onSubmit={(e) => e.preventDefault()} className="flex items-center mt-4 border border-slate-200/80 rounded-xl bg-white p-1 shadow-2xs w-full max-w-[240px]">
                <input
                  type="email"
                  placeholder="Enter email address"
                  className="px-2 py-1.5 text-[11px] text-gray-700 bg-transparent placeholder-slate-450 focus:outline-none w-full font-medium"
                />
                <button type="submit" className="p-2 bg-[#15803D] hover:bg-green-800 text-white rounded-lg transition shrink-0 cursor-pointer">
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>

              {/* Social Media Logos (Unclickable) */}
              <div className="mt-6 relative z-10">
                <h5 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-3">Follow Us</h5>
                <div className="flex items-center gap-3">
                  <div
                    title="LinkedIn"
                    className="h-8 w-8 bg-[#0077B5] text-white flex items-center justify-center shadow-sm overflow-hidden pointer-events-none cursor-default select-none"
                    style={{ borderRadius: "50%" }}
                  >
                    <svg className="h-4.5 w-4.5 fill-white" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                    </svg>
                  </div>
                  <div
                    title="Instagram"
                    className="h-8 w-8 bg-gradient-to-tr from-[#f97316] via-[#ec4899] to-[#8b5cf6] text-white flex items-center justify-center shadow-sm overflow-hidden pointer-events-none cursor-default select-none"
                    style={{ borderRadius: "50%" }}
                  >
                    <svg className="h-4.5 w-4.5 stroke-white fill-none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                    </svg>
                  </div>
                  <div
                    title="Twitter"
                    className="h-8 w-8 bg-[#1DA1F2] text-white flex items-center justify-center shadow-sm overflow-hidden pointer-events-none cursor-default select-none"
                    style={{ borderRadius: "50%" }}
                  >
                    <svg className="h-4.5 w-4.5 fill-white" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                  </div>
                  <div
                    title="YouTube"
                    className="h-8 w-8 bg-[#FF0000] text-white flex items-center justify-center shadow-sm overflow-hidden pointer-events-none cursor-default select-none"
                    style={{ borderRadius: "50%" }}
                  >
                    <svg className="h-4.5 w-4.5 fill-white" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.11C19.52 3.5 12 3.5 12 3.5s-7.52 0-9.388.503a3.003 3.003 0 0 0-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 0 0 2.11 2.11C4.48 20.5 12 20.5 12 20.5s7.52 0 9.388-.503a3.003 3.003 0 0 0 2.11-2.11c.502-1.87.502-5.837.502-5.837s0-3.967-.502-5.837zm-14.17 9.59V8.25l6.75 3.75-6.75 3.75z"/>
                    </svg>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Bottom copyright section */}
        <div className="border-t border-slate-200/80 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 relative z-10 text-xs font-semibold text-slate-500">
          <div>
            <p>© 2026 <span className="text-green-700 font-bold">SevaSaarthi</span>. All rights reserved.</p>
            <p className="mt-1 text-[11px] text-slate-400 font-medium">
              Illustrations by{" "}
              <a
                href="https://storyset.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-600 hover:text-green-700 underline font-semibold transition"
              >
                Storyset
              </a>
              .
            </p>
          </div>
          <div className="flex items-center gap-4 select-none">
            <Link href="/privacy-policy" className="text-slate-500 hover:text-green-700 transition">Privacy Policy</Link>
            <span className="text-slate-300">|</span>
            <Link href="/terms-of-use" className="text-slate-500 hover:text-green-700 transition">Terms of Use</Link>
            <span className="text-slate-300">|</span>
            <Link href="/cookies-policy" className="text-slate-500 hover:text-green-700 transition">Cookies Policy</Link>
          </div>
        </div>

        {/* Blended and aligned Human-Robot Connection Watermark (Left) */}
        <div className="absolute left-0 bottom-0 pointer-events-none select-none h-64 w-80 opacity-[0.22] lg:opacity-[0.28] z-0 -translate-x-8 translate-y-6 mix-blend-multiply">
          <img 
            src="/images-website/footer_tech_hands.png" 
            alt="Human-Robot connection illustration" 
            className="w-full h-full object-contain object-bottom-left" 
            style={{ mixBlendMode: "multiply" }}
          />
        </div>

        {/* Blended and aligned Leaf Illustration Background Watermark */}
        <div className="absolute right-0 bottom-0 pointer-events-none select-none h-72 w-72 opacity-[0.35] lg:opacity-[0.45] z-0 translate-x-3 translate-y-3 mix-blend-multiply">
          <img 
            src="/images-website/footer_leaf.png" 
            alt="Leaf illustration" 
            className="w-full h-full object-contain object-bottom-right" 
            style={{ mixBlendMode: "multiply" }}
          />
        </div>

      </div>
    </footer>
  );
}
