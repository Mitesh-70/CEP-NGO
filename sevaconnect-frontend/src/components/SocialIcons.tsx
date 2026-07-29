"use client";

import React from "react";

// ── SVG Brand Icons ────────────────────────────────────────────────────────

export function LinkedInIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.74a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Z" />
    </svg>
  );
}

export function InstagramIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
    </svg>
  );
}

export function XTwitterIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  );
}

export function YoutubeIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  );
}

export function FacebookIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  );
}

// ── Brand Styles Configuration ───────────────────────────────────────────────

type Platform = "linkedin" | "instagram" | "twitter" | "facebook" | "youtube";

interface PlatformConfig {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  bgClass: string;
}

const PLATFORM_CONFIGS: Record<Platform, PlatformConfig> = {
  linkedin: {
    name: "LinkedIn",
    icon: LinkedInIcon,
    bgClass: "bg-[#0077b5] text-white shadow-md shadow-[#0077b5]/25 hover:shadow-lg hover:shadow-[#0077b5]/40",
  },
  instagram: {
    name: "Instagram",
    icon: InstagramIcon,
    bgClass: "bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white shadow-md shadow-[#dc2743]/25 hover:shadow-lg hover:shadow-[#dc2743]/40",
  },
  twitter: {
    name: "Twitter / X",
    icon: XTwitterIcon,
    bgClass: "bg-[#1da1f2] text-white shadow-md shadow-[#1da1f2]/25 hover:shadow-lg hover:shadow-[#1da1f2]/40",
  },
  facebook: {
    name: "Facebook",
    icon: FacebookIcon,
    bgClass: "bg-[#1877f2] text-white shadow-md shadow-[#1877f2]/25 hover:shadow-lg hover:shadow-[#1877f2]/40",
  },
  youtube: {
    name: "YouTube",
    icon: YoutubeIcon,
    bgClass: "bg-[#ff0000] text-white shadow-md shadow-[#ff0000]/25 hover:shadow-lg hover:shadow-[#ff0000]/40",
  },
};

// ── Single Circular Social Icon Component ───────────────────────────────────

export interface SocialCircleProps {
  platform: Platform;
  href?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function SocialCircle({ platform, href, size = "md", className = "" }: SocialCircleProps) {
  if (!href) return null;
  const config = PLATFORM_CONFIGS[platform];
  if (!config) return null;

  const url = href.startsWith("http") ? href : `https://${href}`;
  const Icon = config.icon;

  const sizeClasses = {
    sm: "h-8 w-8 text-sm",
    md: "h-10 w-10 text-base",
    lg: "h-12 w-12 text-lg",
  }[size];

  const iconSizes = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6",
  }[size];

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <button
      type="button"
      aria-label={config.name}
      title={config.name}
      onClick={handleClick}
      className={`inline-flex items-center justify-center rounded-full shrink-0 ${config.bgClass} ${sizeClasses} transition-all duration-200 hover:scale-110 cursor-pointer ${className}`}
    >
      <Icon className={iconSizes} />
    </button>
  );
}

// ── Social Icon List Component ──────────────────────────────────────────────

export interface SocialIconListProps {
  socials: {
    linkedin?: string;
    instagram?: string;
    twitter?: string;
    facebook?: string;
    youtube?: string;
  };
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function SocialIconList({ socials, size = "md", className = "flex items-center gap-3" }: SocialIconListProps) {
  const { linkedin, instagram, twitter, facebook, youtube } = socials;

  if (!linkedin && !instagram && !twitter && !facebook && !youtube) {
    return null;
  }

  return (
    <div className={className}>
      <SocialCircle platform="linkedin" href={linkedin} size={size} />
      <SocialCircle platform="instagram" href={instagram} size={size} />
      <SocialCircle platform="twitter" href={twitter} size={size} />
      <SocialCircle platform="facebook" href={facebook} size={size} />
      <SocialCircle platform="youtube" href={youtube} size={size} />
    </div>
  );
}
