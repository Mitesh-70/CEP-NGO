// src/types/ngo.ts
export interface NGO {
  id: string;
  name: string;
  category: string;
  location: string;
  description: string;
  coverImage: string;
  verified: boolean;

  // Detail page fields
  logoIcon?: string; // category key for icon rendering
  logoUrl?: string;
  coverUrl?: string;
  established?: string;
  registrationNo?: string;
  address?: string;
  email?: string;
  phone?: string;
  website?: string;
  socialLinks?: {
    facebook?: string;
    twitter?: string;
    linkedin?: string;
    instagram?: string;
  };
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  twitter?: string;
  youtube?: string;

  // About section
  vision?: string;
  mission?: string;
  focusAreas?: string[];
  longDescription?: string;

  // Quick Info
  totalProjects?: number;
  openProjects?: number;
  completedProjects?: number;

  // Impact stats
  impactStats?: { label: string; value: string }[];

  // Verified Documents
  documents?: { name: string }[];
}