// src/components/Cards/NGOCard.tsx
"use client";

import { motion } from "framer-motion";
import {
  BadgeCheck,
  MapPin,
  ArrowRight,
  Leaf,
  BookOpen,
  HeartPulse,
  Venus,
  Accessibility,
  Users,
  LifeBuoy,
  PawPrint,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import type { NGO } from "@/types/ngo";

interface NGOCardProps {
  ngo: NGO;
  index?: number;
}

interface CategoryStyle {
  icon: LucideIcon;
  iconColor: string;
  iconBg: string;
  badgeBg: string;
  badgeText: string;
}

const CATEGORY_STYLES: Record<string, CategoryStyle> = {
  Environment: {
    icon: Leaf,
    iconColor: "text-green-600",
    iconBg: "bg-green-50",
    badgeBg: "bg-green-50",
    badgeText: "text-green-700",
  },
  Education: {
    icon: BookOpen,
    iconColor: "text-blue-600",
    iconBg: "bg-blue-50",
    badgeBg: "bg-blue-50",
    badgeText: "text-blue-700",
  },
  Health: {
    icon: HeartPulse,
    iconColor: "text-red-500",
    iconBg: "bg-red-50",
    badgeBg: "bg-red-50",
    badgeText: "text-red-700",
  },
  "Women Empowerment": {
    icon: Venus,
    iconColor: "text-purple-600",
    iconBg: "bg-purple-50",
    badgeBg: "bg-purple-50",
    badgeText: "text-purple-700",
  },
  "Disability Support": {
    icon: Accessibility,
    iconColor: "text-orange-500",
    iconBg: "bg-orange-50",
    badgeBg: "bg-orange-50",
    badgeText: "text-orange-700",
  },
  "Rural Development": {
    icon: Users,
    iconColor: "text-amber-700",
    iconBg: "bg-amber-50",
    badgeBg: "bg-amber-50",
    badgeText: "text-amber-800",
  },
  "Animal Welfare": {
    icon: PawPrint,
    iconColor: "text-teal-600",
    iconBg: "bg-teal-50",
    badgeBg: "bg-teal-50",
    badgeText: "text-teal-700",
  },
  "Disaster Relief": {
    icon: LifeBuoy,
    iconColor: "text-sky-600",
    iconBg: "bg-sky-50",
    badgeBg: "bg-sky-50",
    badgeText: "text-sky-700",
  },
  Others: {
    icon: MoreHorizontal,
    iconColor: "text-gray-600",
    iconBg: "bg-gray-100",
    badgeBg: "bg-gray-100",
    badgeText: "text-gray-700",
  },
};

function CoverImage({ src, alt }: { src: string; alt: string }) {
  const [error, setError] = useState(false);
  return error ? (
    <div className="h-full w-full bg-gradient-to-br from-green-100 to-emerald-50 flex items-center justify-center">
      <Leaf className="h-10 w-10 text-green-300" />
    </div>
  ) : (
    <img
      src={src}
      alt={alt}
      onError={() => setError(true)}
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
    />
  );
}

export default function NGOCard({ ngo, index = 0 }: NGOCardProps) {
  const style = CATEGORY_STYLES[ngo.category] ?? CATEGORY_STYLES.Others;
  const Icon = style.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.4) }}
      whileHover={{ y: -4 }}
      className="group rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md flex flex-col"
    >
      {/* Cover Image + Icon Badge wrapper — overflow visible so badge isn't clipped */}
      <div className="relative shrink-0">
        <div className="relative h-44 w-full overflow-hidden bg-gray-100">
          <CoverImage src={ngo.coverImage} alt={`${ngo.name} cover`} />

          {ngo.verified && (
            <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white px-2.5 py-1 shadow-sm">
              <BadgeCheck className="h-3.5 w-3.5 text-[#15803D]" />
              <span className="text-xs font-medium text-gray-700">Verified</span>
            </div>
          )}
        </div>

        {/* Logo circle sits on the outer wrapper — never clipped */}
        <div
          className={`absolute -bottom-5 left-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border-2 border-white shadow-md ${style.iconBg} bg-white overflow-hidden`}
        >
          {ngo.logoUrl ? (
            <img src={ngo.logoUrl} alt={ngo.name} className="h-full w-full object-cover" />
          ) : (
            <Icon className={`h-5 w-5 ${style.iconColor}`} />
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col px-4 pb-4 pt-7">
        <h3 className="text-[15px] font-semibold leading-snug text-gray-900">
          {ngo.name}
        </h3>

        <span
          className={`mt-2 inline-block self-start rounded-full px-2.5 py-0.5 text-xs font-medium ${style.badgeBg} ${style.badgeText}`}
        >
          {ngo.category}
        </span>

        <div className="mt-1.5 flex items-center gap-1 text-xs text-gray-500">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span>{ngo.location}</span>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-gray-500 line-clamp-3 flex-1">
          {ngo.description}
        </p>

        <button className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#15803D] px-4 py-2 text-sm font-medium text-[#15803D] transition-colors duration-200 hover:bg-[#15803D] hover:text-white">
          View Profile
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.div>
  );
}