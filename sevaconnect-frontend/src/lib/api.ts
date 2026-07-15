const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

/**
 * Thin fetch wrapper that:
 * - Always sends/receives JSON
 * - Includes cookies (credentials: 'include') so HttpOnly JWT cookies work
 * - Throws a plain Error with the server's message on non-2xx responses
 */
export async function apiFetch<T = unknown>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      message = body?.message ?? message;
    } catch {
      // ignore JSON parse errors
    }
    throw new Error(message);
  }

  // 204 No Content — return undefined
  if (res.status === 204) return undefined as unknown as T;

  return res.json() as Promise<T>;
}

// ── Typed API helpers ──────────────────────────────────────────────────────

export interface MeResponse {
  userId: string;
  email: string;
  role: 'NGO_REP' | 'COLLEGE_REP' | 'ADMIN';
  status: string;
  name: string;
  ngoId: string | null;
  collegeId: string | null;
}

export interface LoginResponse {
  role: 'NGO_REP' | 'COLLEGE_REP' | 'ADMIN';
  userId: string;
}

export interface NgoDashboardData {
  success: boolean;
  data: {
    ngo: {
      id: string;
      name: string;
      profileCompletion: number;
    };
    stats: {
      problemStatements: number;
      galleryPosts: number;
      documents: number;
      unreadMessages: number;
    };
    recentActivity: Array<{
      id: string | number;
      type: 'problem' | 'gallery' | 'document' | 'message';
      title: string;
      description: string;
      createdAt: string;
    }>;
  };
}

