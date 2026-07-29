const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

// Tracks whether a refresh is already in-flight so concurrent 401s don't
// trigger multiple /auth/refresh calls simultaneously.
let _refreshPromise: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  if (_refreshPromise) return _refreshPromise;
  _refreshPromise = fetch(`${BASE_URL}/api/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => { _refreshPromise = null; });
  return _refreshPromise;
}

/**
 * Thin fetch wrapper that:
 * - Always sends/receives JSON
 * - Includes cookies (credentials: 'include') so HttpOnly JWT cookies work
 * - On a 401, transparently calls POST /auth/refresh then retries once
 * - Redirects to /login if the refresh also fails
 * - Throws a plain Error with the server's message on other non-2xx responses
 */
export async function apiFetch<T = unknown>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const doFetch = () => {
    const headers: Record<string, string> = {
      ...(options?.headers as Record<string, string> ?? {}),
    };
    if (!(options?.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }
    return fetch(`${BASE_URL}${path}`, {
      ...options,
      cache: 'no-store',
      credentials: 'include',
      headers,
    });
  };

  let res = await doFetch();

  // On 401, try refreshing the access token then retry — but skip for auth
  // endpoints themselves to avoid infinite loops.
  if (res.status === 401 && !path.startsWith('/api/auth/')) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      res = await doFetch();
    } else {
      // Refresh failed — session is gone, send user to login
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
      throw new Error('Session expired. Please log in again.');
    }
  }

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
  profileImage?: string;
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

  register: (payload: Record<string, any>) =>
    apiFetch<{ success: boolean; message: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () =>
    apiFetch<{ success: boolean }>('/api/auth/logout', { method: 'POST' }),

  me: () => apiFetch<MeResponse>('/api/auth/me'),

  uploadProfileImage: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return apiFetch<{ success: boolean; profileImage: string }>('/api/auth/profile-image', {
      method: 'POST',
      body: formData,
    });
  },

  uploadRegisterLogo: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return apiFetch<{ success: boolean; logoUrl: string }>('/api/auth/register-logo', {
      method: 'POST',
      body: formData,
    });
  },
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
      vision?: string;
      mission?: string;
      coverUrl?: string;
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
  getGallery: (id: string) => apiFetch<any[]>(`/api/ngo/${id}/gallery`),
  getMyGallery: () => apiFetch<any[]>('/api/ngo/gallery'),
  createGalleryPost: (formData: FormData) => {
    // We cannot use apiFetch directly because apiFetch defaults to JSON content-type
    const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
    return fetch(`${BASE}/api/ngo/gallery`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    }).then(async (res) => {
      if (res.status === 204) return;
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'API request failed');
    });
  },
  updateGalleryPost: (id: string, formData: FormData) => {
    const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
    return fetch(`${BASE}/api/ngo/gallery/${id}`, {
      method: 'PUT',
      credentials: 'include',
      body: formData,
    }).then(async (res) => {
      if (res.status === 204) return;
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'API request failed');
    });
  },
  deleteGalleryPost: (id: string) => apiFetch<{ success: boolean; message: string }>(`/api/ngo/gallery/${id}`, { method: 'DELETE' }),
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
  coverUrl?: string;
  estYear: string;
  ngoType: string;
  focusAreas: string[];
  vision?: string;
  mission?: string;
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
  verificationStatus?: string;
  approvalStatus?: string;
  departments?: string[];
  createdAt?: string;
  location?: string;
  about?: string;
  about2?: string;
  description?: string;
  phone?: string;
  email?: string;
  website?: string;
  address?: string;
  logoUrl?: string;
  coverUrl?: string;
  estYear?: string;
  collegeType?: string;
  registrationNumber?: string;
  pan?: string;
  reg12A?: string;
  reg80G?: string;
  fcra?: string;
  focusAreas?: string[];
  beneficiaries?: string;
  naacGrade?: string;
  nirfRanking?: string | number;
  repName?: string;
  designation?: string;
  repEmail?: string;
  mobileNumber?: string;
  officeAddress?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  communicationPreferences?: string[];
  simultaneousCollab?: string;
  interdisciplinaryCollab?: string;
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  twitter?: string;
  youtube?: string;
}

export const colleges = {
  getPublic: () => apiFetch<CollegePublic[]>('/api/college/public'),
  getById: (id: string) => apiFetch<CollegePublic>(`/api/college/public/${id}`),
  getProfile: () => apiFetch<CollegeProfileData>('/api/college/profile'),
  updateProfile: (payload: any) =>
    apiFetch<{ success: boolean; message: string; data: any }>('/api/college/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  getDashboard: () => apiFetch('/api/college/dashboard'),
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
  attachmentUrl?: string;
  attachmentName?: string;
  attachmentSize?: number;
  attachmentType?: string;
}

export const chat = {
  getPartners: () => apiFetch<ChatPartner[]>('/api/chat/partners'),
  getConversations: () => apiFetch<ChatConversation[]>('/api/chat/conversations'),
  getMessages: (partnerId: string) =>
    apiFetch<ChatMessageBackend[]>(`/api/chat/messages/${partnerId}`),
  sendMessage: (recipientId: string, content: string, attachmentUrl?: string, attachmentName?: string, attachmentSize?: number, attachmentType?: string) =>
    apiFetch<ChatMessageBackend>('/api/chat/messages', {
      method: 'POST',
      body: JSON.stringify({ recipientId, content, attachmentUrl, attachmentName, attachmentSize, attachmentType }),
    }),
  uploadAttachment: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiFetch<{ success: boolean; data: { url: string; name: string; size: number; type: string; } }>('/api/chat/upload-attachment', {
      method: 'POST',
      body: formData,
    });
  }
};

// ── Problem Statements ─────────────────────────────────────────────────────

export interface PublicProblemStatement {
  id: string;
  displayId?: string;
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
  ngoRepUserId?: string;
  myApplicationStatus?: string;
  extraFields: Record<string, any>;
}

export interface ProblemStatementBackend {
  id: string;
  displayId?: string;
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
  myApplicationStatus?: string;
  extraFields?: any;
  approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  pendingUpdate?: any;
  message?: string;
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

  // NGO: reopen an assigned statement
  reopen: (id: string) =>
    apiFetch<ProblemStatementBackend>(`/api/problem-statements/${id}/reopen`, {
      method: 'PATCH',
    }),
  // NGO: mark an assigned statement as completed
  complete: (id: string) =>
    apiFetch<ProblemStatementBackend>(`/api/problem-statements/${id}/complete`, {
      method: 'PATCH',
    }),

  // NGO: get applications
  getApplications: (id: string) =>
    apiFetch<any[]>(`/api/problem-statements/${id}/applications`),

  // NGO: approve application
  approveApplication: (id: string, appId: string) =>
    apiFetch<{ success: boolean; message: string }>(`/api/problem-statements/${id}/applications/${appId}/approve`, {
      method: 'POST',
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
  getStats: () => apiFetch<{ success: boolean; data: { problemStatementsCount: number; ngosCount: number; collegesCount: number; studentsImpactedCount: number } }>('/api/public/stats'),
};

// ── Admin ──────────────────────────────────────────────────────────────────
export const admin = {
  getStats: () => apiFetch<any>('/api/admin/dashboard/stats'),
  
  getNgos: (params?: any) => {
    const q = new URLSearchParams(params || {}).toString();
    return apiFetch<any>(`/api/admin/ngo?${q}`);
  },
  getNgo: (id: string) => apiFetch<any>(`/api/admin/ngo/${id}`),
  approveNgo: (id: string) => apiFetch<any>(`/api/admin/ngo/${id}/approve`, { method: 'PATCH' }),
  rejectNgo: (id: string, reason: string) => apiFetch<any>(`/api/admin/ngo/${id}/reject`, { method: 'PATCH', body: JSON.stringify({ reason }) }),
  editNgo: (id: string, payload: any) => apiFetch<any>(`/api/admin/ngo/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteNgo: (id: string) => apiFetch<any>(`/api/admin/ngo/${id}`, { method: 'DELETE' }),
  exportNgos: async (format: 'csv' | 'xlsx') => {
    const res = await fetch(`${BASE_URL}/api/admin/ngo/export?format=${format}`, { credentials: 'include' });
    if (!res.ok) throw new Error('Export failed');
    return res.blob();
  },

  getColleges: (params?: any) => {
    const q = new URLSearchParams(params || {}).toString();
    return apiFetch<any>(`/api/admin/college?${q}`);
  },
  getCollege: (id: string) => apiFetch<any>(`/api/admin/college/${id}`),
  approveCollege: (id: string) => apiFetch<any>(`/api/admin/college/${id}/approve`, { method: 'PATCH' }),
  rejectCollege: (id: string, reason: string) => apiFetch<any>(`/api/admin/college/${id}/reject`, { method: 'PATCH', body: JSON.stringify({ reason }) }),
  editCollege: (id: string, payload: any) => apiFetch<any>(`/api/admin/college/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCollege: (id: string) => apiFetch<any>(`/api/admin/college/${id}`, { method: 'DELETE' }),

  getProblemStatements: (params?: any) => {
    const q = new URLSearchParams(params || {}).toString();
    return apiFetch<any>(`/api/admin/problem-statements?${q}`);
  },
  getProblemStatement: (id: string) => apiFetch<any>(`/api/admin/problem-statements/${id}`),
  approveProblemStatement: (id: string) => apiFetch<any>(`/api/admin/problem-statements/${id}/approve`, { method: 'PATCH' }),
  rejectProblemStatement: (id: string, reason: string) => apiFetch<any>(`/api/admin/problem-statements/${id}/reject`, { method: 'PATCH', body: JSON.stringify({ reason }) }),
  editProblemStatement: (id: string, payload: any) => apiFetch<any>(`/api/admin/problem-statements/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProblemStatement: (id: string) => apiFetch<any>(`/api/admin/problem-statements/${id}`, { method: 'DELETE' }),

  getPendingUpdates: (type?: string, page?: number) => {
    const q = new URLSearchParams();
    if (type) q.set('type', type);
    if (page) q.set('page', String(page));
    return apiFetch<any>(`/api/admin/pending-updates?${q.toString()}`);
  },
  approvePendingUpdate: (type: string, id: string) => apiFetch<any>(`/api/admin/pending-updates/${type}/${id}/approve`, { method: 'PATCH' }),
  rejectPendingUpdate: (type: string, id: string, reason: string) => apiFetch<any>(`/api/admin/pending-updates/${type}/${id}/reject`, { method: 'PATCH', body: JSON.stringify({ reason }) }),

  // Pending Registration Applications
  getPendingNgoRegistrations: (params?: any) => {
    const q = new URLSearchParams(params || {}).toString();
    return apiFetch<any>(`/api/admin/pending-registrations/ngo?${q}`);
  },
  getPendingNgoRegistration: (id: string) => apiFetch<any>(`/api/admin/pending-registrations/ngo/${id}`),
  approvePendingNgoRegistration: (id: string) => apiFetch<any>(`/api/admin/pending-registrations/ngo/${id}/approve`, { method: 'PATCH' }),
  rejectPendingNgoRegistration: (id: string, reason: string) => apiFetch<any>(`/api/admin/pending-registrations/ngo/${id}/reject`, { method: 'PATCH', body: JSON.stringify({ reason }) }),

  getPendingCollegeRegistrations: (params?: any) => {
    const q = new URLSearchParams(params || {}).toString();
    return apiFetch<any>(`/api/admin/pending-registrations/college?${q}`);
  },
  getPendingCollegeRegistration: (id: string) => apiFetch<any>(`/api/admin/pending-registrations/college/${id}`),
  approvePendingCollegeRegistration: (id: string) => apiFetch<any>(`/api/admin/pending-registrations/college/${id}/approve`, { method: 'PATCH' }),
  rejectPendingCollegeRegistration: (id: string, reason: string) => apiFetch<any>(`/api/admin/pending-registrations/college/${id}/reject`, { method: 'PATCH', body: JSON.stringify({ reason }) }),

  // Document Management
  getDocuments: (params?: any) => {
    const q = new URLSearchParams(params || {}).toString();
    return apiFetch<any>(`/api/admin/document?${q}`);
  },
  approveDocument: (id: string) => apiFetch<any>(`/api/admin/document/${id}/approve`, { method: 'PATCH' }),
  rejectDocument: (id: string, reason: string) => apiFetch<any>(`/api/admin/document/${id}/reject`, { method: 'PATCH', body: JSON.stringify({ reason }) }),
};

export const documentApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiFetch<any>('/api/document/upload', {
      method: 'POST',
      body: formData,
    });
  },
  getMyDocuments: () => apiFetch<any>('/api/document'),
  getDocumentViewUrl: (id: string, download = false) => apiFetch<{url: string}>(`/api/document/${id}/view${download ? '?download=true' : ''}`),
};
