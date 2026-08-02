"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, Search, Bookmark } from "lucide-react";
import { useState, useEffect } from "react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Problem Statement", href: "/problem-statements" },
  { label: "NGO", href: "/ngos" },
  { label: "College", href: "/colleges" },
  { label: "About Us", href: "/about" },
];

const getCookie = (name: string) => {
  const nameEQ = name + "=";
  const ca = document.cookie.split(";");
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === " ") c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
  }
  return null;
};

const eraseCookie = (name: string) => {
  document.cookie = `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT; SameSite=Strict`;
};

export default function Header() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      let loggedIn = localStorage.getItem("isLoggedIn") === "true";
      let role = localStorage.getItem("userRole");

      // Check cookies if localStorage is empty
      if (!loggedIn) {
        const cookieLoggedIn = getCookie("isLoggedIn") === "true";
        if (cookieLoggedIn) {
          loggedIn = true;
          role = getCookie("userRole");
          localStorage.setItem("isLoggedIn", "true");
          if (role) localStorage.setItem("userRole", role);
        }
      }

      setIsLoggedIn(loggedIn);
      setUserRole(role);
    }
  }, []);

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    import("@/lib/api").then(({ auth }) => {
      auth.logout().finally(() => {
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("userRole");
        eraseCookie("isLoggedIn");
        eraseCookie("userRole");
        setIsLoggedIn(false);
        setUserRole(null);
        setShowLogoutConfirm(false);
        window.location.href = "/";
      });
    });
  };

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between border-b border-gray-100 bg-white px-8 py-4">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center overflow-hidden shrink-0 select-none">
          <img src="/images-website/logo.png" alt="SevaSaarthi Logo" className="w-full h-full object-contain" />
        </div>
        <div className="leading-tight">
          <p className="text-lg font-bold text-gray-900">
            Seva<span className="text-green-700">Saarthi</span>
          </p>
          <p className="text-[11px] text-gray-400">
            Collaborate. Contribute. Create Impact.
          </p>
        </div>
      </Link>

      {/* Nav links */}
      <nav className="hidden items-center gap-8 md:flex">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`relative pb-1 text-sm font-medium transition-colors ${
                isActive
                  ? "text-green-700"
                  : "text-gray-700 hover:text-green-700"
              }`}
            >
              {link.label}
              {isActive && (
                <span className="absolute -bottom-[17px] left-0 right-0 h-[2px] bg-green-700" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Auth & Bookmarks */}
      <div className="flex items-center gap-4">
        {/* Bookmark Icon Link (to the left of login/logout buttons) */}
        <Link
          href="/bookmarks"
          title="View Bookmarked Projects"
          className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all cursor-pointer ${
            pathname === "/bookmarks"
              ? "border-green-700 bg-green-50 text-green-700"
              : "border-gray-200 text-gray-600 hover:border-green-700 hover:text-green-700 hover:bg-green-50/30"
          }`}
        >
          <Bookmark className="h-5 w-5" />
        </Link>

        {isLoggedIn ? (
          <>
            <Link
              href={userRole === "NGO" ? "/ngo-portal" : userRole === "COLLEGE" ? "/college-portal" : userRole === "ADMIN" ? "/admin/dashboard" : "/"}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 border border-green-200 hover:bg-green-100 transition-colors"
            >
              <div className="h-6 w-6 rounded-full bg-green-700 flex items-center justify-center text-white text-[11px] font-bold">
                {userRole === "NGO" ? "NG" : userRole === "COLLEGE" ? "CO" : userRole === "ADMIN" ? "AD" : "ST"}
              </div>
              <span className="text-xs font-semibold text-green-800">
                {userRole === "NGO" ? "NGO Portal" : userRole === "COLLEGE" ? "College Portal" : userRole === "ADMIN" ? "Admin Portal" : "Student Portal"}
              </span>
            </Link>
            <button
              onClick={handleLogout}
              className="rounded-full border border-red-600 px-5 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 cursor-pointer"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              href="/login"
              className="rounded-full border border-green-700 px-5 py-2 text-sm font-medium text-green-700 transition-colors hover:bg-green-50 cursor-pointer flex items-center justify-center"
            >
              Login
            </Link>
            <Link href="/register" className="rounded-full bg-green-700 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-green-800">
              Register
            </Link>
          </>
        )}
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
    </header>
  );
}