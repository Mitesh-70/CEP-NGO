"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { getSocket, disconnectSocket } from "@/lib/socket";
import { CollegePortalContext } from "./_shared/CollegePortalContext";
import { formatRelativeTime, eraseCookie } from "./_shared/utils";
import {
  LayoutDashboard, User, FileText, Folder,
  MessageSquare, ChevronDown, LogOut, Home, Menu, Bell,
  Plus, GraduationCap, Heart, PanelLeftClose, PanelLeftOpen,
} from "lucide-react";

const menuItems = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/college-portal/dashboard" },
  { label: "Profile", icon: User, href: "/college-portal/profile" },
  { label: "Problem Statements", icon: FileText, href: "/college-portal/problem-statements" },
  { label: "Documents", icon: Folder, href: "/college-portal/documents" },
  { label: "Message / Chat", icon: MessageSquare, href: "/college-portal/chat" },
];

export default function CollegePortalLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [myUserId, setMyUserId] = useState("");
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsDropdownOpen, setNotificationsDropdownOpen] = useState(false);
  const [sidebarRetracted, setSidebarRetracted] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const notificationsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target as Node)
      ) {
        setNotificationsDropdownOpen(false);
      }
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    import("@/lib/api").then(({ auth }) => {
      auth.me()
        .then((me) => {
          if (me.role !== "COLLEGE_REP") {
            router.push("/login");
          } else {
            localStorage.setItem("isLoggedIn", "true");
            localStorage.setItem("userRole", "COLLEGE");
            localStorage.setItem("myUserId", me.userId);
            setAuthorized(true);
            setMyUserId(me.userId);
          }
        })
        .catch(() => {
          localStorage.removeItem("isLoggedIn");
          localStorage.removeItem("userRole");
          router.push("/login");
        });
    });
  }, [router]);

  const loadBadge = () => {
    import("@/lib/api").then(({ chat }) => {
      chat.getConversations()
        .then((convs: any[]) => {
          const total = convs.reduce((acc: number, c: any) => acc + (c.unreadCount || 0), 0);
          setUnreadCount(total);
        })
        .catch(() => {});
    });
  };

  useEffect(() => {
    if (!authorized) return;
    loadBadge();
    const interval = setInterval(loadBadge, 10000);
    return () => clearInterval(interval);
  }, [authorized]);

  // Keep notification badge live via socket
  useEffect(() => {
    if (!authorized || !myUserId) return;
    const socket = getSocket();
    const handleNewMessage = (msg: { senderId: string }) => {
      if (msg.senderId === myUserId) return;
      loadBadge();
    };
    socket.on("newMessage", handleNewMessage);
    return () => { socket.off("newMessage", handleNewMessage); };
  }, [authorized, myUserId]);

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    disconnectSocket();
    import("@/lib/api").then(({ auth }) => {
      auth.logout().finally(() => {
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("userRole");
        eraseCookie("isLoggedIn");
        eraseCookie("userRole");
        setShowLogoutConfirm(false);
        window.location.href = "/login";
      });
    });
  };

  if (!authorized) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full border-4 border-blue-600 border-t-transparent animate-spin"></div>
          <p className="text-slate-500 font-semibold text-base">Verifying session...</p>
        </div>
      </div>
    );
  }

  return (
    <CollegePortalContext.Provider value={{ authorized, myUserId }}>
      <div className="h-screen flex bg-[#f9fafb] font-sans overflow-hidden">

        {/* Sidebar */}
        <aside className={`${sidebarRetracted ? "w-[85px] px-3.5 py-6" : "w-[280px] p-6"} h-screen bg-white border-r border-slate-200/80 text-slate-800 shrink-0 flex flex-col justify-between transition-all duration-300 sticky top-0`}>
          <div className="flex flex-col">
            {sidebarRetracted ? (
              <div className="flex flex-col items-center gap-4 w-full select-none">
                <Link href="/">
                  <div className="flex h-11 w-11 items-center justify-center overflow-hidden shrink-0 select-none">
                    <img src="/images-website/short logo.png" alt="SevaSaarthi Logo" className="w-full h-full object-contain" />
                  </div>
                </Link>
                <button onClick={() => setSidebarRetracted(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition cursor-pointer" title="Expand sidebar">
                  <PanelLeftOpen className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between w-full select-none">
                <Link href="/" className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center overflow-hidden shrink-0 select-none">
                    <img src="/images-website/logo.png" alt="SevaSaarthi Logo" className="w-full h-full object-contain" />
                  </div>
                  <div className="leading-tight">
                    <span className="text-2xl font-bold tracking-tight block text-gray-900">Seva<span className="text-blue-600">Saarthi</span></span>
                    <span className="text-[10px] text-slate-400 block mt-0.5 font-semibold">Collaborate. Create Impact.</span>
                  </div>
                </Link>
                <button onClick={() => setSidebarRetracted(true)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition cursor-pointer" title="Collapse sidebar">
                  <PanelLeftClose className="h-5 w-5" />
                </button>
              </div>
            )}

            {!sidebarRetracted && (
              <div className="text-[11px] font-bold text-slate-400 tracking-widest uppercase mt-12 mb-4 select-none">
                College Dashboard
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
                    title={sidebarRetracted ? item.label : undefined}
                    className={`flex items-center rounded-xl text-[15px] font-semibold transition-all duration-150 cursor-pointer ${
                      sidebarRetracted ? "w-11 h-11 justify-center mx-auto" : "w-full py-3.5 px-4 gap-3.5"
                    } ${isActive ? "bg-blue-50 text-blue-700 shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
                  >
                    <Icon className="h-5 w-5 shrink-0" strokeWidth={2.2} />
                    {!sidebarRetracted && item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className={`flex flex-col gap-1.5 border-t border-slate-100 pt-4 ${sidebarRetracted ? "items-center" : ""}`}>
            {sidebarRetracted ? (
              <button onClick={handleLogout} className="flex items-center justify-center w-11 h-11 rounded-xl text-red-500 hover:bg-red-50 transition cursor-pointer" title="Logout">
                <LogOut className="h-5 w-5 shrink-0" />
              </button>
            ) : (
              <div className="mt-2 bg-slate-50 border border-slate-100 rounded-2xl p-4 relative overflow-hidden select-none">
                <div className="h-8 w-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center mb-3">
                  <GraduationCap className="h-4 w-4 text-blue-600" />
                </div>
                <h4 className="text-xs font-bold text-gray-800 leading-tight">Knowledge is the bridge to change.</h4>
                <p className="text-[10px] text-slate-400 font-semibold mt-1">Thank you for being a changemaker!</p>
                <div className="absolute right-3.5 bottom-3.5">
                  <Heart className="h-4 w-4 text-blue-400/40 fill-transparent" />
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main panel */}
        <div className="flex-grow flex flex-col bg-[#f9fafb] relative min-w-0 overflow-hidden" style={{height: '100vh'}}>
          <header className="h-16 border-b border-gray-100 bg-white flex items-center justify-between px-8 z-30 shadow-xs shrink-0">
            <button className="text-gray-500 hover:text-gray-800 p-2 hover:bg-slate-50 rounded-lg cursor-pointer">
              <Menu className="h-6 w-6" />
            </button>

            <div className="flex items-center gap-5">
              <div className="relative" ref={notificationsRef}>
                <button
                  onClick={() => setNotificationsDropdownOpen(!notificationsDropdownOpen)}
                  className="h-11 w-11 border border-slate-100 hover:bg-slate-50 flex items-center justify-center rounded-xl text-gray-500 hover:text-gray-800 transition relative cursor-pointer"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-red-600 text-[10px] font-extrabold text-white flex items-center justify-center border-2 border-white select-none">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notificationsDropdownOpen && (
                  <div className="absolute right-0 mt-2.5 w-[350px] bg-white border border-slate-150 rounded-2xl shadow-xl py-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 pb-2.5 border-b border-slate-100 flex items-center justify-between">
                      <span className="font-extrabold text-gray-950 text-[15px]">Notifications</span>
                    </div>
                    <div className="p-6 text-center text-gray-400 text-sm font-semibold leading-relaxed">
                      {unreadCount === 0 ? "No new message notifications." : (
                        <Link href="/college-portal/chat" onClick={() => setNotificationsDropdownOpen(false)} className="text-blue-600 font-bold hover:underline">
                          View {unreadCount} unread message{unreadCount > 1 ? "s" : ""}
                        </Link>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="relative" ref={profileRef}>
                <button onClick={() => setProfileDropdownOpen(!profileDropdownOpen)} className="flex items-center gap-3.5 hover:bg-slate-50 p-2 rounded-xl border border-slate-100/30 transition cursor-pointer">
                  <div className="h-9 w-9 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-sm font-bold text-blue-700">CI</div>
                  <div className="text-left hidden sm:block">
                    <p className="text-sm font-bold text-gray-900 leading-tight">College Account</p>
                    <p className="text-xs text-gray-400 font-semibold mt-0.5">College Portal</p>
                  </div>
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-lg py-2.5 z-50">
                    <Link href="/" onClick={() => setProfileDropdownOpen(false)} className="block w-full text-left px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-slate-50">Back to Home</Link>
                    <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50">Logout</button>
                  </div>
                )}
              </div>
            </div>
          </header>

          <div className={`flex-grow min-h-0 ${pathname === "/college-portal/chat" ? "p-0 overflow-hidden flex" : "overflow-y-auto p-6 md:p-8 flex flex-col justify-between"}`}>
            {children}
          </div>
        </div>
      </div>

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-150/80 animate-in zoom-in-95 duration-150 text-left">
            <h3 className="text-lg font-bold text-gray-900">Confirm Logout</h3>
            <p className="text-sm text-slate-500 mt-2 font-medium">Are you sure you want to logout?</p>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition cursor-pointer shadow-xs"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </CollegePortalContext.Provider>
  );
}
