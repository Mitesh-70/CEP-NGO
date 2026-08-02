export interface ProblemStatement {
  id: string;
  title: string;
  category: string;
  location: string;
  duration?: string;
  studentsRequired?: string;
  status: "OPEN" | "UNDER_REVIEW" | "ASSIGNED" | "COMPLETED";
  description: string;
  datePosted: string;
  applicationsCount: number;
  facultyRequired?: string;
  extraFields?: {
    objective?: string;
    skillsRequired?: string | string[];
    mode?: string;
    applicationDeadline?: string;
    expectedStartDate?: string;
    budget?: string;
    projectReach?: string;
    image?: string;
  };
  approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  pendingUpdate?: any;
}

export interface GalleryPost {
  id: string;
  author: string;
  handle: string;
  date: string;
  timestamp: number;
  text: string;
  images: string[];
  type: "photo" | "video";
}

export interface Activity {
  id: string;
  text: string;
  target: string;
  time: string;
  type: "problem" | "gallery" | "document" | "message";
}

export interface Conversation {
  id: string;
  name: string;
  avatar: string;
  avatarBg: string;
  logoUrl?: string;
  lastMessage: string;
  time: string;
  lastInteractionTimestamp: number;
  unreadCount: number;
  online?: boolean;
  about?: string;
  email?: string;
  phone?: string;
}

export interface ChatMessage {
  id: string;
  sender: "NGO" | "COLLEGE";
  text?: string;
  time: string;
  timestamp: number;
  type: "text" | "pdf" | "image" | "excel" | "document";
  fileUrl?: string;
  fileName?: string;
  fileSize?: string;
}