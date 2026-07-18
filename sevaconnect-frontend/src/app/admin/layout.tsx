"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { eraseCookie } from "../ngo-portal/_shared/utils";
import {
  LayoutDashboard, Users, FileText, CheckSquare, Bell, LogOut, PanelLeftClose, PanelLeftOpen, FileBarChart, History, School, Building2
} from "lucide-react";
import { admin, auth } from "@/lib/api";

const menuItems = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/admin/dashboard" },
  { label: "NGOs", icon: Building2, href: "/admin/ngos" },
  { label: "Colleges", icon: School, href: "/admin/colleges" },
  { label: "Problem Statements", icon: FileText, href: "/admin/problem-statements" },
  { label: "Pending Updates", icon: CheckSquare, href: "/admin/pending-updates" },
  { label: "Users", icon: Users, href: "/admin/users" },
  { label: "Documents", icon: FileText, href: "/admin/documents" },
  { label: "Analytics", icon: FileBarChart, href: "/admin/analytics" },
  { label: "Audit Log", icon: History, href: "/admin/audit-log" },
];

export default function AdminPortalLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [sidebarRetracted, setSidebarRetracted] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    auth.me()
      .then((me) => {
        if (me.role !== "ADMIN") {
          router.push("/login");
        } else {
          setAuthorized(true);
        }
      })
      .catch(() => {
        router.push("/login");
      });
  }, [router]);

  const confirmLogout = () => {
    auth.logout().finally(() => {
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("userRole");
      eraseCookie("isLoggedIn");
      eraseCookie("userRole");
      setShowLogoutConfirm(false);
      window.location.href = "/login";
    });
  };

  if (!authorized) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full border-4 border-green-700 border-t-transparent animate-spin"></div>
          <p className="text-slate-500 font-semibold text-base">Verifying admin session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-[#f9fafb] font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className={`${sidebarRetracted ? "w-[85px] px-3.5 py-6" : "w-[280px] p-6"} h-screen bg-white border-r border-slate-200/80 text-slate-800 shrink-0 flex flex-col justify-between transition-all duration-300 sticky top-0`}>
        <div className="flex flex-col">
          {sidebarRetracted ? (
            <div className="flex flex-col items-center gap-4 w-full select-none">
              <Link href="/">
                <div className="flex h-11 w-11 items-center justify-center overflow-hidden shrink-0 select-none">
                  <img src="/images-website/short logo.png" alt="Logo" className="w-full h-full object-contain" />
                </div>
              </Link>
              <button onClick={() => setSidebarRetracted(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition cursor-pointer">
                <PanelLeftOpen className="h-5.5 w-5.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between w-full select-none">
              <Link href="/" className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center overflow-hidden shrink-0 select-none">
                  <img src="/images-website/logo.png" alt="Logo" className="w-full h-full object-contain" />
                </div>
                <div className="leading-tight">
                  <span className="text-2xl font-bold tracking-tight block text-gray-900">Admin<span className="text-[#15803D]">Portal</span></span>
                </div>
              </Link>
              <button onClick={() => setSidebarRetracted(true)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition cursor-pointer">
                <PanelLeftClose className="h-5.5 w-5.5" />
              </button>
            </div>
          )}

          <nav className={`flex flex-col gap-1.5 ${sidebarRetracted ? "mt-8" : "mt-8"}`}>
            {menuItems.map(item => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={sidebarRetracted ? item.label : undefined}
                  className={`flex items-center rounded-xl text-[14px] font-semibold transition-all duration-150 cursor-pointer ${
                    sidebarRetracted ? "w-11 h-11 justify-center mx-auto" : "w-full py-3 px-4 gap-3.5"
                  } ${isActive ? "bg-[#E8F5E9] text-[#15803D] shadow-2xs" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
                >
                  <Icon className="h-5 w-5 shrink-0" strokeWidth={2.2} />
                  {!sidebarRetracted && item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className={`flex flex-col gap-1.5 border-t border-slate-100 pt-4 ${sidebarRetracted ? "items-center" : ""}`}>
          <button onClick={() => setShowLogoutConfirm(true)} className={`flex items-center rounded-xl text-red-500 hover:bg-red-50 transition cursor-pointer ${sidebarRetracted ? "w-11 h-11 justify-center mx-auto" : "w-full py-3 px-4 gap-3.5"}`}>
            <LogOut className="h-5 w-5 shrink-0" />
            {!sidebarRetracted && <span className="font-semibold text-[14px]">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main panel */}
      <div className="flex-grow flex flex-col bg-[#f9fafb] relative min-w-0 overflow-hidden" style={{height: '100vh'}}>
        <header className="h-16 border-b border-gray-100 bg-white flex items-center justify-between px-8 z-30 shadow-xs shrink-0">
          <div className="text-lg font-bold text-slate-700">SevaConnect Administration</div>

          <div className="flex items-center gap-5">
            <button className="h-11 w-11 border border-slate-100 hover:bg-slate-50 flex items-center justify-center rounded-xl text-gray-500 hover:text-gray-800 transition relative cursor-pointer">
              <Bell className="h-5.5 w-5.5" />
            </button>

            <div className="relative" ref={profileRef}>
              <button onClick={() => setProfileDropdownOpen(!profileDropdownOpen)} className="flex items-center gap-3.5 hover:bg-slate-50 p-2 rounded-xl border border-slate-100/30 transition cursor-pointer">
                <div className="h-9 w-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-sm font-bold text-slate-700">AD</div>
                <div className="text-left hidden sm:block">
                  <p className="text-sm font-bold text-gray-900 leading-tight">System Admin</p>
                </div>
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-lg py-2.5 z-50">
                  <button onClick={() => setShowLogoutConfirm(true)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50">Logout</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="flex-grow min-h-0 overflow-y-auto p-6 md:p-8 flex flex-col">
          {children}
        </div>
      </div>

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900">Confirm Logout</h3>
            <p className="text-sm text-slate-500 mt-2">Are you sure you want to logout?</p>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowLogoutConfirm(false)} className="px-4 py-2 border rounded-xl text-sm font-semibold">Cancel</button>
              <button onClick={confirmLogout} className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-semibold">Logout</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
