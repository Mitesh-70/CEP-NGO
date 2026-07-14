"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { getSocket, disconnectSocket } from "@/lib/socket";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  User,
  Image as ImageIcon,
  FileText,
  Folder,
  MessageSquare,
  ChevronDown,
  ChevronRight,
  LogOut,
  Home,
  Menu,
  Bell,
  Clock,
  Plus,
  Send,
  X,
  CheckCircle2,
  Trash2,
  Upload,
  Leaf,
  Users,
  MoreHorizontal,
  Pencil,
  Search,
  Paperclip,
  ExternalLink,
  ChevronLeft,
  CheckCheck,
  Droplet,
  GraduationCap,
  Trees,
  Heart,
  BookOpen,
  Filter,
  Camera,
  ShieldCheck,
  MapPin,
  Calendar,
  Building2,
  Phone,
  Mail,
  Globe
} from "lucide-react";

function formatRelativeTime(dateString: string): string {
  try {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHr / 24);

    if (diffSec < 60) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    if (diffDays === 1) return "Yesterday";
    return `${diffDays} days ago`;
  } catch (e) {
    return "Just now";
  }
}

// Cookie helper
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

// Types
interface ProblemStatement {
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
    skillsRequired?: string;
    mode?: string;
    applicationDeadline?: string;
    expectedStartDate?: string;
    budget?: string;
    projectReach?: string;
  };
}

interface GalleryPost {
  id: string;
  author: string;
  handle: string;
  date: string;
  timestamp: number;
  text: string;
  images: string[];
  type: "photo" | "video";
}

interface Activity {
  id: string;
  text: string;
  target: string;
  time: string;
  type: "problem" | "gallery" | "document" | "message";
}

interface Conversation {
  id: string;
  name: string;
  avatar: string;
  avatarBg: string;
  lastMessage: string;
  time: string;
  lastInteractionTimestamp: number;
  unreadCount: number;
  online?: boolean;
  about?: string;
  email?: string;
  phone?: string;
}

interface ChatMessage {
  id: string;
  sender: "NGO" | "COLLEGE";
  text?: string;
  time: string;
  type: "text" | "pdf" | "image";
  fileUrl?: string;
  fileName?: string;
  fileSize?: string;
}

const AVAILABLE_COLLEGES = [
  { name: "Pune College of Engineering", about: "Premier technology research and education institute.", email: "contact@coep.ac.in", phone: "+91 20260 53500", avatar: "CO", avatarBg: "bg-amber-50 text-amber-700" },
  { name: "Symbiosis Institute of Technology", about: "Fostering academic excellence and research-driven learning.", email: "info@sitpune.edu.in", phone: "+91 20281 16000", avatar: "SY", avatarBg: "bg-blue-50 text-blue-700" },
  { name: "Bharati Vidyapeeth University", about: "Social transformation through dynamic education.", email: "contact@bvu.edu", phone: "+91 20244 07100", avatar: "BH", avatarBg: "bg-purple-50 text-purple-700" },
  { name: "MIT World Peace University", about: "Empowering minds, building peace through learning.", email: "admissions@mitwpu.edu.in", phone: "+91 20302 73400", avatar: "MI", avatarBg: "bg-indigo-50 text-indigo-700" },
  { name: "Fergusson College Pune", about: "A historic institution fostering art, science, and humanities.", email: "fergussoncollege@despune.org", phone: "+91 20676 56000", avatar: "FE", avatarBg: "bg-rose-50 text-rose-700" }
];

