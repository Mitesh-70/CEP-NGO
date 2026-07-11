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

export default function Header() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const val = localStorage.getItem("isLoggedIn");
      setIsLoggedIn(val === "true");
    }
  }, []);

  const handleLogin = () => {
    localStorage.setItem("isLoggedIn", "true");
    setIsLoggedIn(true);
    window.location.reload();
  };

  const handleLogout = () => {
    localStorage.setItem("isLoggedIn", "false");
    setIsLoggedIn(false);
    window.location.reload();
  };

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between border-b border-gray-100 bg-white px-8 py-4">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-700">
          <Leaf className="h-5 w-5 text-white" />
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
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 border border-green-200">
              <div className="h-6 w-6 rounded-full bg-green-700 flex items-center justify-center text-white text-[11px] font-bold">
                ST
              </div>
              <span className="text-xs font-semibold text-green-800">Student Portal</span>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-full border border-red-600 px-5 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 cursor-pointer"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <button
              onClick={handleLogin}
              className="rounded-full border border-green-700 px-5 py-2 text-sm font-medium text-green-700 transition-colors hover:bg-green-50 cursor-pointer"
            >
              Login
            </button>
            <Link href="/register" className="rounded-full bg-green-700 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-green-800">
              Register
            </Link>
          </>
        )}
      </div>
    </header>
  );
}