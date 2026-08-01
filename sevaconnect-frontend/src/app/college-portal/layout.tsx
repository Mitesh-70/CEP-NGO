"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { getSocket, disconnectSocket } from "@/lib/socket";
import { CollegePortalContext } from "./_shared/CollegePortalContext";
import { formatRelativeTime, eraseCookie } from "./_shared/utils";
import {
  LayoutDashboard, User, FileText, Folder, MessageSquare, ChevronDown,
  ChevronLeft, ChevronRight, LogOut, Home, Menu, Bell, Search, GraduationCap, Heart,
  Settings
} from "lucide-react";

const menuItems = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/college-portal/dashboard" },
  { label: "Profile", icon: User, href: "/college-portal/profile" },
  { label: "Problem Statements", icon: FileText, href: "/college-portal/problem-statements" },
  { label: "Documents", icon: Folder, href: "/college-portal/documents" },
  { label: "Message", icon: MessageSquare, href: "/college-portal/chat" },
];

export default function CollegePortalLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [myUserId, setMyUserId] = useState("");
  const [myName, setMyName] = useState("");
  const [myProfileImage, setMyProfileImage] = useState("");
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
            setMyName(me.name || "College Account");
            setMyProfileImage(me.profileImage || "");
            
            // Prefetch everything in the background so it loads instantly when needed
            import("@/lib/api").then(({ colleges, chat, problemStatements, documentApi }) => {
              colleges.getProfile();
              colleges.getDashboard();
              chat.getConversations();
              problemStatements.getAll();
              documentApi.getMyDocuments();
            });
          }
        })
        .catch(() => {
          localStorage.removeItem("isLoggedIn");
          localStorage.removeItem("userRole");
          router.push("/login");
        });
    });
  }, [router]);

  const loadBadge = (forceRefresh = false) => {
    import("@/lib/api").then(({ chat }) => {
      chat.getConversations(forceRefresh)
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
    const interval = setInterval(() => loadBadge(true), 30000);
    
    const handleChatUpdated = () => loadBadge(false);
    window.addEventListener("chatUpdated", handleChatUpdated);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener("chatUpdated", handleChatUpdated);
    };
  }, [authorized]);

  // Keep notification badge live via socket
  useEffect(() => {
    if (!authorized || !myUserId) return;
    const socket = getSocket();
    const handleNewMessage = (msg: { senderId: string }) => {
      if (msg.senderId === myUserId) return;
      loadBadge(true);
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
        window.location.href = "/";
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
      <div className="flex h-screen bg-[#f9fafb] font-sans">
        {/* Sidebar */}
        <aside
          className={`${sidebarRetracted ? "w-[80px]" : "w-[260px]"} bg-[#F0F7FF] flex flex-col justify-between p-5 transition-all duration-300 ease-in-out shrink-0 relative`}
        >
          {/* Toggle Button in top section on boundary between sidebar and main screen */}
          <button
            onClick={() => setSidebarRetracted(!sidebarRetracted)}
            className="absolute -right-4 top-7 z-30 h-8 w-8 rounded-full bg-white border border-slate-200/90 shadow-md hover:shadow-lg flex items-center justify-center text-slate-600 hover:text-blue-700 hover:bg-slate-50 transition-all duration-200 hover:scale-110 cursor-pointer focus:outline-none"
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
                  <img src="/images-website/logo.png" alt="SevaSaarthi Logo" className="w-full h-full object-contain" />
                </Link>
              </div>
            ) : (
              <div className="flex items-center justify-between w-full select-none">
                <Link href="/" className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center overflow-hidden shrink-0 select-none">
                    <img src="/images-website/logo.png" alt="SevaSaarthi Logo" className="w-full h-full object-contain" />
                  </div>
                  <div className="leading-tight">
                    <span className="text-2xl font-bold tracking-tight block text-blue-700">Seva<span className="text-gray-900">Saarthi</span></span>
                  </div>
                </Link>
              </div>
            )}

            {!sidebarRetracted && (
              <div className="text-[11px] font-bold text-blue-700/60 tracking-widest uppercase mt-8 mb-4 select-none">
                College Dashboard
              </div>
            )}

            <nav className={`flex flex-col gap-1.5 ${sidebarRetracted ? "mt-8" : "mt-2"}`}>
              {menuItems.map(item => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                const hasNotification = item.href === "/college-portal/chat" && unreadCount > 0;
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`group relative flex items-center rounded-xl text-[15px] font-semibold transition-all duration-150 cursor-pointer ${
                      sidebarRetracted ? "w-11 h-11 justify-center mx-auto" : "w-full py-3 px-4 gap-3.5"
                    } ${isActive ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}`}
                  >
                    <div className="relative flex shrink-0">
                      <Icon className="h-5 w-5" strokeWidth={2.2} />
                      {hasNotification && (
                        <span className="absolute rounded-full bg-red-500 border-2 border-white h-2.5 w-2.5 -top-0.5 -right-0.5"></span>
                      )}
                    </div>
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
                <button onClick={() => setProfileDropdownOpen(!profileDropdownOpen)} className="flex items-center justify-center w-11 h-11 rounded-xl text-gray-500 hover:bg-blue-100 hover:text-blue-700 transition cursor-pointer">
                  <Settings className="h-5 w-5 shrink-0" />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)} 
                className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-blue-100 transition cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-blue-200 border border-blue-300 flex items-center justify-center text-sm font-bold text-blue-800 overflow-hidden">
                    {myProfileImage ? (
                      <img src={myProfileImage} alt={myName} className="w-full h-full object-cover" />
                    ) : (
                      myName.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-gray-900 leading-tight group-hover:text-blue-700 transition-colors">Settings</p>
                    <p className="text-xs text-gray-500 font-semibold mt-0.5 truncate max-w-[120px]">{myName}</p>
                  </div>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-400 group-hover:text-blue-700" />
              </button>
            )}

            {profileDropdownOpen && (
              <div className={`absolute bottom-full mb-2 bg-white border border-slate-150 rounded-xl shadow-xl py-2 z-50 overflow-hidden min-w-[180px] ${sidebarRetracted ? "left-12 bottom-0 mb-0" : "left-0 w-full"}`}>
                <Link href="/" onClick={() => setProfileDropdownOpen(false)} className="flex items-center gap-2 w-full text-left px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-slate-50 transition-colors">
                  <Home className="h-4 w-4 text-gray-400" /> Back to Home
                </Link>
                <button onClick={handleLogout} className="flex items-center gap-2 w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors">
                  <LogOut className="h-4 w-4 text-red-500" /> Logout
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Main panel */}
        <div className="flex-grow flex flex-col bg-white relative min-w-0 overflow-hidden rounded-tl-3xl shadow-[-10px_0_15px_-3px_rgba(0,0,0,0.05)] border-l border-slate-100" style={{height: '100vh'}}>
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
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-gray-900 hover:bg-slate-50 transition cursor-pointer"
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