export default function NgoPortalPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [moreOptionsOpen, setMoreOptionsOpen] = useState(true);
  const [notificationsDropdownOpen, setNotificationsDropdownOpen] = useState(false);
  
  // Dashboard API States
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  // Modal States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Environment");
  const [newLocation, setNewLocation] = useState("Pune City");
  const [newDuration, setNewDuration] = useState("3 Months");
  const [newStudents, setNewStudents] = useState("10 - 15");
  const [newDesc, setNewDesc] = useState("");
  const [newFaculty, setNewFaculty] = useState("1");
  const [newSkills, setNewSkills] = useState("");
  const [newObjective, setNewObjective] = useState("");
  const [newMode, setNewMode] = useState("Offline");
  const [newDeadline, setNewDeadline] = useState("");
  const [newStartDate, setNewStartDate] = useState("");
  const [newBudget, setNewBudget] = useState("");
  const [newReach, setNewReach] = useState("");

  // Detail Modal States
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedProblem, setSelectedProblem] = useState<ProblemStatement | null>(null);

  // Edit Modal States
  const [showEditModal, setShowEditModal] = useState(false);
  const [editId, setEditId] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("Environment");
  const [editLocation, setEditLocation] = useState("Pune City");
  const [editDuration, setEditDuration] = useState("3 Months");
  const [editStudents, setEditStudents] = useState("10 - 15");
  const [editDesc, setEditDesc] = useState("");
  const [editFaculty, setEditFaculty] = useState("1");
  const [editSkills, setEditSkills] = useState("");
  const [editObjective, setEditObjective] = useState("");
  const [editMode, setEditMode] = useState("Offline");
  const [editDeadline, setEditDeadline] = useState("");
  const [editStartDate, setEditStartDate] = useState("");
  const [editBudget, setEditBudget] = useState("");
  const [editReach, setEditReach] = useState("");
  const [editStatus, setEditStatus] = useState<ProblemStatement["status"]>("OPEN");

  // Portal lists state
  const [problems, setProblems] = useState<ProblemStatement[]>([]);
  const [psLoading, setPsLoading] = useState(false);

  const [activities, setActivities] = useState<Activity[]>([
    {
      id: "act-1",
      text: "You added a new problem statement",
      target: '"Waste Management Awareness in Rural Areas"',
      time: "2h ago",
      type: "problem"
    },
    {
      id: "act-2",
      text: "New gallery post published",
      target: '"Tree Plantation Drive 2024"',
      time: "5h ago",
      type: "gallery"
    },
    {
      id: "act-3",
      text: "Document uploaded",
      target: "NOC Certificate.pdf",
      time: "1d ago",
      type: "document"
    },
    {
      id: "act-4",
      text: "New message from Bright Future Institute",
      target: "Regarding collaboration on PS - Clean Water Initiative",
      time: "1d ago",
      type: "message"
    }
  ]);

  // Gallery posts mock state
  const [galleryPosts, setGalleryPosts] = useState<GalleryPost[]>([
    {
      id: "gp-1",
      author: "Green Earth Foundation",
      handle: "@greenearthfoundation",
      date: "May 20, 2025",
      timestamp: 1747785600000,
      text: "Another successful tree plantation drive completed in collaboration with local volunteers and schools. Together, we planted 500+ saplings! 🌱",
      images: [
        "/water_conservation_1783531951482.jpg",
        "/waste_management_1783531982655.jpg",
        "/after_school_learning_1783532012134.jpg"
      ],
      type: "photo"
    },
    {
      id: "gp-2",
      author: "Green Earth Foundation",
      handle: "@greenearthfoundation",
      date: "May 15, 2025",
      timestamp: 1747353600000,
      text: "Awareness session on Waste Management conducted at Bright Future School. Empowering young minds for a cleaner tomorrow! ♻️",
      images: ["/digital_literacy_1783531967735.jpg"],
      type: "photo"
    },
    {
      id: "gp-3",
      author: "Green Earth Foundation",
      handle: "@greenearthfoundation",
      date: "May 10, 2025",
      timestamp: 1746921600000,
      text: "Distributed eco-friendly bags to local shopkeepers to reduce plastic usage. Small steps, big impact! 💚",
      images: ["/skill_development_1783532027722.jpg"],
      type: "photo"
    }
  ]);
  const [newGalleryTitle, setNewGalleryTitle] = useState("");
  const [galleryFilter, setGalleryFilter] = useState<"all" | "photo">("all");
  const [gallerySort, setGallerySort] = useState<"newest" | "oldest">("newest");
  const [activePostMenuId, setActivePostMenuId] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  // Documents state
  const [documents, setDocuments] = useState([
    { id: "doc-1", name: "Registration Certificate.pdf", size: "2.4 MB", status: "Verified" },
    { id: "doc-2", name: "Trust Deed.pdf", size: "4.8 MB", status: "Verified" },
    { id: "doc-3", name: "NOC Certificate.pdf", size: "1.2 MB", status: "Verified" },
    { id: "doc-4", name: "PAN Card Copy.pdf", size: "850 KB", status: "Verified" },
    { id: "doc-5", name: "FCRA Certificate.pdf", size: "3.1 MB", status: "Verified" }
  ]);

  // Chat message state
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>({});
  const [myUserId, setMyUserId] = useState<string>("");
  const [chatPartners, setChatPartners] = useState<any[]>([]);

  const [activeChatId, setActiveChatId] = useState("");
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [newChatSearchQuery, setNewChatSearchQuery] = useState("");
  const [psSearchQuery, setPsSearchQuery] = useState("");
  const [psFilter, setPsFilter] = useState<"ALL" | "OPEN" | "UNDER_REVIEW" | "ASSIGNED">("ALL");
  const [psFilterOpen, setPsFilterOpen] = useState(false);
  const [psSort, setPsSort] = useState("LATEST");
  const [psSortOpen, setPsSortOpen] = useState(false);
  const [psPage, setPsPage] = useState(1);

  // Profile Editable States
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState("Green Earth Foundation");
  const [profileLocation, setProfileLocation] = useState("Pune, Maharashtra, India");
  const [profileEst, setProfileEst] = useState("2016");
  const [profileType, setProfileType] = useState("Trust");
  const [profileRegNo, setProfileRegNo] = useState("MH/12345/2016");
  const [profileDesc, setProfileDesc] = useState("We work towards creating a sustainable future by conserving nature, promoting awareness, and empowering communities.");
  const [profileAbout1, setProfileAbout1] = useState("Green Earth Foundation is a non-profit organization dedicated to environmental conservation, climate action, and community development. We believe in creating a balance between people and nature for a better tomorrow.");
  const [profileAbout2, setProfileAbout2] = useState("Our initiatives focus on tree plantation, waste management, water conservation, renewable energy awareness, and uplifting underprivileged communities through education and skill development.");
  const [profilePhone, setProfilePhone] = useState("+91 98765 43210");
  const [profileEmail, setProfileEmail] = useState("info@greenearthfoundation.org");
  const [profileWebsite, setProfileWebsite] = useState("www.greenearthfoundation.org");
  const [profileAddress, setProfileAddress] = useState("123, Green Avenue, Baner, Pune, Maharashtra - 411045, India");
  const [profilePan, setProfilePan] = useState("AABTG1234E");
  const [profile12A, setProfile12A] = useState("AABTG1234EE20216");
  const [profile80G, setProfile80G] = useState("AABTG1234EF20216");
  const [profileFcra, setProfileFcra] = useState("123456789");
  const [profileFocusAreas, setProfileFocusAreas] = useState(["Environment", "Education", "Community Development"]);
  const [profileBeneficiaries, setProfileBeneficiaries] = useState("Children, Youth, Women, Rural Communities, Environment");


  const [typedMessage, setTypedMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat when switching chats or sending/receiving a message
  useEffect(() => {
    if (activeTab === "Message / Chat") {
      messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
    }
  }, [activeChatId, activeTab]);

  useEffect(() => {
    if (activeTab === "Message / Chat") {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, activeTab]);

  // ── Socket: real-time incoming messages ───────────────────────────────
  useEffect(() => {
    if (!authorized || !myUserId) return;

    const socket = getSocket();

    const handleNewMessage = async (msg: {
      id: string;
      senderId: string;
      recipientId: string;
      content: string;
      createdAt: string;
    }) => {
      // Only process messages where I am the recipient (sender echoes are handled by optimistic UI)
      if (msg.senderId === myUserId) return;

      const { decryptText } = await import("@/lib/crypto");
      const key = getRoomKey(myUserId, msg.senderId);
      const decrypted = await decryptText(msg.content, key);

      const newMsg = {
        id: msg.id,
        sender: "COLLEGE" as const,
        text: decrypted,
        time: new Date(msg.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
        type: "text" as const,
      };

      setChatMessages(prev => ({
        ...prev,
        [msg.senderId]: [...(prev[msg.senderId] ?? []), newMsg],
      }));

      // Bump unread count in sidebar if this conversation isn't currently open
      setConversations(prev =>
        prev.map(c =>
          c.id === msg.senderId && activeChatId !== msg.senderId
            ? { ...c, unreadCount: (c.unreadCount ?? 0) + 1, lastMessage: decrypted }
            : c
        )
      );

      // Refresh dashboard notification badge
      loadDashboard();
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [authorized, myUserId, activeChatId]);

  // ── Existing tab-switch effect ─────────────────────────────────────────
  useEffect(() => {
    if (activeTab === "Message / Chat" && activeChatId && myUserId) {
      loadMessages(activeChatId);
    }
  }, [activeChatId, activeTab, myUserId]);

  useEffect(() => {
    if (activeTab === "Message / Chat") {
      loadChatData();
    }
  }, [activeTab]);

  // Load problem statements from backend when the tab is visited
  const loadProblems = async () => {
    setPsLoading(true);
    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      const data = await psApi.getMyOwn();
      setProblems(
        data.map((ps) => ({
          id: ps.id,
          title: ps.title,
          category: ps.category,
          location: ps.location,
          duration: ps.duration,
          studentsRequired: ps.studentsRequired,
          facultyRequired: ps.facultyRequired,
          status: ps.status as ProblemStatement["status"],
          description: ps.description,
          datePosted: new Date(ps.datePosted).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          applicationsCount: ps.applicationsCount,
          extraFields: ps.extraFields || {},
        }))
      );
    } catch (err) {
      console.error("Failed to load problem statements", err);
    } finally {
      setPsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "Problem Statement") {
      loadProblems();
    }
  }, [activeTab]);

  const loadDashboard = () => {
    import("@/lib/api").then(({ ngo }) => {
      ngo.getDashboard()
        .then((res) => {
          setDashboardData(res.data);
          setDashboardLoading(false);
          setDashboardError(null);
        })
        .catch((err) => {
          setDashboardLoading(false);
          if (
            err.message?.includes("401") ||
            err.message?.includes("Unauthorized") ||
            err.message?.includes("expired")
          ) {
            localStorage.removeItem("isLoggedIn");
            localStorage.removeItem("userRole");
            router.push("/login");
          } else if (
            err.message?.includes("403") ||
            err.message?.includes("Forbidden")
          ) {
            setDashboardError("Access Denied");
          } else {
            setDashboardError(err.message || "Unable to load dashboard.");
          }
        });
    });
  };

  const loadProfile = () => {
    import("@/lib/api").then(({ ngo }) => {
      ngo.getProfile()
        .then((res) => {
          const ngoData = res.data;
          setProfileName(ngoData.name || "");
          setProfileRegNo(ngoData.registrationNumber || "");
          
          const extra = ngoData.extraFields || {};
          setProfileDesc(extra.description || "");
          setProfileLocation(extra.location || "");
          setProfileEst(extra.estYear || "");
          setProfileType(extra.ngoType || "");
          setProfileAbout1(extra.about1 || "");
          setProfileAbout2(extra.about2 || "");
          setProfilePhone(extra.phone || "");
          setProfileEmail(extra.email || "");
          setProfileWebsite(extra.website || "");
          setProfileAddress(extra.address || "");
          setProfilePan(extra.pan || "");
          setProfile12A(extra.reg12A || "");
          setProfile80G(extra.reg80G || "");
          setProfileFcra(extra.fcra || "");
          setProfileFocusAreas(extra.focusAreas || []);
          setProfileBeneficiaries(extra.beneficiaries || "");
        })
        .catch(() => {
          // fallback or silient handle
        });
    });
  };

  const handleSaveProfile = () => {
    setIsEditingProfile(false);
    import("@/lib/api").then(({ ngo }) => {
      ngo.updateProfile({
        name: profileName,
        registrationNumber: profileRegNo,
        domainCategory: profileFocusAreas[0] || "Environment",
        description: profileDesc,
        location: profileLocation,
        estYear: profileEst,
        ngoType: profileType,
        about1: profileAbout1,
        about2: profileAbout2,
        phone: profilePhone,
        email: profileEmail,
        website: profileWebsite,
        address: profileAddress,
        pan: profilePan,
        reg12A: profile12A,
        reg80G: profile80G,
        fcra: profileFcra,
        focusAreas: profileFocusAreas,
        beneficiaries: profileBeneficiaries,
      })
      .then(() => {
        loadDashboard();
        loadProfile();
      })
      .catch((err) => {
        alert(err.message || "Failed to save profile changes.");
      });
    });
  };

  // Session guard — verify JWT cookie with backend
  useEffect(() => {
    import("@/lib/api").then(({ auth }) => {
      auth.me()
        .then((me) => {
          if (me.role !== "NGO_REP") {
            router.push("/login");
          } else {
            // Keep localStorage in sync for header rendering
            // Always overwrite localStorage so stale IDs from a previous session never bleed through
            localStorage.setItem("isLoggedIn", "true");
            localStorage.setItem("userRole", "NGO");
            localStorage.setItem("myUserId", me.userId);
            setAuthorized(true);
            setMyUserId(me.userId);
            loadDashboard();
            loadProfile();
            loadChatData(me.userId);
          }
        })
        .catch(() => {
          localStorage.removeItem("isLoggedIn");
          localStorage.removeItem("userRole");
          router.push("/login");
        });
    });
  }, [router]);

  // Periodic polling to update statistics automatically every 10 seconds
  useEffect(() => {
    if (!authorized) return;
    const interval = setInterval(() => {
      loadDashboard();
    }, 10000);
    return () => clearInterval(interval);
  }, [authorized]);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      disconnectSocket();
      import("@/lib/api").then(({ auth }) => {
        auth.logout().finally(() => {
          localStorage.removeItem("isLoggedIn");
          localStorage.removeItem("userRole");
          window.location.href = "/login";
        });
      });
    }
  };

  const handleCreatePS = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDesc) return;

    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      await psApi.create({
        title: newTitle,
        category: newCategory,
        location: newLocation,
        duration: newDuration,
        studentsRequired: newStudents,
        facultyRequired: newFaculty,
        description: newDesc,
        extraFields: {
          objective: newObjective,
          skillsRequired: newSkills,
          mode: newMode,
          applicationDeadline: newDeadline,
          expectedStartDate: newStartDate,
          budget: newBudget,
          projectReach: newReach,
        },
      });

      // Reset form and reload from backend
      setNewTitle("");
      setNewCategory("Environment");
      setNewLocation("Pune City");
      setNewDuration("3 Months");
      setNewStudents("10 - 15");
      setNewDesc("");
      setNewFaculty("1");
      setNewSkills("");
      setNewObjective("");
      setNewMode("Offline");
      setNewDeadline("");
      setNewStartDate("");
      setNewBudget("");
      setNewReach("");
      setShowCreateModal(false);
      await loadProblems();
      loadDashboard();
    } catch (err) {
      alert("Failed to create problem statement. Please try again.");
    }
  };

  const handleUpdatePS = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editId || !editTitle || !editDesc) return;

    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      const updated = await psApi.update(editId, {
        title: editTitle,
        category: editCategory,
        location: editLocation,
        duration: editDuration,
        studentsRequired: editStudents,
        facultyRequired: editFaculty,
        description: editDesc,
        status: editStatus,
        extraFields: {
          objective: editObjective,
          skillsRequired: editSkills,
          mode: editMode,
          applicationDeadline: editDeadline,
          expectedStartDate: editStartDate,
          budget: editBudget,
          projectReach: editReach,
        },
      });

      setProblems(prev =>
        prev.map(p =>
          p.id === editId ? {
            ...p,
            title: updated.title,
            category: updated.category,
            location: updated.location,
            duration: updated.duration,
            studentsRequired: updated.studentsRequired,
            facultyRequired: updated.facultyRequired,
            description: updated.description,
            status: updated.status as ProblemStatement["status"],
            extraFields: updated.extraFields || {},
          } : p
        )
      );
      setShowEditModal(false);
      if (selectedProblem?.id === editId) {
        setSelectedProblem({
          id: editId,
          title: updated.title,
          category: updated.category,
          location: updated.location,
          duration: updated.duration,
          studentsRequired: updated.studentsRequired,
          facultyRequired: updated.facultyRequired,
          description: updated.description,
          status: updated.status as ProblemStatement["status"],
          datePosted: selectedProblem.datePosted,
          applicationsCount: selectedProblem.applicationsCount,
          extraFields: updated.extraFields || {},
        });
      }
      loadDashboard();
    } catch (err) {
      alert("Failed to update problem statement. Please try again.");
    }
  };

  const openEditModal = (ps: ProblemStatement) => {
    setEditId(ps.id);
    setEditTitle(ps.title);
    setEditCategory(ps.category);
    setEditLocation(ps.location);
    setEditDuration(ps.duration || "3 Months");
    setEditStudents(ps.studentsRequired || "10 - 15");
    setEditDesc(ps.description);
    setEditFaculty(ps.facultyRequired || "1");
    setEditSkills(ps.extraFields?.skillsRequired || "");
    setEditObjective(ps.extraFields?.objective || "");
    setEditMode(ps.extraFields?.mode || "Offline");
    setEditDeadline(ps.extraFields?.applicationDeadline || "");
    setEditStartDate(ps.extraFields?.expectedStartDate || "");
    setEditBudget(ps.extraFields?.budget || "");
    setEditReach(ps.extraFields?.projectReach || "");
    setEditStatus(ps.status);
    setShowEditModal(true);
  };

  const getRoomKey = (myId: string, partnerId: string): string => {
    const sorted = [myId, partnerId].sort();
    return `${sorted[0]}_${sorted[1]}`;
  };

  // Accept an optional resolvedId so callers that already have the user ID
  // can pass it directly — avoiding a stale-closure read of the myUserId state.
  const loadChatData = async (resolvedId?: string) => {
    try {
      const { chat } = await import("@/lib/api");
      const { decryptText } = await import("@/lib/crypto");
      
      const conversationsData = await chat.getConversations();
      const partnersData = await chat.getPartners();
      
      // Priority: explicit argument > state > localStorage (last resort)
      const myId = resolvedId || myUserId || (typeof window !== "undefined" ? localStorage.getItem("myUserId") || "" : "");
      
      const decryptedConversations = await Promise.all(
        conversationsData.map(async (c: any) => {
          const key = getRoomKey(myId, c.id);
          const decryptedLastMsg = await decryptText(c.lastMessage, key);
          return {
            ...c,
            lastMessage: decryptedLastMsg,
            lastInteractionTimestamp: c.time ? new Date(c.time).getTime() : Date.now(),
            avatar: c.name.charAt(0),
            avatarBg: c.role === "NGO" ? "bg-green-50 text-green-700" : "bg-blue-50 text-blue-700",
          };
        })
      );
      
      setConversations(decryptedConversations);
      setChatPartners(partnersData);
    } catch (e) {
      console.error("Failed to load chat data", e);
    }
  };

  const loadMessages = async (partnerId: string) => {
    if (!partnerId || !myUserId) return;
    try {
      const { chat } = await import("@/lib/api");
      const { decryptText } = await import("@/lib/crypto");
      
      const messagesData = await chat.getMessages(partnerId);
      const key = getRoomKey(myUserId, partnerId);
      
      const decryptedMsgs = await Promise.all(
        messagesData.map(async (msg: any) => {
          const decryptedText = await decryptText(msg.content, key);
          const isMe = msg.senderId === myUserId;
          return {
            id: msg.id,
            sender: (isMe ? "NGO" : "COLLEGE") as "NGO" | "COLLEGE",
            text: decryptedText,
            time: new Date(msg.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
            type: "text" as "text" | "image" | "pdf"
          };
        })
      );
      
      setChatMessages(prev => ({
        ...prev,
        [partnerId]: decryptedMsgs
      }));
      
      setConversations(prev =>
        prev.map(c => (c.id === partnerId ? { ...c, unreadCount: 0 } : c))
      );
      
      loadDashboard();
    } catch (e) {
      console.error("Failed to load messages", e);
    }
  };

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim() || !activeChatId || !myUserId) return;

    const messageText = typedMessage;
    setTypedMessage("");

    try {
      const { chat } = await import("@/lib/api");
      const { encryptText } = await import("@/lib/crypto");

      const key = getRoomKey(myUserId, activeChatId);
      const encryptedText = await encryptText(messageText, key);

      const response = await chat.sendMessage(activeChatId, encryptedText);

      const newMsg = {
        id: response.id,
        sender: "NGO" as const,
        text: messageText,
        time: new Date(response.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
        type: "text" as const
      };

      setChatMessages(prev => ({
        ...prev,
        [activeChatId]: [...(prev[activeChatId] || []), newMsg]
      }));

      loadChatData();
      loadDashboard();
    } catch (err) {
      alert("Failed to send message.");
    }
  };

  const handleStartNewChat = (partner: any) => {
    const exists = conversations.some(c => c.id === partner.id);
    if (!exists) {
      const placeholderConv: Conversation = {
        id: partner.id,
        name: partner.name,
        avatar: partner.name.charAt(0),
        avatarBg: partner.role === "NGO" ? "bg-green-50 text-green-700" : "bg-blue-50 text-blue-700",
        lastMessage: "No messages yet",
        time: "Just now",
        lastInteractionTimestamp: Date.now(),
        unreadCount: 0,
        about: partner.about,
        email: partner.email,
        phone: partner.phone,
      };
      setConversations(prev => [placeholderConv, ...prev]);
    }
    setActiveChatId(partner.id);
    setShowNewChatModal(false);
  };

  const handleChatAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const isImg = file.type.startsWith("image/");
      const isPdf = file.type === "application/pdf";
      
      const newMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        sender: "NGO",
        time: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
        type: isImg ? "image" : isPdf ? "pdf" : "text",
        text: isImg ? undefined : isPdf ? undefined : `Sent file: ${file.name}`,
        fileUrl: isImg ? URL.createObjectURL(file) : undefined,
        fileName: file.name,
        fileSize: (file.size / (1024 * 1024)).toFixed(1) + " MB"
      };

      setChatMessages({
        ...chatMessages,
        [activeChatId]: [...(chatMessages[activeChatId] || []), newMsg]
      });

      // Update last message in conversation list
      setConversations(prev =>
        prev.map(c =>
          c.id === activeChatId
            ? {
                ...c,
                lastMessage: isImg ? "Photo" : isPdf ? "Document" : file.name,
                time: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
                lastInteractionTimestamp: Date.now()
              }
            : c
        )
      );
    }
  };

  const handlePhotoSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const objectUrls = filesArray.map(file => URL.createObjectURL(file));
      setSelectedImages(prev => [...prev, ...objectUrls]);
    }
  };

  const removeSelectedImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      const newDoc = {
        id: `doc-${Date.now()}`,
        name: file.name,
        size: `${sizeMB} MB`,
        status: "Pending Verification"
      };
      setDocuments(prev => [...prev, newDoc]);
      loadDashboard();
    }
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGalleryTitle.trim()) return;

    if (editingPostId) {
      // Edit post
      setGalleryPosts(prev =>
        prev.map(p =>
          p.id === editingPostId
            ? { ...p, text: newGalleryTitle, images: selectedImages }
            : p
        )
      );
      setEditingPostId(null);
    } else {
      // Create post
      const newPost: GalleryPost = {
        id: `gp-${Date.now()}`,
        author: "Green Earth Foundation",
        handle: "@greenearthfoundation",
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        timestamp: Date.now(),
        text: newGalleryTitle,
        images: selectedImages,
        type: "photo"
      };
      setGalleryPosts([newPost, ...galleryPosts]);

      const newAct: Activity = {
        id: `act-${Date.now()}`,
        text: "New gallery post published",
        target: `"${newGalleryTitle.length > 35 ? newGalleryTitle.substring(0, 35) + '...' : newGalleryTitle}"`,
        time: "Just now",
        type: "gallery"
      };
      setActivities([newAct, ...activities]);
    }
    setNewGalleryTitle("");
    setSelectedImages([]);
    loadDashboard();
  };

  const handleDeletePost = (id: string) => {
    setGalleryPosts(prev => prev.filter(p => p.id !== id));
    setActivePostMenuId(null);
    loadDashboard();
  };

  const handleEditPost = (post: GalleryPost) => {
    setNewGalleryTitle(post.text);
    setSelectedImages(post.images || []);
    setEditingPostId(post.id);
    setActivePostMenuId(null);
  };

  const handleDeleteProblem = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this problem statement?")) return;
    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      await psApi.delete(id);
      setProblems(prev => prev.filter(p => p.id !== id));
      loadDashboard();
    } catch (err) {
      alert("Failed to delete problem statement.");
    }
  };

  const handleReopenProblem = async (id: string) => {
    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      const updated = await psApi.reopen(id);
      setProblems(prev =>
        prev.map(p =>
          p.id === id ? {
            ...p,
            status: updated.status as ProblemStatement["status"]
          } : p
        )
      );
      loadDashboard();
    } catch (err) {
      alert("Failed to reopen problem statement.");
    }
  };

  if (!authorized) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full border-4 border-green-700 border-t-transparent animate-spin"></div>
          <p className="text-slate-500 font-semibold text-base">Verifying session...</p>
        </div>
      </div>
    );
  }

  // Sidebar Menu Items
  const menuItems = [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "Profile", icon: User },
    { label: "Gallery", icon: ImageIcon },
    { label: "Problem Statement", icon: FileText },
    { label: "Documents", icon: Folder },
    { label: "Message / Chat", icon: MessageSquare }
  ];

  return (
    <div className="min-h-screen flex bg-[#f9fafb] font-sans overflow-hidden">
      
      {/* 1. Left Sidebar */}
      <aside className="w-[280px] h-screen bg-[#042d18] text-white shrink-0 flex flex-col justify-between p-6 sticky top-0">
        <div className="flex flex-col">
          {/* Logo Section */}
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center overflow-hidden shrink-0 select-none">
              <img src="/images-website/logo.png" alt="SevaSaarthi Logo" className="w-full h-full object-contain" />
            </div>
            <div className="leading-tight">
              <span className="text-2xl font-bold tracking-tight block">Seva<span className="text-[#4ade80]">Saarthi</span></span>
              <span className="text-[11px] text-green-300/80 block mt-0.5 font-semibold">Collaborate. Contribute. Create Impact.</span>
            </div>
          </Link>

          {/* Heading */}
          <div className="text-[11px] font-bold text-green-400/85 tracking-widest uppercase mt-12 mb-4 select-none">
            NGO Dashboard
          </div>

          {/* Nav List */}
          <nav className="flex flex-col gap-1.5">
            {menuItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.label;
              return (
                <button
                  key={item.label}
                  onClick={() => setActiveTab(item.label)}
                  className={`flex items-center gap-3.5 w-full py-3.5 px-4 rounded-xl text-[15px] font-semibold transition-all duration-150 cursor-pointer ${
                    isActive
                      ? "bg-[#0b5e32] text-white shadow-sm"
                      : "text-green-100/70 hover:bg-[#074724] hover:text-white"
                  }`}
                >
                  <Icon className="h-5.5 w-5.5 shrink-0" strokeWidth={2.2} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Dropdown at Bottom */}
        <div className="flex flex-col gap-1.5 border-t border-green-950/60 pt-4">
          <button
            onClick={() => setMoreOptionsOpen(!moreOptionsOpen)}
            className="flex items-center justify-between w-full py-3 px-4 rounded-xl text-[15px] font-semibold text-green-100/70 hover:bg-[#074724] hover:text-white transition cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <Plus className="h-5.5 w-5.5 shrink-0 rotate-45" />
              <span>More Options</span>
            </div>
            <ChevronDown className={`h-4.5 w-4.5 transition-transform duration-200 ${moreOptionsOpen ? "rotate-180" : ""}`} />
          </button>

          {moreOptionsOpen && (
            <div className="flex flex-col gap-1.5 pl-4 animate-in fade-in duration-150">
              <button
                onClick={handleLogout}
                className="flex items-center gap-3.5 w-full py-2.5 px-4 rounded-xl text-sm font-bold text-red-300 hover:bg-red-950/40 hover:text-red-200 transition cursor-pointer"
              >
                <LogOut className="h-4.5 w-4.5 shrink-0" />
                Logout
              </button>
              <Link
                href="/"
                className="flex items-center gap-3.5 w-full py-2.5 px-4 rounded-xl text-sm font-bold text-green-100/70 hover:bg-[#074724] hover:text-white transition"
              >
                <Home className="h-4.5 w-4.5 shrink-0" />
                Back to Home
              </Link>
            </div>
          )}

          {/* Changemaker Card in Sidebar */}
          <div className="mt-6 bg-[#032212] border border-green-900/40 rounded-2xl p-4 relative overflow-hidden select-none">
            <div className="h-8 w-8 rounded-lg bg-green-950 border border-green-800/45 flex items-center justify-center mb-3">
              <Leaf className="h-4.5 w-4.5 text-green-400" />
            </div>
            <h4 className="text-xs font-bold text-white leading-tight">Every small step creates a big impact.</h4>
            <p className="text-[10px] text-green-300/60 font-semibold mt-1">Thank you for being a changemaker!</p>
            <div className="absolute right-3.5 bottom-3.5">
              <Heart className="h-4 w-4 text-green-500/40 fill-transparent" />
            </div>
          </div>
        </div>
      </aside>

      {/* 2. Main Content Panel */}
      <div className={`flex-grow flex flex-col bg-[#f9fafb] relative ${
        activeTab === "Message / Chat" ? "h-screen overflow-hidden" : "min-h-screen overflow-y-auto"
      }`}>
        
        {/* Top Header Navigation */}
        <header className="h-16 border-b border-gray-100 bg-white flex items-center justify-between px-8 sticky top-0 z-30 shadow-xs shrink-0">
          <button className="text-gray-500 hover:text-gray-800 p-2 hover:bg-slate-50 rounded-lg cursor-pointer">
            <Menu className="h-6 w-6" />
          </button>

          <div className="flex items-center gap-5">
            {/* Notifications */}
            {(() => {
              const totalUnreadCount = dashboardData?.stats?.unreadMessages ?? 0;
              return (
                <div className="relative">
                  <button
                    onClick={() => setNotificationsDropdownOpen(!notificationsDropdownOpen)}
                    className="h-11 w-11 border border-slate-100 hover:bg-slate-50 flex items-center justify-center rounded-xl text-gray-500 hover:text-gray-800 transition relative cursor-pointer"
                  >
                    <Bell className="h-5.5 w-5.5" />
                    {totalUnreadCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-red-600 text-[10px] font-extrabold text-white flex items-center justify-center border-2 border-white select-none">
                        {totalUnreadCount}
                      </span>
                    )}
                  </button>

                  {notificationsDropdownOpen && (
                    <div className="absolute right-0 mt-2.5 w-[350px] bg-white border border-slate-150 rounded-2xl shadow-xl py-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                      <div className="px-4.5 pb-2.5 border-b border-slate-100 flex items-center justify-between">
                        <span className="font-extrabold text-gray-950 text-[15px]">Recent Messages</span>
                        {totalUnreadCount > 0 && (
                          <span className="text-[11px] font-extrabold text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded-md uppercase tracking-wider">
                            {totalUnreadCount} New
                          </span>
                        )}
                      </div>
                      <div className="max-h-[290px] overflow-y-auto divide-y divide-slate-50 mt-1">
                        {totalUnreadCount === 0 ? (
                          <div className="p-6 text-center text-gray-400 text-sm font-semibold leading-relaxed">
                            No new message notifications.
                          </div>
                        ) : (
                          (dashboardData?.pendingMessages || []).map((msg: any) => (
                            <div
                              key={msg.id}
                              onClick={() => {
                                setActiveTab("Message / Chat");
                                setNotificationsDropdownOpen(false);
                              }}
                              className="p-3.5 hover:bg-slate-50 cursor-pointer flex gap-3 transition text-left"
                            >
                              <div className="h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm bg-green-50 text-green-700 border border-green-200 shrink-0 select-none">
                                {msg.senderName.charAt(0)}
                              </div>
                              <div className="leading-tight min-w-0 flex-grow">
                                <div className="flex justify-between items-baseline mb-0.5">
                                  <span className="block font-extrabold text-gray-950 text-sm truncate max-w-[140px]">{msg.senderName}</span>
                                  <span className="text-[11px] text-gray-400 font-bold">{formatRelativeTime(msg.createdAt)}</span>
                                </div>
                                <p className="text-xs text-slate-500 font-semibold truncate mt-0.5">
                                  {msg.content}
                                </p>
                              </div>
                              <span className="h-2 w-2 rounded-full bg-red-600 shrink-0 self-center"></span>
                            </div>
                          ))
                        )}
                      </div>
                      {totalUnreadCount > 0 && (
                        <div className="px-4.5 pt-2.5 border-t border-slate-100">
                          <button
                            onClick={() => {
                              setActiveTab("Message / Chat");
                              setNotificationsDropdownOpen(false);
                            }}
                            className="w-full text-center text-sm font-bold text-[#15803D] hover:underline cursor-pointer"
                          >
                            Open Message Center
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-3.5 hover:bg-slate-50 p-2 rounded-xl border border-slate-100/30 transition cursor-pointer"
              >
                <div className="h-9 w-9 rounded-full bg-green-50 border border-green-200 flex items-center justify-center text-sm font-bold text-green-700">
                  GE
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-sm font-bold text-gray-900 leading-tight">Green Earth Foundation</p>
                  <p className="text-xs text-gray-400 font-semibold mt-0.5">NGO Account</p>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-500" />
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-lg py-25 z-50">
                  <button onClick={() => { setActiveTab("Profile"); setProfileDropdownOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-slate-50">NGO Profile</button>
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50">Logout</button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Tab Render Switch */}
        <div className={`flex-grow flex flex-col ${
          activeTab === "Message / Chat" ? "p-0 h-[calc(100vh-64px)] min-h-0 overflow-hidden" : "p-6 md:p-8 justify-between"
        }`}>
          
          {/* TAB 1: DASHBOARD */}
          {activeTab === "Dashboard" && (
            dashboardLoading ? (
              <div className="space-y-8 animate-pulse flex-grow flex flex-col justify-between">
                <div className="space-y-8">
                  {/* Welcome Card Skeleton */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                    <div className="space-y-3 w-full sm:w-2/3">
                      <div className="h-8 bg-slate-200 rounded-lg w-1/2"></div>
                      <div className="h-4 bg-slate-100 rounded-lg w-3/4"></div>
                    </div>
                    <div className="h-14 bg-slate-100 rounded-xl w-44 shrink-0"></div>
                  </div>

                  {/* Stats Grid Skeletons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="bg-white border border-slate-100 rounded-2xl p-6 flex items-center gap-5">
                        <div className="w-14 h-14 bg-slate-100 rounded-xl shrink-0"></div>
                        <div className="space-y-2 w-full">
                          <div className="h-7 bg-slate-200 rounded-lg w-1/3"></div>
                          <div className="h-4 bg-slate-100 rounded-lg w-1/2"></div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Activity Timeline Skeleton */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-6 space-y-6">
                    <div className="flex justify-between items-center">
                      <div className="h-6 bg-slate-200 rounded-lg w-1/4"></div>
                      <div className="h-8 bg-slate-100 rounded-lg w-20"></div>
                    </div>
                    <div className="space-y-6 pl-8 border-l-2 border-slate-100">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="relative space-y-2">
                          <div className="absolute -left-[45px] top-0.5 h-7 w-7 rounded-full bg-slate-200 border-2 border-white"></div>
                          <div className="h-5 bg-slate-200 rounded-lg w-2/3"></div>
                          <div className="h-4 bg-slate-100 rounded-lg w-1/2"></div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : dashboardError ? (
              <div className="bg-white border border-slate-100 rounded-2xl p-8 text-center space-y-4 max-w-md mx-auto my-12 shadow-xs">
                <div className="text-red-500 font-bold text-lg">
                  {dashboardError === "Access Denied" ? "Access Denied" : "Unable to load dashboard"}
                </div>
                <p className="text-sm text-gray-500 font-semibold leading-relaxed">
                  {dashboardError === "Access Denied"
                    ? "You do not have permission to view this dashboard."
                    : "Please check your network connection and try again."}
                </p>
                {dashboardError !== "Access Denied" && (
                  <button
                    onClick={loadDashboard}
                    className="px-5 py-2.5 bg-green-700 hover:bg-green-800 text-white text-sm font-bold rounded-xl transition cursor-pointer"
                  >
                    Retry Connection
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-8 animate-in fade-in duration-200 flex-grow flex flex-col justify-between">
                
                {/* Welcome banner & Stats grid wrapper */}
                <div className="space-y-8">
                  {/* Welcome Card */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                    <div>
                      <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                        Welcome back, <span className="text-green-700">{dashboardData?.ngo?.name || "NGO Partner"}</span>! 👋
                      </h2>
                      <p className="text-base text-gray-500 mt-1.5 font-semibold">
                        Here&apos;s what&apos;s happening with your organization today.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab("Profile")}
                      className="flex items-center justify-between gap-5 border border-slate-100 hover:border-slate-200 hover:bg-slate-50 rounded-xl p-3.5 bg-[#fcfdfc] transition cursor-pointer shrink-0 w-full sm:w-auto"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 bg-green-50 rounded-lg flex items-center justify-center text-green-700">
                          <User className="h-6 w-6" />
                        </div>
                        <div className="text-left">
                          <h4 className="text-sm font-bold text-gray-800 leading-tight">
                            {dashboardData?.ngo?.profileCompletion === 100 ? "Profile Complete" : `${dashboardData?.ngo?.profileCompletion ?? 0}% Complete`}
                          </h4>
                          <p className="text-xs text-gray-400 font-semibold mt-0.5">
                            {dashboardData?.ngo?.profileCompletion === 100 ? "Your profile is up to date" : "Keep your organization information up to date"}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="h-4.5 w-4.5 text-gray-400" />
                    </button>
                  </div>

                  {/* Stats row (4 cards matching NGO Portal) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Stats 1 */}
                    <div
                      onClick={() => setActiveTab("Problem Statement")}
                      className="bg-white border border-slate-100 hover:border-green-200 hover:shadow-xs transition duration-150 rounded-2xl p-6 shadow-xs flex items-center gap-5 cursor-pointer"
                    >
                      <div className="w-14 h-14 bg-green-50 rounded-xl flex items-center justify-center text-green-700 shrink-0">
                        <Users className="h-7 w-7" />
                      </div>
                      <div>
                        <h3 className="text-4xl font-extrabold text-gray-900">{dashboardData?.stats?.problemStatements ?? 0}</h3>
                        <p className="text-sm font-bold text-gray-500 mt-0.5">Problem Statements</p>
                        <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-md mt-2 inline-block">Active</span>
                      </div>
                    </div>
                    {/* Stats 2 */}
                    <div
                      onClick={() => setActiveTab("Gallery")}
                      className="bg-white border border-slate-100 hover:border-blue-200 hover:shadow-xs transition duration-150 rounded-2xl p-6 shadow-xs flex items-center gap-5 cursor-pointer"
                    >
                      <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                        <ImageIcon className="h-7 w-7" />
                      </div>
                      <div>
                        <h3 className="text-4xl font-extrabold text-gray-900">{dashboardData?.stats?.galleryPosts ?? 0}</h3>
                        <p className="text-sm font-bold text-gray-500 mt-0.5">Gallery Posts</p>
                        <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md mt-2 inline-block">Published</span>
                      </div>
                    </div>
                    {/* Stats 3 */}
                    <div
                      onClick={() => setActiveTab("Documents")}
                      className="bg-white border border-slate-100 hover:border-amber-200 hover:shadow-xs transition duration-150 rounded-2xl p-6 shadow-xs flex items-center gap-5 cursor-pointer"
                    >
                      <div className="w-14 h-14 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 shrink-0">
                        <Folder className="h-7 w-7" />
                      </div>
                      <div>
                        <h3 className="text-4xl font-extrabold text-gray-900">{dashboardData?.stats?.documents ?? 0}</h3>
                        <p className="text-sm font-bold text-gray-500 mt-0.5">Documents</p>
                        <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md mt-2 inline-block">Uploaded</span>
                      </div>
                    </div>
                    {/* Stats 4 */}
                    <div
                      onClick={() => setActiveTab("Message / Chat")}
                      className="bg-white border border-slate-100 hover:border-purple-200 hover:shadow-xs transition duration-150 rounded-2xl p-6 shadow-xs flex items-center gap-5 cursor-pointer"
                    >
                      <div className="w-14 h-14 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 shrink-0">
                        <MessageSquare className="h-7 w-7" />
                      </div>
                      <div>
                        <h3 className="text-4xl font-extrabold text-gray-900">{dashboardData?.stats?.unreadMessages ?? 0}</h3>
                        <p className="text-sm font-bold text-gray-500 mt-0.5">Messages</p>
                        <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md mt-2 inline-block">Unread</span>
                      </div>
                    </div>
                  </div>

                  {/* Recent Activity Timeline Panel */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2">
                        <Clock className="h-5.5 w-5.5 text-gray-500" />
                        <h3 className="text-lg font-bold text-gray-900">Recent Activity</h3>
                      </div>
                      <button
                        onClick={() => setActiveTab("Dashboard")} // Or route to activity history if applicable
                        className="text-sm font-bold text-[#15803D] hover:underline bg-[#fcfdfc] border border-slate-100 rounded-lg px-4 py-2 cursor-pointer"
                      >
                        View All
                      </button>
                    </div>

                    {/* Timeline */}
                    {(dashboardData?.recentActivity || []).length === 0 ? (
                      <div className="py-8 text-center text-gray-400 font-bold text-sm border border-dashed border-slate-100 rounded-xl select-none">
                        No recent activity yet.
                      </div>
                    ) : (
                      <div className="relative pl-8 border-l-2 border-slate-100 space-y-6">
                        {dashboardData.recentActivity.map((act: any) => (
                          <div key={act.id} className="relative group">
                            {/* Circle Bullet Icon */}
                            <span className={`absolute -left-[45px] top-0.5 h-7 w-7 rounded-full border-2 border-white flex items-center justify-center shadow-xs shrink-0 ${
                              act.type === "problem"
                                ? "bg-green-50 text-green-700"
                                : act.type === "gallery"
                                ? "bg-blue-50 text-blue-600"
                                : act.type === "document"
                                ? "bg-amber-50 text-amber-600"
                                : "bg-purple-50 text-purple-600"
                            }`}>
                              {act.type === "problem" ? <FileText className="h-4 w-4" /> :
                               act.type === "gallery" ? <ImageIcon className="h-4 w-4" /> :
                               act.type === "document" ? <Folder className="h-4 w-4" /> :
                               <MessageSquare className="h-4 w-4" />}
                            </span>
                            
                            <div className="flex justify-between items-start gap-4">
                              <div>
                                <span className="text-[15px] font-bold text-gray-800 leading-snug">{act.title}</span>
                                <p className={`text-sm mt-0.5 leading-snug font-semibold ${
                                  act.type === "problem" ? "text-green-700" :
                                  act.type === "gallery" ? "text-blue-600" :
                                  act.type === "document" ? "text-amber-600" :
                                  "text-purple-600"
                                }`}>
                                  {act.description}
                                </p>
                              </div>
                              <span className="text-xs font-bold text-slate-400 tracking-wide uppercase shrink-0">
                                {formatRelativeTime(act.createdAt)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

              {/* Bottom Banner with inline vector SVG decoration matching puzzle design */}
              <div className="bg-[#f0f9f0] border border-green-100/50 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden mt-8 shrink-0">
                <div className="max-w-lg z-10 text-center md:text-left">
                  <h3 className="text-xl font-bold text-gray-900">Together, We Create Impact</h3>
                  <p className="text-sm text-slate-500 leading-relaxed font-semibold mt-2">
                    Collaborate with educational institutions and build solutions that bring real change to the community.
                  </p>
                </div>
                {/* SVG Illustration - Green puzzle pieces and silhouettes */}
                <div className="w-full md:w-64 h-24 relative select-none z-0 shrink-0">
                  <svg className="w-full h-full text-green-700/20" viewBox="0 0 250 100" fill="currentColor">
                    <circle cx="60" cy="50" r="14" />
                    <line x1="60" y1="64" x2="60" y2="90" stroke="currentColor" strokeWidth="6" />
                    <line x1="60" y1="70" x2="45" y2="85" stroke="currentColor" strokeWidth="4" />
                    <line x1="60" y1="70" x2="75" y2="85" stroke="currentColor" strokeWidth="4" />
                    
                    <circle cx="190" cy="50" r="14" />
                    <line x1="190" y1="64" x2="190" y2="90" stroke="currentColor" strokeWidth="6" />
                    <line x1="190" y1="70" x2="175" y2="85" stroke="currentColor" strokeWidth="4" />
                    <line x1="190" y1="70" x2="205" y2="85" stroke="currentColor" strokeWidth="4" />
                    
                    {/* Left Puzzle */}
                    <path d="M 85,60 H 110 V 85 H 85 Z" className="text-green-700/35" />
                    <circle cx="110" cy="72.5" r="5" className="text-[#f0f9f0]" />
                    <circle cx="97.5" cy="60" r="5" className="text-green-700/35" />

                    {/* Right Puzzle */}
                    <path d="M 125,60 H 150 V 85 H 125 Z" className="text-green-700/35" />
                    <circle cx="125" cy="72.5" r="5" className="text-green-700/35" />
                    <circle cx="137.5" cy="60" r="5" className="text-[#f0f9f0]" />
                  </svg>
                </div>
              </div>

            </div>
          ))}

          {/* TAB 2: PROFILE */}
          {activeTab === "Profile" && (
            <div className="space-y-6 flex-grow animate-in fade-in duration-200">
              
              {/* Breadcrumbs */}
              <div className="flex items-center gap-2 text-xs font-bold text-gray-400 select-none">
                <Link href="/" className="hover:text-green-700 flex items-center gap-1 transition">
                  <Home className="h-3.5 w-3.5" />
                </Link>
                <span className="text-gray-300">/</span>
                <span className="text-gray-500 uppercase tracking-wide">Profile</span>
              </div>

              {/* Profile Header Card */}
              <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-3xs relative overflow-hidden flex flex-col md:flex-row items-center md:items-start gap-6">
                
                {/* Background tree pattern illustration */}
                <div className="absolute right-0 bottom-0 top-0 w-1/2 pointer-events-none opacity-60 select-none hidden md:block">
                  <div className="absolute right-0 bottom-0 h-[100%] w-full bg-gradient-to-l from-emerald-50/40 via-transparent to-transparent"></div>
                  {/* Subtle trees vector inside SVG */}
                  <svg className="w-full h-full text-emerald-800/10" viewBox="0 0 300 120" fill="currentColor">
                    <path d="M220,30 Q225,25 230,30 Q232,27 235,30 Q229,28 220,30 Z" />
                    <path d="M250,20 Q253,16 257,20 Q259,18 261,20 Q256,18 250,20 Z" />
                    <path d="M280,120 L280,70 L265,95 L275,95 L260,110 L295,110 L280,70 Z" />
                    <path d="M255,120 L255,80 L245,100 L250,100 L240,115 L270,115 L255,80 Z" />
                    <path d="M225,120 L225,90 L218,105 L222,105 L215,115 L235,115 L225,90 Z" />
                  </svg>
                </div>

                {/* Avatar Frame */}
                <div className="relative shrink-0 select-none">
                  <div className="h-32 w-32 rounded-full border-4 border-white shadow-md overflow-hidden bg-emerald-50 flex items-center justify-center">
                    <img src="/images-website/logo.png" alt="Profile" className="w-[85%] h-[85%] object-contain" />
                  </div>
                  <button className="absolute bottom-1 right-1 h-8 w-8 rounded-full bg-white border border-slate-200 shadow-xs flex items-center justify-center cursor-pointer hover:bg-slate-50 text-slate-500 hover:text-green-700 transition">
                    <Camera className="h-4 w-4" />
                  </button>
                </div>

                {/* Organization Details */}
                <div className="flex-grow text-center md:text-left relative z-10 w-full">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-col md:flex-row items-center gap-3">
                        <h2 className="text-2xl font-extrabold text-gray-900">{profileName}</h2>
                        <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-green-50 text-green-700 border border-green-200 select-none shrink-0">
                          <CheckCircle2 className="h-3 w-3" /> Verified NGO
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 font-semibold mt-2.5 max-w-xl leading-relaxed">
                        {profileDesc}
                      </p>
                    </div>

                    {isEditingProfile ? (
                      <div className="flex gap-2 self-center">
                        <button
                          onClick={handleSaveProfile}
                          className="flex items-center gap-2 px-5 py-2.5 bg-green-700 hover:bg-green-800 text-white text-sm font-bold rounded-xl shadow-xs transition shrink-0 select-none cursor-pointer"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Save Changes
                        </button>
                        <button
                          onClick={() => setIsEditingProfile(false)}
                          className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold rounded-xl shadow-xs transition shrink-0 select-none cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setIsEditingProfile(true)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-[#042d18] hover:bg-[#074724] text-white text-sm font-bold rounded-xl shadow-xs transition shrink-0 select-none cursor-pointer self-center"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit Profile
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {isEditingProfile ? (
                <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-xs animate-in fade-in duration-200">
                  <h3 className="text-lg font-bold text-gray-900 mb-6">Edit Profile Details</h3>
                  <div className="space-y-6">
                    {/* Basic Organization Details */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Basic Information</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">Organization Name</label>
                          <input
                            type="text"
                            value={profileName}
                            onChange={e => setProfileName(e.target.value)}
                            className="w-full text-sm py-2.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-green-700 text-slate-800 font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">Description Tagline</label>
                          <input
                            type="text"
                            value={profileDesc}
                            onChange={e => setProfileDesc(e.target.value)}
                            className="w-full text-sm py-2.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-green-700 text-slate-800 font-semibold"
                          />
                        </div>
                      </div>
                    </div>

                    <hr className="border-slate-100" />

                    {/* Stats details */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Quick Profile Stats</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">Location</label>
                          <input
                            type="text"
                            value={profileLocation}
                            onChange={e => setProfileLocation(e.target.value)}
                            className="w-full text-sm py-2.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-green-700 text-slate-800 font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">Established In</label>
                          <input
                            type="text"
                            value={profileEst}
                            onChange={e => setProfileEst(e.target.value)}
                            className="w-full text-sm py-2.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-green-700 text-slate-800 font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">NGO Type</label>
                          <input
                            type="text"
                            value={profileType}
                            onChange={e => setProfileType(e.target.value)}
                            className="w-full text-sm py-2.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-green-700 text-slate-800 font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">Registration No</label>
                          <input
                            type="text"
                            value={profileRegNo}
                            onChange={e => setProfileRegNo(e.target.value)}
                            className="w-full text-sm py-2.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-green-700 text-slate-800 font-semibold"
                          />
                        </div>
                      </div>
                    </div>

                    <hr className="border-slate-100" />

                    {/* About details */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">About Paragraphs</h4>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">About Paragraph 1</label>
                          <textarea
                            rows={3}
                            value={profileAbout1}
                            onChange={e => setProfileAbout1(e.target.value)}
                            className="w-full text-sm py-2.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-green-700 text-slate-800 font-semibold resize-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">About Paragraph 2</label>
                          <textarea
                            rows={3}
                            value={profileAbout2}
                            onChange={e => setProfileAbout2(e.target.value)}
                            className="w-full text-sm py-2.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-green-700 text-slate-800 font-semibold resize-none"
                          />
                        </div>
                      </div>
                    </div>

                    <hr className="border-slate-100" />

                    {/* Contact Details */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Contact Information</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">Phone Number</label>
                          <input
                            type="text"
                            value={profilePhone}
                            onChange={e => setProfilePhone(e.target.value)}
                            className="w-full text-sm py-2.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-green-700 text-slate-800 font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">Email</label>
                          <input
                            type="email"
                            value={profileEmail}
                            onChange={e => setProfileEmail(e.target.value)}
                            className="w-full text-sm py-2.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-green-700 text-slate-800 font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">Website URL</label>
                          <input
                            type="text"
                            value={profileWebsite}
                            onChange={e => setProfileWebsite(e.target.value)}
                            className="w-full text-sm py-2.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-green-700 text-slate-800 font-semibold"
                          />
                        </div>
                      </div>
                      <div className="mt-4">
                        <label className="block text-xs font-bold text-gray-500 mb-1">Office Address</label>
                        <input
                          type="text"
                          value={profileAddress}
                          onChange={e => setProfileAddress(e.target.value)}
                          className="w-full text-sm py-2.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-green-700 text-slate-800 font-semibold"
                        />
                      </div>
                    </div>

                    <hr className="border-slate-100" />

                    {/* Legal registration details */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Legal & Tax Declarations</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">PAN Number</label>
                          <input
                            type="text"
                            value={profilePan}
                            onChange={e => setProfilePan(e.target.value)}
                            className="w-full text-sm py-2.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-green-700 text-slate-800 font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">12A Reg No.</label>
                          <input
                            type="text"
                            value={profile12A}
                            onChange={e => setProfile12A(e.target.value)}
                            className="w-full text-sm py-2.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-green-700 text-slate-800 font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">80G Reg No.</label>
                          <input
                            type="text"
                            value={profile80G}
                            onChange={e => setProfile80G(e.target.value)}
                            className="w-full text-sm py-2.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-green-700 text-slate-800 font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">FCRA Registration No.</label>
                          <input
                            type="text"
                            value={profileFcra}
                            onChange={e => setProfileFcra(e.target.value)}
                            className="w-full text-sm py-2.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-green-700 text-slate-800 font-semibold"
                          />
                        </div>
                      </div>
                    </div>

                    <hr className="border-slate-100" />

                    {/* Beneficiaries details */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Focus Areas & Beneficiaries</h4>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">Target Beneficiaries</label>
                        <input
                          type="text"
                          value={profileBeneficiaries}
                          onChange={e => setProfileBeneficiaries(e.target.value)}
                          className="w-full text-sm py-2.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-green-700 text-slate-800 font-semibold"
                        />
                      </div>
                    </div>

                    {/* Save Actions */}
                    <div className="flex gap-3.5 pt-4">
                      <button
                        onClick={handleSaveProfile}
                        className="px-6 py-2.5 bg-green-700 hover:bg-green-800 text-white text-sm font-bold rounded-xl shadow-xs transition select-none cursor-pointer"
                      >
                        Save Changes
                      </button>
                      <button
                        onClick={() => setIsEditingProfile(false)}
                        className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold rounded-xl transition select-none cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* Quick Stats Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 select-none">
                    
                    {/* Location */}
                    <div className="bg-white border border-slate-100 rounded-2xl p-4.5 shadow-3xs flex items-center gap-4.5">
                      <div className="h-11 w-11 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center shrink-0">
                        <MapPin className="h-5 w-5 text-green-700" />
                      </div>
                      <div className="leading-snug">
                        <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Registered Location</span>
                        <span className="block text-sm font-extrabold text-gray-900 mt-0.5">{profileLocation}</span>
                      </div>
                    </div>

                    {/* Established */}
                    <div className="bg-white border border-slate-100 rounded-2xl p-4.5 shadow-3xs flex items-center gap-4.5">
                      <div className="h-11 w-11 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center shrink-0">
                        <Calendar className="h-5 w-5 text-green-700" />
                      </div>
                      <div className="leading-snug">
                        <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Established In</span>
                        <span className="block text-sm font-extrabold text-gray-900 mt-0.5">{profileEst}</span>
                      </div>
                    </div>

                    {/* NGO Type */}
                    <div className="bg-white border border-slate-100 rounded-2xl p-4.5 shadow-3xs flex items-center gap-4.5">
                      <div className="h-11 w-11 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center shrink-0">
                        <Users className="h-5 w-5 text-green-700" />
                      </div>
                      <div className="leading-snug">
                        <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">NGO Type</span>
                        <span className="block text-sm font-extrabold text-gray-900 mt-0.5">{profileType}</span>
                      </div>
                    </div>

                    {/* Reg No */}
                    <div className="bg-white border border-slate-100 rounded-2xl p-4.5 shadow-3xs flex items-center gap-4.5">
                      <div className="h-11 w-11 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center shrink-0">
                        <ShieldCheck className="h-5 w-5 text-green-700" />
                      </div>
                      <div className="leading-snug">
                        <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Registration No.</span>
                        <span className="block text-sm font-extrabold text-gray-900 mt-0.5">{profileRegNo}</span>
                      </div>
                    </div>

                  </div>

                  {/* About Us & Contact Info column split */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    {/* Left Column: About Us */}
                    <div className="lg:col-span-7 bg-white border border-slate-100 rounded-3xl p-6.5 shadow-3xs flex flex-col gap-5">
                      <div className="flex items-center gap-3 pb-3 border-b border-slate-50 select-none">
                        <Building2 className="h-5.5 w-5.5 text-green-700" />
                        <h3 className="text-[17px] font-extrabold text-gray-900">About Us</h3>
                      </div>
                      <p className="text-sm font-semibold text-slate-500 leading-relaxed">
                        {profileAbout1}
                      </p>
                      <p className="text-sm font-semibold text-slate-500 leading-relaxed">
                        {profileAbout2}
                      </p>
                    </div>

                    {/* Right Column: Contact Information */}
                    <div className="lg:col-span-5 bg-white border border-slate-100 rounded-3xl p-6.5 shadow-3xs flex flex-col gap-5">
                      <div className="flex items-center gap-3 pb-3 border-b border-slate-50 select-none">
                        <Phone className="h-5.5 w-5.5 text-green-700" />
                        <h3 className="text-[17px] font-extrabold text-gray-900">Contact Information</h3>
                      </div>
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center gap-3.5">
                          <Phone className="h-4.5 w-4.5 text-gray-400" />
                          <span className="text-sm font-bold text-slate-700">{profilePhone}</span>
                        </div>
                        <div className="flex items-center gap-3.5">
                          <Mail className="h-4.5 w-4.5 text-gray-400" />
                          <span className="text-sm font-bold text-slate-700">{profileEmail}</span>
                        </div>
                        <div className="flex items-center gap-3.5">
                          <Globe className="h-4.5 w-4.5 text-gray-400" />
                          <span className="text-sm font-bold text-slate-700">{profileWebsite}</span>
                        </div>
                        <div className="flex items-start gap-3.5">
                          <MapPin className="h-4.5 w-4.5 text-gray-400 mt-0.5 shrink-0" />
                          <span className="text-sm font-bold text-slate-700 leading-relaxed">{profileAddress}</span>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Bottom Card: Our Details */}
                  <div className="bg-white border border-slate-100 rounded-3xl p-6.5 shadow-3xs flex flex-col gap-5">
                    <div className="flex items-center gap-3 pb-3 border-b border-slate-50 select-none">
                      <FileText className="h-5.5 w-5.5 text-green-700" />
                      <h3 className="text-[17px] font-extrabold text-gray-900">Our Details</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      {/* Column 1 */}
                      <div className="space-y-4">
                        <div>
                          <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">NGO Type</span>
                          <span className="block text-sm font-bold text-slate-700 mt-1">{profileType}</span>
                        </div>
                        <div>
                          <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">PAN Number</span>
                          <span className="block text-sm font-bold text-slate-700 mt-1">{profilePan}</span>
                        </div>
                        <div>
                          <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">12A Registration No.</span>
                          <span className="block text-sm font-bold text-slate-700 mt-1">{profile12A}</span>
                        </div>
                      </div>

                      {/* Column 2 */}
                      <div className="space-y-4">
                        <div>
                          <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">80G Registration No.</span>
                          <span className="block text-sm font-bold text-slate-700 mt-1">{profile80G}</span>
                        </div>
                        <div>
                          <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">FCRA Registration No.</span>
                          <span className="block text-sm font-bold text-slate-700 mt-1">{profileFcra}</span>
                        </div>
                        <div>
                          <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Website</span>
                          <span className="block text-sm font-bold text-slate-700 mt-1">{profileWebsite}</span>
                        </div>
                      </div>

                      {/* Column 3 */}
                      <div className="space-y-5">
                        <div>
                          <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Focus Areas</span>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {profileFocusAreas.map((area, idx) => (
                              <span key={idx} className="px-3 py-1 bg-green-50 border border-green-100 text-green-700 rounded-xl text-xs font-bold uppercase tracking-wider">
                                {area}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Target Beneficiaries</span>
                          <span className="block text-sm font-bold text-slate-700 mt-1 leading-relaxed">
                            {profileBeneficiaries}
                          </span>
                        </div>
                      </div>

                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 3: GALLERY */}
          {activeTab === "Gallery" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-200 flex-grow">
              
              {/* Left Column: Gallery Timeline */}
              <div className="lg:col-span-8 space-y-6">
                <div>
                  <h2 className="text-3xl font-extrabold text-gray-900">Gallery</h2>
                  <p className="text-base text-gray-500 mt-1 font-semibold">
                    Share your stories, achievements and impact with the community.
                  </p>
                </div>

                {/* Filters / Sort Dropdown Row */}
                <div className="flex items-center justify-between bg-white border border-slate-100 p-4 rounded-2xl shadow-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-400 uppercase">Sort by:</span>
                    <select
                      value={gallerySort}
                      onChange={e => setGallerySort(e.target.value as "newest" | "oldest")}
                      className="text-sm font-semibold text-gray-700 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none cursor-pointer"
                    >
                      <option value="newest">Latest First</option>
                      <option value="oldest">Oldest First</option>
                    </select>
                  </div>
                  <span className="text-xs font-bold text-slate-400 uppercase">
                    Showing {galleryPosts.filter(p => galleryFilter === "all" || p.type === galleryFilter).length} posts
                  </span>
                </div>

                {/* Posts Timeline */}
                <div className="space-y-6">
                  {[...galleryPosts]
                    .filter(p => galleryFilter === "all" || p.type === galleryFilter)
                    .sort((a, b) => (gallerySort === "newest" ? b.timestamp - a.timestamp : a.timestamp - b.timestamp))
                    .map(post => (
                      <div
                        key={post.id}
                        className="bg-white border border-slate-100 rounded-2xl p-5 md:p-6 shadow-xs relative"
                      >
                        {/* Post Header */}
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-green-50 border border-green-200 flex items-center justify-center text-[#15803D] font-extrabold text-sm shrink-0">
                              GE
                            </div>
                            <div className="leading-snug">
                              <div className="flex items-center">
                                <button onClick={() => setActiveTab("Gallery")} className="font-bold text-gray-900 text-base hover:text-green-700 hover:underline text-left cursor-pointer">
                                  {post.author}
                                </button>
                                <span className="text-sm text-gray-400 font-semibold ml-2">{post.handle}</span>
                                <span className="text-gray-300 mx-2 text-xs font-bold">•</span>
                                <span className="text-sm text-gray-400 font-semibold">{post.date}</span>
                              </div>
                            </div>
                          </div>

                          {/* Post options dropdown toggle */}
                          <div className="relative">
                            <button
                              onClick={() => setActivePostMenuId(activePostMenuId === post.id ? null : post.id)}
                              className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-slate-50 transition cursor-pointer"
                            >
                              <MoreHorizontal className="h-5 w-5" />
                            </button>

                            {activePostMenuId === post.id && (
                              <div className="absolute right-0 mt-1 w-36 bg-white border border-slate-100 rounded-xl shadow-lg py-1.5 z-40">
                                <button
                                  onClick={() => handleEditPost(post)}
                                  className="px-4 py-2 hover:bg-slate-50 flex items-center gap-2 text-xs font-semibold text-gray-700 w-full text-left cursor-pointer"
                                >
                                  <Pencil className="h-3.5 w-3.5" /> Edit Post
                                </button>
                                <button
                                  onClick={() => handleDeletePost(post.id)}
                                  className="px-4 py-2 hover:bg-red-50 flex items-center gap-2 text-xs font-bold text-red-600 w-full text-left cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" /> Delete Post
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Post Text */}
                        <p className="text-[15px] text-gray-800 mt-4 leading-relaxed font-medium">
                          {post.text}
                        </p>

                        {/* Post Images Grid */}
                        {post.images && post.images.length > 0 && (
                          <div className={`mt-4 ${
                            post.images.length === 1
                              ? "h-[300px]"
                              : "grid grid-cols-3 gap-3 h-[200px]"
                          }`}>
                            {post.images.map((img, idx) => (
                              <div
                                key={idx}
                                className={`rounded-xl overflow-hidden border border-slate-100 bg-slate-50 relative ${
                                  post.images.length === 1 ? "w-full h-full" : "h-full"
                                }`}
                              >
                                <img
                                  src={img}
                                  alt="Gallery asset"
                                  className="w-full h-full object-cover cursor-zoom-in hover:opacity-95 transition"
                                  onClick={() => setZoomedImage(img)}
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </div>

              {/* Right Column: Sidebar Panels */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* 1. Create a Post card */}
                <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs">
                  <div className="flex items-center gap-3.5">
                    <div className="h-10 w-10 bg-green-50 rounded-xl flex items-center justify-center text-green-700 border border-green-100">
                      <ImageIcon className="h-5.5 w-5.5" />
                    </div>
                    <h3 className="font-bold text-gray-900 text-[15px]">Create a Post</h3>
                  </div>

                  <form onSubmit={handleCreatePost} className="mt-4 space-y-4">
                    <textarea
                      required
                      value={newGalleryTitle}
                      onChange={e => setNewGalleryTitle(e.target.value)}
                      placeholder="What's happening?"
                      rows={4}
                      className="w-full text-sm p-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] resize-none h-[120px] bg-slate-50/20 text-slate-800 placeholder-slate-400"
                    />

                    {/* Previews of selected/uploaded images */}
                    {selectedImages.length > 0 && (
                      <div className="grid grid-cols-3 gap-2 border border-slate-100 p-2 rounded-xl bg-slate-50/50">
                        {selectedImages.map((img, idx) => (
                          <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-slate-200">
                            <img src={img} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => removeSelectedImage(idx)}
                              className="absolute top-1 right-1 h-5 w-5 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-md transition cursor-pointer"
                              title="Remove image"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Hidden Photo Upload Input */}
                    <input
                      type="file"
                      id="gallery-photo-upload"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={handlePhotoSelected}
                    />

                    <div className="flex items-center justify-between">
                      {/* Media attach icons */}
                      <div className="flex items-center gap-3 text-slate-400">
                        <button
                          type="button"
                          onClick={() => document.getElementById("gallery-photo-upload")?.click()}
                          className="hover:text-green-700 p-1.5 rounded-lg hover:bg-slate-50 transition cursor-pointer"
                          title="Add Photo"
                        >
                          <ImageIcon className="h-5.5 w-5.5" />
                        </button>
                        <button type="button" className="hover:text-green-700 p-1.5 rounded-lg hover:bg-slate-50 transition cursor-pointer" title="Add File">
                          <FileText className="h-5.5 w-5.5" />
                        </button>
                      </div>

                      <button
                        type="submit"
                        className="bg-[#15803D] hover:bg-[#116932] text-white font-semibold rounded-xl text-xs py-2.5 px-5 cursor-pointer flex items-center gap-1.5"
                      >
                        {editingPostId ? "Save Edit" : "Post"}
                      </button>
                    </div>
                  </form>
                </div>

                {/* 2. Filters card */}
                <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs">
                  <h3 className="font-bold text-gray-900 text-sm mb-4">Filters</h3>
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => setGalleryFilter("all")}
                      className={`w-full text-left py-2.5 px-4 rounded-xl text-sm font-semibold transition ${
                        galleryFilter === "all"
                          ? "bg-[#eaf5eb] text-[#15803D]"
                          : "text-gray-600 hover:bg-slate-50 cursor-pointer"
                      }`}
                    >
                      All Posts
                    </button>
                    <button
                      onClick={() => setGalleryFilter("photo")}
                      className={`w-full text-left py-2.5 px-4 rounded-xl text-sm font-semibold transition ${
                        galleryFilter === "photo"
                          ? "bg-[#eaf5eb] text-[#15803D]"
                          : "text-gray-600 hover:bg-slate-50 cursor-pointer"
                      }`}
                    >
                      Photos
                    </button>
                  </div>
                </div>

                {/* 3. Story Tip card */}
                <div className="bg-[#f4faf4] border border-green-100/50 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between">
                  <div className="z-10">
                    <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-700 border border-green-100">
                      <Plus className="h-5.5 w-5.5 rotate-45 text-green-700" />
                    </div>
                    <h4 className="font-bold text-gray-900 text-sm leading-snug mt-3">
                      Share your impact stories and inspire others!
                    </h4>
                    <p className="text-xs text-gray-400 mt-2 font-semibold leading-relaxed">
                      Your posts help build trust and encourage more collaborations.
                    </p>
                  </div>
                  {/* Small absolute plant graphics */}
                  <div className="self-end mt-4 text-green-700/10 h-16 w-16 select-none pointer-events-none">
                    <svg className="w-full h-full" viewBox="0 0 100 100" fill="currentColor">
                      <path d="M50,90 C50,90 20,60 20,40 C20,20 50,10 50,10 C50,10 80,20 80,40 C80,60 50,90 50,90 Z" />
                    </svg>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 4: PROBLEM STATEMENT */}
          {activeTab === "Problem Statement" && (
            <div className="space-y-8 animate-in fade-in duration-150 text-left">
              
              {/* Header Titles */}
              <div>
                <h2 className="text-3xl font-extrabold text-gray-900">Problem Statements</h2>
                <p className="text-sm text-gray-400 font-semibold mt-1.5">
                  Manage and track the problem statements posted by your organization.
                </p>
              </div>

              {/* Top Banner Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Create Card */}
                <div 
                  onClick={() => setShowCreateModal(true)}
                  className="bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/20 hover:from-emerald-50/70 hover:to-emerald-50/30 transition-all duration-300 border border-slate-100 p-6 rounded-2xl flex items-center justify-between shadow-xs cursor-pointer group"
                >
                  <div className="flex items-center gap-5">
                    <div className="h-14 w-14 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 transition group-hover:scale-105 shrink-0 select-none">
                      <Plus className="h-6.5 w-6.5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-gray-900 text-lg group-hover:text-emerald-700 transition">Create New Problem Statement</h4>
                      <p className="text-xs text-gray-400 font-bold mt-1">Post a new problem statement.</p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400 group-hover:translate-x-0.5 transition" />
                </div>

                {/* Completed Card */}
                <div 
                  onClick={() => { setPsFilter("ASSIGNED"); }}
                  className="bg-gradient-to-br from-amber-50/50 via-white to-amber-50/20 hover:from-amber-50/70 hover:to-amber-50/30 transition-all duration-300 border border-slate-100 p-6 rounded-2xl flex items-center justify-between shadow-xs cursor-pointer group"
                >
                  <div className="flex items-center gap-5">
                    <div className="h-14 w-14 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 transition group-hover:scale-105 shrink-0 select-none">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-gray-900 text-lg group-hover:text-amber-700 transition">Completed Problem Statements</h4>
                      <p className="text-xs text-gray-400 font-bold mt-1">View completed problem statements.</p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400 group-hover:translate-x-0.5 transition" />
                </div>

              </div>

              {/* Sub-Header / Filters Controls */}
              <div>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-150 pb-0.5">
                  <div className="border-b-2 border-green-700 pb-3 -mb-0.5 shrink-0 flex items-center gap-3">
                    <span className="font-extrabold text-gray-900 text-[16px] tracking-tight">
                      {psFilter === "ALL" ? "All Problem Statements" :
                       psFilter === "ASSIGNED" ? "Completed Problem Statements" :
                       psFilter === "OPEN" ? "Open Problem Statements" :
                       "Under Review Statements"}
                    </span>
                    {psFilter !== "ALL" && (
                      <button
                        onClick={() => setPsFilter("ALL")}
                        className="text-xs font-extrabold text-white bg-green-700 hover:bg-green-800 px-3.5 py-1.5 rounded-xl transition cursor-pointer select-none shadow-3xs flex items-center gap-1.5"
                      >
                        Clear Filter
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pb-2 md:pb-0">
                    
                    {/* Search Field */}
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        value={psSearchQuery}
                        onChange={e => setPsSearchQuery(e.target.value)}
                        placeholder="Search problem statements..."
                        className="rounded-xl border border-slate-200 bg-white py-2 pl-9.5 pr-4 text-xs font-semibold text-gray-700 outline-none transition focus:border-green-700 focus:ring-1 focus:ring-green-100 placeholder-slate-400 w-48 sm:w-56"
                      />
                    </div>

                    {/* Filter Dropdown Toggle */}
                    <div className="relative">
                      <button
                        onClick={() => { setPsFilterOpen(!psFilterOpen); setPsSortOpen(false); }}
                        className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs font-bold text-gray-600 hover:bg-slate-50 transition cursor-pointer select-none"
                      >
                        <Filter className="h-3.5 w-3.5" />
                        <span>Filter</span>
                        <ChevronDown className="h-3 w-3" />
                      </button>

                      {psFilterOpen && (
                        <div className="absolute right-0 mt-1.5 w-44 bg-white border border-slate-150 rounded-xl shadow-lg py-1.5 z-40 animate-in fade-in slide-in-from-top-1 duration-100">
                          <button
                            onClick={() => { setPsFilter("ALL"); setPsFilterOpen(false); }}
                            className={`w-full text-left px-4 py-2 text-xs font-bold flex items-center gap-2 hover:bg-slate-50 ${psFilter === "ALL" ? "text-green-700 bg-green-50/30" : "text-gray-600"}`}
                          >
                            <span className="h-2.5 w-2.5 rounded-full bg-green-500 border-2 border-white shadow-3xs"></span>
                            All
                          </button>
                          <button
                            onClick={() => { setPsFilter("OPEN"); setPsFilterOpen(false); }}
                            className={`w-full text-left px-4 py-2 text-xs font-bold flex items-center gap-2 hover:bg-slate-50 ${psFilter === "OPEN" ? "text-green-700 bg-green-50/30" : "text-gray-600"}`}
                          >
                            <span className="h-2.5 w-2.5 rounded-full bg-blue-500 border-2 border-white shadow-3xs"></span>
                            Open
                          </button>
                          <button
                            onClick={() => { setPsFilter("UNDER_REVIEW"); setPsFilterOpen(false); }}
                            className={`w-full text-left px-4 py-2 text-xs font-bold flex items-center gap-2 hover:bg-slate-50 ${psFilter === "UNDER_REVIEW" ? "text-green-700 bg-green-50/30" : "text-gray-600"}`}
                          >
                            <span className="h-2.5 w-2.5 rounded-full bg-amber-500 border-2 border-white shadow-3xs"></span>
                            Under Review
                          </button>
                          <button
                            onClick={() => { setPsFilter("ASSIGNED"); setPsFilterOpen(false); }}
                            className={`w-full text-left px-4 py-2 text-xs font-bold flex items-center gap-2 hover:bg-slate-50 ${psFilter === "ASSIGNED" ? "text-green-700 bg-green-50/30" : "text-gray-600"}`}
                          >
                            <span className="h-2.5 w-2.5 rounded-full bg-purple-500 border-2 border-white shadow-3xs"></span>
                            Assigned
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Sorting Dropdown Toggle */}
                    <div className="relative">
                      <button
                        onClick={() => { setPsSortOpen(!psSortOpen); setPsFilterOpen(false); }}
                        className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs font-bold text-gray-600 hover:bg-slate-50 transition cursor-pointer select-none"
                      >
                        <span>{psSort === "LATEST" ? "Latest First" : "Oldest First"}</span>
                        <ChevronDown className="h-3 w-3" />
                      </button>

                      {psSortOpen && (
                        <div className="absolute right-0 mt-1.5 w-36 bg-white border border-slate-150 rounded-xl shadow-lg py-1.5 z-40 animate-in fade-in slide-in-from-top-1 duration-100">
                          <button
                            onClick={() => { setPsSort("LATEST"); setPsSortOpen(false); }}
                            className={`w-full text-left px-4 py-2 text-xs font-bold hover:bg-slate-50 ${psSort === "LATEST" ? "text-green-700 bg-green-50/30" : "text-gray-600"}`}
                          >
                            Latest First
                          </button>
                          <button
                            onClick={() => { setPsSort("OLDEST"); setPsSortOpen(false); }}
                            className={`w-full text-left px-4 py-2 text-xs font-bold hover:bg-slate-50 ${psSort === "OLDEST" ? "text-green-700 bg-green-50/30" : "text-gray-600"}`}
                          >
                            Oldest First
                          </button>
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              </div>

              {/* Grid Layout of Problems */}
              {psLoading ? (
                <div className="flex items-center justify-center py-20 text-slate-400 font-semibold">
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-8 w-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm">Loading problem statements...</span>
                  </div>
                </div>
              ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {(() => {
                  let filtered = problems.filter(p => {
                    const matchSearch = p.title.toLowerCase().includes(psSearchQuery.toLowerCase()) || 
                                        p.description.toLowerCase().includes(psSearchQuery.toLowerCase());
                    const matchFilter = psFilter === "ALL" || p.status === psFilter;
                    return matchSearch && matchFilter;
                  });

                  if (psSort === "LATEST") {
                    filtered = [...filtered].sort((a, b) => new Date(b.datePosted).getTime() - new Date(a.datePosted).getTime());
                  } else {
                    filtered = [...filtered].sort((a, b) => new Date(a.datePosted).getTime() - new Date(b.datePosted).getTime());
                  }

                  if (filtered.length === 0) {
                    return (
                      <div className="col-span-full py-16 text-center text-gray-400 font-semibold bg-white border border-dashed border-slate-200 rounded-2xl">
                        No problem statements match your filters.
                      </div>
                    );
                  }

                  return filtered.map(ps => {
                    // Icon configuration by category/title keyword
                    let IconComp = Leaf;
                    let iconBg = "bg-green-50 text-green-700";

                    const titleL = ps.title.toLowerCase();
                    if (titleL.includes("water")) {
                      IconComp = Droplet;
                      iconBg = "bg-blue-50 text-blue-600";
                    } else if (titleL.includes("digital") || titleL.includes("literacy")) {
                      IconComp = GraduationCap;
                      iconBg = "bg-purple-50 text-purple-600";
                    } else if (titleL.includes("tree") || titleL.includes("plantation")) {
                      IconComp = Trees;
                      iconBg = "bg-amber-50 text-amber-600";
                    } else if (titleL.includes("health") || titleL.includes("mental")) {
                      IconComp = Heart;
                      iconBg = "bg-teal-50 text-teal-600";
                    } else if (titleL.includes("library") || titleL.includes("community")) {
                      IconComp = BookOpen;
                      iconBg = "bg-rose-50 text-rose-600";
                    }

                    return (
                      <div 
                        key={ps.id} 
                        onClick={() => { setSelectedProblem(ps); setShowDetailModal(true); }}
                        className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:shadow-md hover:border-slate-150 hover:scale-[1.01] transition-all duration-300 cursor-pointer"
                      >
                        <div>
                          {/* Header section with category icon, status and date */}
                          <div className="flex gap-4 items-start mb-4">
                            <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 select-none ${iconBg}`}>
                              <IconComp className="h-5.5 w-5.5" />
                            </div>
                            <div className="leading-snug min-w-0">
                              <h4 className="font-extrabold text-gray-900 text-[17px] leading-snug group-hover:text-green-700 transition truncate max-w-[210px]" title={ps.title}>
                                {ps.title}
                              </h4>
                              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                                <span className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold uppercase tracking-wide ${
                                  ps.status === "OPEN" ? "bg-green-50 text-green-700 border border-green-100" :
                                  ps.status === "UNDER_REVIEW" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                                  ps.status === "ASSIGNED" ? "bg-purple-50 text-purple-700 border border-purple-100" :
                                  "bg-slate-50 text-slate-700"
                                }`}>
                                  {ps.status === "UNDER_REVIEW" ? "Under Review" : ps.status.toLowerCase()}
                                </span>
                                <span className="text-[11px] text-gray-400 font-bold flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5" />
                                  {ps.datePosted}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Description snippet */}
                          <p className="text-sm text-slate-500 font-semibold leading-relaxed mb-6">
                            {ps.description}
                          </p>
                        </div>

                        {/* Bottom metrics panel */}
                        <div className="flex items-center justify-between pt-3.5 border-t border-slate-50 text-sm text-gray-400 font-bold mt-auto select-none" onClick={(e) => e.stopPropagation()}>
                          <span className="flex items-center gap-1.5 text-slate-700 font-bold">
                            <Users className="h-4.5 w-4.5 text-gray-400" />
                            Applications: <span className="text-green-700 font-extrabold text-[15px]">{ps.applicationsCount}</span>
                          </span>
                          <div className="flex items-center gap-2">
                            {ps.status === "ASSIGNED" && (
                              <button
                                onClick={(e) => { e.stopPropagation(); handleReopenProblem(ps.id); }}
                                className="text-xs font-extrabold text-white bg-green-700 hover:bg-green-800 px-3 py-1.5 rounded-xl transition shadow-3xs cursor-pointer select-none"
                                title="Reopen Problem Statement"
                              >
                                Reopen
                              </button>
                            )}
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleDeleteProblem(ps.id); }} 
                              className="text-slate-400 hover:text-red-500 p-1.5 rounded transition cursor-pointer"
                              title="Delete Statement"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
              )}

              {/* Centered Pagination controls */}
              <div className="flex items-center justify-center gap-1.5 pt-4 select-none">
                <button 
                  onClick={() => setPsPage(1)}
                  className="h-8.5 w-8.5 rounded-lg border border-slate-100 text-gray-400 flex items-center justify-center hover:bg-slate-50 transition cursor-pointer text-sm font-semibold"
                >
                  &lt;
                </button>
                <button 
                  onClick={() => setPsPage(1)}
                  className={`h-8.5 w-8.5 rounded-lg text-sm font-extrabold flex items-center justify-center transition cursor-pointer ${
                    psPage === 1 
                      ? "bg-green-700 text-white shadow-3xs" 
                      : "border border-slate-100 text-gray-600 hover:bg-slate-50"
                  }`}
                >
                  1
                </button>
                <button 
                  onClick={() => setPsPage(2)}
                  className={`h-8.5 w-8.5 rounded-lg text-sm font-extrabold flex items-center justify-center transition cursor-pointer ${
                    psPage === 2 
                      ? "bg-green-700 text-white shadow-3xs" 
                      : "border border-slate-100 text-gray-600 hover:bg-slate-50"
                  }`}
                >
                  2
                </button>
                <button 
                  onClick={() => setPsPage(3)}
                  className={`h-8.5 w-8.5 rounded-lg text-sm font-extrabold flex items-center justify-center transition cursor-pointer ${
                    psPage === 3 
                      ? "bg-green-700 text-white shadow-3xs" 
                      : "border border-slate-100 text-gray-600 hover:bg-slate-50"
                  }`}
                >
                  3
                </button>
                <button 
                  onClick={() => setPsPage(1)}
                  className="h-8.5 w-8.5 rounded-lg border border-slate-100 text-gray-400 flex items-center justify-center hover:bg-slate-50 transition cursor-pointer text-sm font-semibold"
                >
                  &gt;
                </button>
              </div>

            </div>
          )}

          {/* TAB 5: DOCUMENTS */}
          {activeTab === "Documents" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-150">
              
              {/* Left Column: list of docs */}
              <div className="lg:col-span-8 space-y-4">
                <h3 className="text-xl font-bold text-gray-900">Uploaded Verification Documents</h3>
                <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl bg-white shadow-xs overflow-hidden">
                  {documents.map(doc => (
                    <div key={doc.id} className="p-4 flex items-center justify-between hover:bg-slate-50/50 transition">
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
                          <Folder className="h-5.5 w-5.5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 text-base">{doc.name}</h4>
                          <p className="text-sm text-gray-400 mt-0.5 font-semibold">{doc.size}</p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                        {doc.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Upload layout */}
              <div className="lg:col-span-4 bg-white border border-slate-100 rounded-2xl p-6 shadow-xs h-fit space-y-4">
                <h4 className="font-bold text-sm text-gray-900">Upload Document</h4>
                <div
                  onClick={() => document.getElementById("document-upload-input")?.click()}
                  className="border border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:bg-slate-50/40 transition cursor-pointer"
                >
                  <input
                    type="file"
                    id="document-upload-input"
                    accept=".pdf,.doc,.docx"
                    onChange={handleDocumentUpload}
                    className="hidden"
                  />
                  <Upload className="h-9 w-9 text-gray-400 mb-2" />
                  <p className="text-sm font-bold text-gray-700">Click to upload document</p>
                  <p className="text-xs text-gray-400 mt-1 font-semibold">Supports PDF, DOC, DOCX up to 10MB</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: CHAT */}
          {activeTab === "Message / Chat" && (() => {
            const activeConv = conversations.find(c => c.id === activeChatId);
            return (
              <div className="bg-white flex-grow h-[calc(100vh-64px)] w-full flex overflow-hidden animate-in fade-in duration-150">
                
                {/* Column 1: Conversations List */}
                <div className="w-[340px] shrink-0 border-r border-slate-100 flex flex-col bg-white">
                  {/* Header */}
                  <div className="p-4.5 border-b border-slate-100 space-y-3.5">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-gray-900 text-lg">Messages</span>
                      <span className="bg-green-700 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                        {conversations.length}
                      </span>
                    </div>
                    {/* Search box */}
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        value={chatSearchQuery}
                        onChange={e => setChatSearchQuery(e.target.value)}
                        placeholder="Search conversations..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#15803D] focus:bg-white"
                      />
                    </div>
                    {/* New Chat Button */}
                    <button
                      onClick={() => setShowNewChatModal(true)}
                      className="w-full bg-[#15803D] hover:bg-[#116932] text-white py-2.5 rounded-xl font-semibold text-sm cursor-pointer transition flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Plus className="h-4.5 w-4.5" /> New Chat
                    </button>
                  </div>

                  {/* List body */}
                  <div className="flex-grow overflow-y-auto divide-y divide-slate-50">
                    {conversations
                      .filter(c =>
                        c.name.toLowerCase().includes(chatSearchQuery.toLowerCase()) ||
                        c.lastMessage.toLowerCase().includes(chatSearchQuery.toLowerCase())
                      )
                      .sort((a, b) => b.lastInteractionTimestamp - a.lastInteractionTimestamp)
                      .map(conv => {
                        const isActive = activeChatId === conv.id;
                        return (
                          <button
                            key={conv.id}
                            onClick={() => {
                              setActiveChatId(conv.id);
                              // Clear unread count on selection
                              setConversations(prev =>
                                prev.map(c => (c.id === conv.id ? { ...c, unreadCount: 0 } : c))
                              );
                            }}
                            className={`w-full text-left p-4.5 hover:bg-slate-50/50 transition cursor-pointer flex gap-3.5 relative border-l-[3px] ${
                              isActive
                                ? "bg-green-50/30 border-[#15803D] text-gray-900"
                                : "border-transparent text-gray-700"
                            }`}
                          >
                            {/* Avatar & Online Dot */}
                            <div className="relative shrink-0 select-none">
                              {conv.avatar === "logo" ? (
                                <div className="h-11 w-11 rounded-full bg-green-50 border border-green-200 flex items-center justify-center text-green-700 font-bold text-sm">
                                  <Leaf className="h-5.5 w-5.5" />
                                </div>
                              ) : (
                                <div className={`h-11 w-11 rounded-full flex items-center justify-center font-bold text-sm ${conv.avatarBg}`}>
                                  {conv.avatar}
                                </div>
                              )}
                              {conv.online && (
                                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-white"></span>
                              )}
                            </div>

                            {/* Details snippet */}
                            <div className="flex-grow min-w-0">
                              <div className="flex justify-between items-baseline mb-1">
                                <h4 className="font-bold text-gray-950 text-[15px] truncate pr-2">{conv.name}</h4>
                                <span className="text-xs text-gray-400 font-semibold shrink-0">{conv.time}</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <p className="text-xs text-slate-400 font-semibold truncate flex-grow">
                                  {conv.lastMessage}
                                </p>
                                {conv.unreadCount > 0 && (
                                  <span className="bg-green-700 text-white text-[10px] font-extrabold h-4.5 min-w-4.5 px-1.5 rounded-full flex items-center justify-center shrink-0 ml-1.5">
                                    {conv.unreadCount}
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                  </div>
                </div>

                {activeConv ? (
                  <>
                    {/* Column 2: Chat View Window */}
                    {(() => {
                      const activeMsgs = chatMessages[activeChatId] || [];
                      return (
                        <div className="flex-grow flex flex-col justify-between bg-[#fafbfc] relative min-w-0">
                          
                          {/* Header */}
                          <div className="p-4.5 bg-white border-b border-slate-100 flex items-center gap-3.5 shadow-2xs z-10 shrink-0">
                            <div className="relative select-none">
                              {activeConv.avatar === "logo" ? (
                                <div className="h-10 w-10 rounded-full bg-green-50 border border-green-200 flex items-center justify-center text-green-700 font-bold text-sm">
                                  <Leaf className="h-5.5 w-5.5" />
                                </div>
                              ) : (
                                <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm ${activeConv.avatarBg}`}>
                                  {activeConv.avatar}
                                </div>
                              )}
                              {activeConv.online && (
                                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 border-2 border-white"></span>
                              )}
                            </div>
                            <div>
                              <h4 className="font-bold text-gray-900 text-base">{activeConv.name}</h4>
                              <p className="text-xs text-gray-400 font-semibold mt-0.5 flex items-center gap-1">
                                <span className={`h-1.5 w-1.5 rounded-full ${activeConv.online ? "bg-green-500" : "bg-gray-300"}`}></span>
                                {activeConv.online ? "Online" : "Offline"}
                              </p>
                            </div>
                          </div>

                          {/* Messages Viewport */}
                          <div className="flex-grow p-5 md:p-6 overflow-y-auto space-y-4 bg-slate-50/20">
                            {/* Date divider */}
                            <div className="flex justify-center my-4">
                              <span className="text-[10px] font-bold text-gray-400 bg-white border border-slate-100 px-2.5 py-1 rounded-full uppercase tracking-wider shadow-2xs">
                                Today
                              </span>
                            </div>

                            {activeMsgs.length === 0 ? (
                              <div className="flex h-48 items-center justify-center text-gray-400 text-sm font-semibold border border-dashed border-slate-200 rounded-2xl bg-white p-6">
                                No messages yet. Send a greeting to start collaborating!
                              </div>
                            ) : (
                              activeMsgs.map((msg) => {
                                const isSent = msg.sender === "NGO";
                                return (
                                  <div key={msg.id} className={`flex ${isSent ? "justify-end" : "justify-start"}`}>
                                    
                                    {/* Sent Text message */}
                                    {msg.type === "text" && (
                                      <div className={`max-w-[70%] rounded-2xl p-4.5 text-[15px] font-medium leading-relaxed shadow-3xs ${
                                        isSent
                                          ? "bg-[#eaf5eb] text-slate-900 rounded-tr-none border border-green-100/50"
                                          : "bg-white border border-slate-150 text-gray-800 rounded-tl-none"
                                      }`}>
                                        <p className="whitespace-pre-line">{msg.text}</p>
                                        <div className="flex items-center justify-end gap-1 mt-1.5 text-[10px] font-semibold text-gray-400 select-none">
                                          <span>{msg.time}</span>
                                          {isSent && <CheckCheck className="h-3.5 w-3.5 text-green-600" />}
                                        </div>
                                      </div>
                                    )}

                                    {/* Sent PDF file message */}
                                    {msg.type === "pdf" && (
                                      <div className={`max-w-[70%] rounded-2xl p-4.5 shadow-3xs flex items-center gap-3.5 ${
                                        isSent
                                          ? "bg-[#eaf5eb] text-slate-900 rounded-tr-none border border-green-100/50"
                                          : "bg-white border border-slate-150 text-gray-800 rounded-tl-none"
                                      }`}>
                                        <div className="h-10 w-10 bg-red-50 text-red-600 rounded-xl flex items-center justify-center font-bold text-xs select-none">
                                          PDF
                                        </div>
                                        <div className="leading-snug">
                                          <span className="block font-bold text-gray-900 text-sm hover:underline cursor-pointer">{msg.fileName}</span>
                                          <span className="block text-[11px] text-gray-400 mt-0.5 font-bold uppercase">{msg.fileSize} • PDF</span>
                                        </div>
                                        <div className="flex items-center gap-1 text-[10px] font-semibold text-gray-400 mt-auto ml-4 select-none">
                                          <span>{msg.time}</span>
                                          {isSent && <CheckCheck className="h-3.5 w-3.5 text-green-600" />}
                                        </div>
                                      </div>
                                    )}

                                    {/* Sent Image message */}
                                    {msg.type === "image" && (
                                      <div className={`max-w-[70%] rounded-2xl overflow-hidden p-1 shadow-3xs bg-white border border-slate-150`}>
                                        <div className="h-44 w-72 relative bg-slate-50">
                                          <img
                                            src={msg.fileUrl}
                                            alt="Chat Attachment"
                                            onClick={() => setZoomedImage(msg.fileUrl || null)}
                                            className="w-full h-full object-cover rounded-xl cursor-zoom-in hover:opacity-95 transition"
                                          />
                                          <div className="absolute bottom-2 right-2 bg-black/40 text-white text-[9px] font-bold px-2 py-0.5 rounded-md select-none">
                                            {msg.time}
                                          </div>
                                        </div>
                                      </div>
                                    )}

                                  </div>
                                );
                              })
                            )}
                            <div ref={messagesEndRef} />
                          </div>

                          {/* Hidden inputs & Send Form */}
                          <input
                            type="file"
                            id="chat-attachment-input"
                            onChange={handleChatAttachment}
                            className="hidden"
                          />

                          <form onSubmit={handleSendChatMessage} className="p-4 bg-white border-t border-slate-100 flex gap-3 items-center shrink-0">
                            <div className="relative flex-grow flex items-center">
                              <input
                                type="text"
                                required
                                value={typedMessage}
                                onChange={e => setTypedMessage(e.target.value)}
                                placeholder="Type your message..."
                                className="w-full text-sm py-3.5 pl-4 pr-12 border border-slate-200 rounded-xl focus:outline-none focus:border-[#15803D] bg-slate-50/10 placeholder-slate-400 text-slate-800"
                              />
                              <button
                                type="button"
                                onClick={() => document.getElementById("chat-attachment-input")?.click()}
                                className="absolute right-3 text-slate-400 hover:text-green-700 p-1.5 rounded-lg transition cursor-pointer"
                                title="Attach files"
                              >
                                <Paperclip className="h-5 w-5" />
                              </button>
                            </div>
                            <button
                              type="submit"
                              className="bg-[#15803D] hover:bg-[#116932] text-white p-3.5 rounded-xl cursor-pointer shadow-xs transition shrink-0"
                            >
                              <Send className="h-5 w-5" />
                            </button>
                          </form>
                        </div>
                      );
                    })()}

                    {/* Column 3: Chat Info Sidebar */}
                    <div className="hidden lg:flex w-[260px] shrink-0 bg-white flex-col p-6 items-center border-l border-slate-100 overflow-y-auto text-center">
                      <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-6 self-start">
                        Chat Info
                      </span>

                      {/* Avatar circle */}
                      <div className="relative select-none mb-4">
                        {activeConv.avatar === "logo" ? (
                          <div className="h-20 w-20 rounded-full bg-green-50 border border-green-200 flex items-center justify-center text-green-700 font-bold text-3xl">
                            <Leaf className="h-10 w-10" />
                          </div>
                        ) : (
                          <div className={`h-20 w-20 rounded-full flex items-center justify-center font-bold text-3xl ${activeConv.avatarBg}`}>
                            {activeConv.avatar}
                          </div>
                        )}
                        {activeConv.online && (
                          <span className="absolute bottom-1 right-1 h-4 w-4 rounded-full bg-green-500 border-2 border-white"></span>
                        )}
                      </div>

                      <h4 className="font-extrabold text-gray-900 text-lg leading-tight">{activeConv.name}</h4>
                      <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-md mt-2 flex items-center gap-1 justify-center">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500"></span> Online
                      </span>

                      {/* Fields list */}
                      <div className="w-full text-left space-y-5 border-t border-slate-100 pt-6 mt-6">
                        <div>
                          <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">About</span>
                          <p className="text-sm text-slate-600 leading-relaxed font-semibold">{activeConv.about}</p>
                        </div>
                        <div>
                          <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Email</span>
                          <a href={`mailto:${activeConv.email}`} className="text-sm text-[#15803D] hover:underline font-bold">{activeConv.email}</a>
                        </div>
                        <div>
                          <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Phone</span>
                          <p className="text-sm text-slate-800 font-bold">{activeConv.phone}</p>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex-grow flex flex-col items-center justify-center bg-[#fafbfc] text-slate-400 p-8 text-center select-none">
                    <div className="h-16 w-16 rounded-full bg-slate-100/80 flex items-center justify-center text-slate-400 mb-4 border border-slate-200/50">
                      <MessageSquare className="h-8 w-8 text-slate-400" />
                    </div>
                    <h3 className="text-slate-800 font-extrabold text-lg">No Active Conversation</h3>
                    <p className="text-slate-450 text-sm mt-1.5 max-w-sm leading-relaxed font-semibold">
                      Please select a contact from the messages sidebar to start a secure chat, or click "New Chat" to search.
                    </p>
                  </div>
                )}

              </div>
            );
          })()}

        </div>
      </div>

      {/* Modal for Creating Problem Statement */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={() => setShowCreateModal(false)}></div>
          <div className="relative w-full max-w-[700px] bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 md:p-8 z-10 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-6 right-6 h-8 w-8 text-gray-400 hover:text-gray-600 flex items-center justify-center rounded-lg border border-slate-100 hover:bg-slate-50 transition cursor-pointer animate-fade-in"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <CheckCircle2 className="h-5.5 w-5.5 text-green-700" />
              Post a New Problem Statement
            </h3>

            <form onSubmit={handleCreatePS} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Project Title</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Clean Energy Audits"
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] focus:ring-4 focus:ring-green-700/5 transition-all text-slate-800 bg-white placeholder-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Category (Type)</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white"
                  >
                    <option>Environment</option>
                    <option>Education</option>
                    <option>Health</option>
                    <option>Women Empowerment</option>
                    <option>Rural Development</option>
                    <option>Water</option>
                    <option>Others</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Location</label>
                  <input
                    type="text"
                    required
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g. Pune Rural"
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Mode</label>
                  <select
                    value={newMode}
                    onChange={(e) => setNewMode(e.target.value)}
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white"
                  >
                    <option>Offline</option>
                    <option>Online</option>
                    <option>Hybrid</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Duration</label>
                  <input
                    type="text"
                    required
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    placeholder="e.g. 3 Months"
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Students Req.</label>
                  <input
                    type="text"
                    required
                    value={newStudents}
                    onChange={(e) => setNewStudents(e.target.value)}
                    placeholder="e.g. 10 - 15"
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Faculty Req.</label>
                  <input
                    type="text"
                    required
                    value={newFaculty}
                    onChange={(e) => setNewFaculty(e.target.value)}
                    placeholder="e.g. 1 - 2"
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Expected Start Date</label>
                  <input
                    type="date"
                    required
                    value={newStartDate}
                    onChange={(e) => setNewStartDate(e.target.value)}
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Application Deadline</label>
                  <input
                    type="date"
                    required
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Skills Required</label>
                  <input
                    type="text"
                    value={newSkills}
                    onChange={(e) => setNewSkills(e.target.value)}
                    placeholder="e.g. Python, SQL"
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Budget</label>
                  <input
                    type="text"
                    value={newBudget}
                    onChange={(e) => setNewBudget(e.target.value)}
                    placeholder="e.g. ₹50,000"
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Project Reach</label>
                  <input
                    type="text"
                    value={newReach}
                    onChange={(e) => setNewReach(e.target.value)}
                    placeholder="e.g. 5 Villages"
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Objective</label>
                <input
                  type="text"
                  required
                  value={newObjective}
                  onChange={(e) => setNewObjective(e.target.value)}
                  placeholder="e.g. Build community libraries to promote reading..."
                  className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Detailed Description</label>
                <textarea
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Explain the project objective, key deliverables, and context..."
                  rows={3}
                  className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] resize-none text-slate-800 bg-white placeholder-slate-400"
                />
              </div>

              <div className="flex gap-4 pt-4 justify-end">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#15803D] hover:bg-[#116932] text-white font-semibold rounded-xl text-sm cursor-pointer flex items-center gap-1.5"
                >
                  <Send className="h-4.5 w-4.5" /> Publish Statement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal for Viewing Problem Statement Details */}
      {showDetailModal && selectedProblem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={() => setShowDetailModal(false)}></div>
          <div className="relative w-full max-w-[650px] bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 md:p-8 z-10 max-h-[90vh] overflow-y-auto text-left">
            <button
              onClick={() => setShowDetailModal(false)}
              className="absolute top-6 right-6 h-8 w-8 text-gray-400 hover:text-gray-600 flex items-center justify-center rounded-lg border border-slate-100 hover:bg-slate-50 transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-6">
              <span className={`px-2.5 py-1 rounded-md text-xs font-extrabold uppercase tracking-wide inline-block mb-3 ${
                selectedProblem.status === "OPEN" ? "bg-green-50 text-green-700 border border-green-100" :
                selectedProblem.status === "UNDER_REVIEW" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                selectedProblem.status === "ASSIGNED" ? "bg-purple-50 text-purple-700 border border-purple-100" :
                "bg-slate-50 text-slate-700"
              }`}>
                {selectedProblem.status === "UNDER_REVIEW" ? "Under Review" : selectedProblem.status.toLowerCase()}
              </span>
              <h3 className="text-2xl font-bold text-gray-900 leading-snug">{selectedProblem.title}</h3>
              <p className="text-xs text-gray-400 font-bold mt-1">Posted on {selectedProblem.datePosted}</p>
            </div>

            <div className="border-t border-slate-100 pt-5 space-y-6">
              {/* Objective */}
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Project Objective</span>
                <p className="text-sm text-slate-800 font-semibold leading-relaxed">{selectedProblem.extraFields?.objective || "N/A"}</p>
              </div>

              {/* Description */}
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Description</span>
                <p className="text-sm text-slate-600 font-semibold leading-relaxed">{selectedProblem.description}</p>
              </div>

              {/* Attributes Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-5 gap-x-4 border-t border-slate-100 pt-5 text-sm">
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Category</span>
                  <span className="font-semibold text-slate-800">{selectedProblem.category}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Location</span>
                  <span className="font-semibold text-slate-800">{selectedProblem.location}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Mode</span>
                  <span className="font-semibold text-slate-800">{selectedProblem.extraFields?.mode || "Offline"}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Duration</span>
                  <span className="font-semibold text-slate-800">{selectedProblem.duration || "N/A"}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Students Needed</span>
                  <span className="font-semibold text-slate-800">{selectedProblem.studentsRequired || "N/A"}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Faculty Needed</span>
                  <span className="font-semibold text-slate-800">{selectedProblem.facultyRequired || "1"}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Expected Start</span>
                  <span className="font-semibold text-slate-800">
                    {selectedProblem.extraFields?.expectedStartDate 
                      ? new Date(selectedProblem.extraFields.expectedStartDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                      : "N/A"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">App. Deadline</span>
                  <span className="font-semibold text-slate-800">
                    {selectedProblem.extraFields?.applicationDeadline 
                      ? new Date(selectedProblem.extraFields.applicationDeadline).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                      : "N/A"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Reach</span>
                  <span className="font-semibold text-slate-800">{selectedProblem.extraFields?.projectReach || "N/A"}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Budget</span>
                  <span className="font-semibold text-slate-800">{selectedProblem.extraFields?.budget || "N/A"}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Skills Required</span>
                  <span className="font-semibold text-slate-800 truncate max-w-[160px] block" title={selectedProblem.extraFields?.skillsRequired}>{selectedProblem.extraFields?.skillsRequired || "N/A"}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Live Applications</span>
                  <span className="font-semibold text-green-700">{selectedProblem.applicationsCount}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-8 pt-5 border-t border-slate-100 justify-end">
              <button
                type="button"
                onClick={() => { setShowDetailModal(false); openEditModal(selectedProblem); }}
                className="px-5 py-2.5 bg-[#15803D] hover:bg-[#116932] text-white font-semibold rounded-xl text-sm cursor-pointer flex items-center gap-1.5"
              >
                <Pencil className="h-4 w-4" /> Edit Statement
              </button>
              <button
                type="button"
                onClick={() => setShowDetailModal(false)}
                className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-sm cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal for Editing Problem Statement */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={() => setShowEditModal(false)}></div>
          <div className="relative w-full max-w-[700px] bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 md:p-8 z-10 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowEditModal(false)}
              className="absolute top-6 right-6 h-8 w-8 text-gray-400 hover:text-gray-600 flex items-center justify-center rounded-lg border border-slate-100 hover:bg-slate-50 transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Pencil className="h-5.5 w-5.5 text-green-700" />
              Edit Problem Statement Details
            </h3>

            <form onSubmit={handleUpdatePS} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Project Title</label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] focus:ring-4 focus:ring-green-700/5 transition-all text-slate-800 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Category</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white"
                  >
                    <option>Environment</option>
                    <option>Education</option>
                    <option>Health</option>
                    <option>Women Empowerment</option>
                    <option>Rural Development</option>
                    <option>Water</option>
                    <option>Others</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Location</label>
                  <input
                    type="text"
                    required
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Mode</label>
                  <select
                    value={editMode}
                    onChange={(e) => setEditMode(e.target.value)}
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white"
                  >
                    <option>Offline</option>
                    <option>Online</option>
                    <option>Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Availability Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as ProblemStatement["status"])}
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white"
                  >
                    <option value="OPEN">Open</option>
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="ASSIGNED">Assigned</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Duration</label>
                  <input
                    type="text"
                    required
                    value={editDuration}
                    onChange={(e) => setEditDuration(e.target.value)}
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Students Req.</label>
                  <input
                    type="text"
                    required
                    value={editStudents}
                    onChange={(e) => setEditStudents(e.target.value)}
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Faculty Req.</label>
                  <input
                    type="text"
                    required
                    value={editFaculty}
                    onChange={(e) => setEditFaculty(e.target.value)}
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Expected Start Date</label>
                  <input
                    type="date"
                    required
                    value={editStartDate}
                    onChange={(e) => setEditStartDate(e.target.value)}
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Application Deadline</label>
                  <input
                    type="date"
                    required
                    value={editDeadline}
                    onChange={(e) => setEditDeadline(e.target.value)}
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Skills Required</label>
                  <input
                    type="text"
                    value={editSkills}
                    onChange={(e) => setEditSkills(e.target.value)}
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Budget</label>
                  <input
                    type="text"
                    value={editBudget}
                    onChange={(e) => setEditBudget(e.target.value)}
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Project Reach</label>
                  <input
                    type="text"
                    value={editReach}
                    onChange={(e) => setEditReach(e.target.value)}
                    className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Objective</label>
                <input
                  type="text"
                  required
                  value={editObjective}
                  onChange={(e) => setEditObjective(e.target.value)}
                  className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Detailed Description</label>
                <textarea
                  required
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  rows={3}
                  className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] resize-none text-slate-800 bg-white"
                />
              </div>

              <div className="flex gap-4 pt-4 justify-end">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#15803D] hover:bg-[#116932] text-white font-semibold rounded-xl text-sm cursor-pointer flex items-center gap-1.5"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image Zoom Lightbox Modal */}
      {zoomedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-in fade-in duration-200" onClick={() => setZoomedImage(null)}>
          <div className="relative max-w-5xl max-h-[90vh] overflow-hidden" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setZoomedImage(null)}
              className="absolute top-4 right-4 h-9 w-9 text-white bg-black/40 hover:bg-black/60 flex items-center justify-center rounded-full transition cursor-pointer z-50 shadow-md"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={zoomedImage}
              alt="Zoomed gallery asset"
              className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl border border-white/10"
            />
          </div>
        </div>
      )}

      {/* Modal for Starting New Chat */}
      {showNewChatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="absolute inset-0" onClick={() => setShowNewChatModal(false)}></div>
          <div className="relative w-full max-w-[500px] bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 md:p-8 z-10 animate-in zoom-in-95 duration-150">
            <button
              onClick={() => setShowNewChatModal(false)}
              className="absolute top-6 right-6 h-8 w-8 text-gray-400 hover:text-gray-600 flex items-center justify-center rounded-lg border border-slate-100 hover:bg-slate-50 transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <MessageSquare className="h-5.5 w-5.5 text-green-700" />
              Start a New Conversation
            </h3>

            {/* Search Box inside Modal */}
            <div className="relative mb-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={newChatSearchQuery}
                onChange={e => setNewChatSearchQuery(e.target.value)}
                placeholder="Search colleges..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#15803D] focus:bg-white text-slate-800 placeholder-slate-405"
              />
            </div>

            <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1.5">
              {(() => {
                const filtered = chatPartners.filter(partner =>
                  partner.name.toLowerCase().includes(newChatSearchQuery.toLowerCase()) ||
                  (partner.category || "").toLowerCase().includes(newChatSearchQuery.toLowerCase())
                );
                if (filtered.length === 0) {
                  return (
                    <div className="text-center py-8 text-gray-500 font-semibold">
                      No matching associations found.
                    </div>
                  );
                }
                return filtered.map(col => {
                  const existing = conversations.find(c => c.id === col.id);
                  const hasActiveChat = !!existing;
                  const avatar = col.name.charAt(0);
                  const avatarBg = col.role === "NGO" ? "bg-green-50 text-green-700" : "bg-blue-50 text-blue-700";

                  return (
                    <div
                      key={col.id}
                      onClick={() => {
                        if (hasActiveChat) {
                          setActiveChatId(existing.id);
                          setShowNewChatModal(false);
                          setNewChatSearchQuery("");
                        } else {
                          handleStartNewChat(col);
                          setNewChatSearchQuery("");
                        }
                      }}
                      className="p-3.5 border border-slate-100 rounded-2xl hover:bg-slate-50 cursor-pointer flex items-center justify-between transition-all group"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className={`h-11 w-11 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${avatarBg}`}>
                          {avatar}
                        </div>
                        <div className="leading-snug min-w-0">
                          <span className="block font-bold text-gray-900 group-hover:text-green-700 transition truncate max-w-[220px]">
                            {col.name}
                          </span>
                          <span className="block text-xs text-gray-400 mt-0.5 font-semibold truncate max-w-[220px]">
                            {col.role} &bull; {col.category || "General"}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0 flex items-center gap-2 select-none">
                        {hasActiveChat ? (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 uppercase tracking-wide">
                            Active Chat
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-100 uppercase tracking-wide group-hover:text-green-700 group-hover:bg-green-50 group-hover:border-green-150 transition">
                            New Chat
                          </span>
                        )}
                        <ChevronRight className="h-4.5 w-4.5 text-gray-300 group-hover:text-green-700 transition" />
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
