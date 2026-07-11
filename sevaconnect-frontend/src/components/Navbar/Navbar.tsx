// src/components/Navbar/Navbar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Sprout } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Problem Statement", href: "/problem-statements" },
  { label: "NGO", href: "/ngos" },
  { label: "College", href: "/colleges" },
  { label: "About Us", href: "/about" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#15803D]">
            <Sprout className="h-5 w-5 text-white" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-lg font-bold text-gray-900">
              Seva<span className="text-[#15803D]">Saarthi</span>
            </span>
            <span className="text-[11px] text-gray-400">
              Collaborate. Contribute. Create Impact.
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-gray-600 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative pb-1 transition-colors duration-200 hover:text-[#15803D] ${
                  isActive
                    ? "text-[#15803D] after:absolute after:-bottom-[13px] after:left-0 after:h-[2px] after:w-full after:bg-[#15803D]"
                    : ""
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <div className="relative hidden lg:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search NGOs..."
              className="w-56 rounded-full border border-gray-200 bg-white py-2 pl-9 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/20"
            />
          </div>

          <Link
            href="/login"
            className="rounded-lg border border-[#15803D] px-4 py-2 text-sm font-medium text-[#15803D] transition-colors duration-300 hover:bg-[#15803D]/5"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-[#15803D] px-4 py-2 text-sm font-medium text-white transition-colors duration-300 hover:bg-[#116932]"
          >
            Register
          </Link>
        </div>
      </div>
    </header>
  );
}