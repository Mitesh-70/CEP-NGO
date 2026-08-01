"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { eraseCookie } from "../ngo-portal/_shared/utils";
import {
  LayoutDashboard, Users, FileText, CheckSquare, Bell, LogOut, ChevronLeft, ChevronRight, FileBarChart, History, School, Building2,
  Settings, Home, ChevronDown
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
  const [myName, setMyName] = useState("");
  const [myProfileImage, setMyProfileImage] = useState("");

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
          localStorage.setItem("isLoggedIn", "true");
          localStorage.setItem("userRole", "ADMIN");
          setAuthorized(true);
          setMyName(me.name || "System Admin");
          setMyProfileImage(me.profileImage || "");
        }
      })
      .catch(() => {
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("userRole");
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
      window.location.href = "/";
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
    <div className="flex h-screen bg-[#f9fafb] font-sans">
      {/* Sidebar */}
      <aside
        className={`${sidebarRetracted ? "w-[80px]" : "w-[260px]"} bg-slate-50 flex flex-col justify-between p-5 transition-all duration-300 ease-in-out shrink-0 relative`}
      >
        {/* Toggle Button in top section on boundary between sidebar and main screen */}
        <button
          onClick={() => setSidebarRetracted(!sidebarRetracted)}
          className="absolute -right-4 top-7 z-30 h-8 w-8 rounded-full bg-white border border-slate-200/90 shadow-md hover:shadow-lg flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all duration-200 hover:scale-110 cursor-pointer focus:outline-none"
          title={sidebarRetracted ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarRetracted ? (
            <ChevronRight className="h-4.5 w-4.5 stroke-[2.2]" />
          ) : (
            <ChevronLeft className="h-4.5 w-4.5 stroke-[2.2]" />
          )}
        </button>

        <div className="flex flex-col relative z-10">
          {sidebarRetracted ? (
            <div className="flex flex-col items-center select-none">
              <Link href="/" className="h-10 w-10 flex items-center justify-center overflow-hidden shrink-0">
                <img src="/images-website/logo.png" alt="Logo" className="w-full h-full object-contain" />
              </Link>
            </div>
          ) : (
            <div className="flex items-center justify-between w-full select-none">
              <Link href="/" className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center overflow-hidden shrink-0 select-none">
                  <img src="/images-website/logo.png" alt="Logo" className="w-full h-full object-contain" />
                </div>
                <div className="leading-tight">
                  <span className="text-2xl font-bold tracking-tight block text-slate-800">Admin<span className="text-slate-500">Portal</span></span>
                </div>
              </Link>
            </div>
          )}

          {!sidebarRetracted && (
            <div className="text-[11px] font-bold text-slate-500 tracking-widest uppercase mt-8 mb-4 select-none">
              Admin Dashboard
            </div>
          )}

          <nav className={`flex flex-col gap-1.5 ${sidebarRetracted ? "mt-8" : "mt-2"}`}>
            {menuItems.map(item => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group relative flex items-center rounded-xl text-[15px] font-semibold transition-all duration-150 cursor-pointer ${
                    sidebarRetracted ? "w-11 h-11 justify-center mx-auto" : "w-full py-3 px-4 gap-3.5"
                  } ${isActive ? "bg-slate-200 text-slate-800" : "text-slate-600 hover:bg-slate-100 hover:text-slate-800"}`}
                >
                  <Icon className="h-5 w-5 shrink-0" strokeWidth={2.2} />
                  {!sidebarRetracted && item.label}
                  {sidebarRetracted && (
                    <div className="absolute left-full ml-4 px-2.5 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-[100] shadow-md pointer-events-none">
                      {item.label}
                      <div className="absolute top-1/2 -left-1 -translate-y-1/2 border-[5px] border-transparent border-r-slate-800"></div>
                    </div>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="relative mt-auto pt-4" ref={profileRef}>
          {sidebarRetracted ? (
            <div className="flex flex-col gap-2 items-center">
              <button onClick={() => setProfileDropdownOpen(!profileDropdownOpen)} className="flex items-center justify-center w-11 h-11 rounded-xl text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition cursor-pointer">
                <Settings className="h-5 w-5 shrink-0" />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)} 
              className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-200 transition cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-slate-300 border border-slate-400 flex items-center justify-center text-sm font-bold text-slate-800 overflow-hidden">
                  {myProfileImage ? (
                    <img src={myProfileImage} alt={myName} className="w-full h-full object-cover" />
                  ) : (
                    myName.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-slate-900 leading-tight group-hover:text-slate-800 transition-colors">Settings</p>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5 truncate max-w-[120px]">{myName}</p>
                </div>
              </div>
              <ChevronDown className="h-4 w-4 text-slate-500 group-hover:text-slate-800" />
            </button>
          )}

          {profileDropdownOpen && (
            <div className={`absolute bottom-full mb-2 bg-white border border-slate-150 rounded-xl shadow-xl py-2 z-50 overflow-hidden min-w-[180px] ${sidebarRetracted ? "left-12 bottom-0 mb-0" : "left-0 w-full"}`}>
              <Link href="/" onClick={() => setProfileDropdownOpen(false)} className="flex items-center gap-2 w-full text-left px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
                <Home className="h-4 w-4 text-slate-400" /> Back to Home
              </Link>
              <button onClick={() => setShowLogoutConfirm(true)} className="flex items-center gap-2 w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors">
                <LogOut className="h-4 w-4 text-red-500" /> Logout
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main panel */}
      <div className="flex-grow flex flex-col bg-white relative min-w-0 overflow-hidden rounded-tl-3xl shadow-[-10px_0_15px_-3px_rgba(0,0,0,0.05)] border-l border-slate-200" style={{height: '100vh'}}>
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
              <button onClick={() => setShowLogoutConfirm(false)} className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-gray-900 rounded-xl text-sm font-semibold">Cancel</button>
              <button onClick={confirmLogout} className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-semibold">Logout</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