export const auth = {
  login: (email: string, password: string) =>
    apiFetch<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (payload: {
    email: string;
    password: string;
    role: 'NGO_REP' | 'COLLEGE_REP';
    ngoName?: string;
    registrationNumber?: string;
    domainCategory?: string;
    collegeName?: string;
    affiliatedUniversity?: string;
  }) =>
    apiFetch<{ success: boolean; message: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () =>
    apiFetch<{ success: boolean }>('/api/auth/logout', { method: 'POST' }),

  me: () => apiFetch<MeResponse>('/api/auth/me'),
};

export interface NgoProfileData {
  success: boolean;
  data: {
    id: string;
    repUserId: string;
    name: string;
    registrationNumber: string;
    domainCategory: string;
    verificationStatus: string;
    extraFields: {
      description?: string;
      location?: string;
      estYear?: string;
      ngoType?: string;
      about1?: string;
      about2?: string;
      phone?: string;
      email?: string;
      website?: string;
      address?: string;
      pan?: string;
      reg12A?: string;
      reg80G?: string;
      fcra?: string;
      focusAreas?: string[];
      beneficiaries?: string;
      logoUrl?: string;
    } | null;
  };
}

export const ngo = {
  getDashboard: () => apiFetch<NgoDashboardData>('/api/ngo/dashboard'),
  getProfile: () => apiFetch<NgoProfileData>('/api/ngo/profile'),
  updateProfile: (payload: any) =>
    apiFetch<{ success: boolean; message: string; data: any }>('/api/ngo/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};

// ── Public NGO directory ───────────────────────────────────────────────────

export interface NgoPublic {
  id: string;
  name: string;
  registrationNumber: string;
  category: string;
  location: string;
  about: string;
  website: string;
  phone: string;
  email: string;
  logoUrl: string;
  estYear: string;
  ngoType: string;
  focusAreas: string[];
  beneficiaries: string;
  verificationStatus: string;
  createdAt: string;
}

export const ngos = {
  getPublic: () => apiFetch<NgoPublic[]>('/api/ngo/public'),
};

export interface CollegeProfileData {
  success: boolean;
  data: {
    id: string;
    repUserId: string;
    name: string;
    affiliatedUniversity: string;
    verificationStatus: string;
    extraFields: {
      description?: string;
      location?: string;
      estYear?: string;
      collegeType?: string;
      registrationNumber?: string;
      about1?: string;
      about2?: string;
      phone?: string;
      email?: string;
      website?: string;
      address?: string;
      pan?: string;
      reg12A?: string;
      reg80G?: string;
      fcra?: string;
      focusAreas?: string[];
      beneficiaries?: string;
      logoUrl?: string;
    } | null;
  };
}

export interface CollegePublic {
  id: string;
  name: string;
  affiliatedUniversity: string;
  verificationStatus: string;
  departments?: string[];
  createdAt?: string;
  location?: string;
  description?: string;
  phone?: string;
  email?: string;
  website?: string;
  logoUrl?: string;
}

export const colleges = {
  getPublic: () => apiFetch<CollegePublic[]>('/api/college/public'),
  getProfile: () => apiFetch<CollegeProfileData>('/api/college/profile'),
  updateProfile: (payload: any) =>
    apiFetch<{ success: boolean; message: string; data: any }>('/api/college/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};

export interface ChatPartner {
  id: string;
  name: string;
  role: 'NGO' | 'COLLEGE';
  category?: string;
}

export interface ChatConversation {
  id: string;
  name: string;
  role: 'NGO' | 'COLLEGE';
  lastMessage: string;
  time: string;
  unreadCount: number;
}

export interface ChatMessageBackend {
  id: string;
  senderId: string;
  recipientId: string;
  content: string;
  read: boolean;
  createdAt: string;
}

export const chat = {
  getPartners: () => apiFetch<ChatPartner[]>('/api/chat/partners'),
  getConversations: () => apiFetch<ChatConversation[]>('/api/chat/conversations'),
  getMessages: (partnerId: string) =>
    apiFetch<ChatMessageBackend[]>(`/api/chat/messages/${partnerId}`),
  sendMessage: (recipientId: string, content: string) =>
    apiFetch<ChatMessageBackend>('/api/chat/messages', {
      method: 'POST',
      body: JSON.stringify({ recipientId, content }),
    }),
};

// ── Problem Statements ─────────────────────────────────────────────────────

export interface ProblemStatementBackend {
  id: string;
  title: string;
  category: string;
  description: string;
  duration: string;
  studentsRequired: string;
  facultyRequired: string;
  location: string;
  status: 'OPEN' | 'UNDER_REVIEW' | 'ASSIGNED' | 'COMPLETED';
  datePosted: string;
  applicationsCount: number;
  ngo: string;
  extraFields?: any;
}

export const problemStatements = {
  // NGO: create
  create: (payload: {
    title: string;
    category: string;
    description: string;
    duration: string;
    studentsRequired: string;
    facultyRequired?: string;
    location: string;
    extraFields?: any;
  }) =>
    apiFetch<ProblemStatementBackend>('/api/problem-statements', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // NGO: list own
  getMyOwn: () => apiFetch<ProblemStatementBackend[]>('/api/problem-statements/my'),

  // Public: list all for landing pages
  getPublic: () => apiFetch<ProblemStatementBackend[]>('/api/problem-statements/public'),

  // College: list all
  getAll: () => apiFetch<ProblemStatementBackend[]>('/api/problem-statements'),

  // NGO: reopen assigned
  reopen: (id: string) =>
    apiFetch<ProblemStatementBackend>(`/api/problem-statements/${id}/reopen`, {
      method: 'PATCH',
    }),

  // NGO: update
  update: (id: string, payload: {
    title?: string;
    category?: string;
    description?: string;
    duration?: string;
    studentsRequired?: string;
    facultyRequired?: string;
    location?: string;
    status?: string;
    extraFields?: any;
  }) =>
    apiFetch<ProblemStatementBackend>(`/api/problem-statements/${id}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // NGO: delete
  delete: (id: string) =>
    apiFetch<{ success: boolean; message: string }>(`/api/problem-statements/${id}`, {
      method: 'DELETE',
    }),
};

export const publicApi = {
  submitContact: (payload: { name: string; email: string; subject: string; message: string }) =>
    apiFetch<{ received: boolean }>('/api/public/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

