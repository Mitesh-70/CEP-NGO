"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, Search } from "lucide-react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Problem Statement", href: "/problem-statements" },
  { label: "NGO", href: "/ngos" },
  { label: "College", href: "/colleges" },
  { label: "About Us", href: "/about" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between border-b border-gray-100 bg-white px-8 py-4">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-700">
          <Leaf className="h-5 w-5 text-white" />
        </div>
        <div className="leading-tight">
          <p className="text-lg font-bold text-gray-900">
            Seva<span className="text-green-700">Connect</span>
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

      {/* Search + Auth */}
      <div className="flex items-center gap-4">
        <div className="relative hidden lg:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search NGOs, Colleges, Projects..."
            className="w-72 rounded-full border border-gray-200 bg-gray-50 py-2 pl-9 pr-4 text-sm text-gray-700 placeholder:text-gray-400 focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
          />
        </div>
        <button className="rounded-full border border-green-700 px-5 py-2 text-sm font-medium text-green-700 transition-colors hover:bg-green-50">
          Login
        </button>
        <button className="rounded-full bg-green-700 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-green-800">
          Register
        </button>
      </div>
    </header>
  );
}