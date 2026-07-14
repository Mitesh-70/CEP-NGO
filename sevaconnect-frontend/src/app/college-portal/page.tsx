"use client";

import { useState, useEffect, useRef } from "react";
import { getSocket, disconnectSocket } from "@/lib/socket";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  User,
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
  Send,
  Trash2,
  Upload,
  BookOpen,
  Award,
  CheckCircle,
  Users,
  Search,
  CheckCircle2,
  X,
  Leaf,
  Plus,
  Paperclip,
  CheckCheck,
  Camera,
  ShieldCheck,
  MapPin,
  Calendar,
  Building2,
  Phone,
  Mail,
  Globe,
  Pencil,
  Heart,
  Droplet,
  GraduationCap,
  Trees,
  SlidersHorizontal,
  ArrowRight,
  Filter
} from "lucide-react";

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
interface AppliedProblem {
  id: string;
  title: string;
  ngo: string;
  description: string;
  date: string;
  iconType: "water" | "tree" | "education" | "health" | "community" | "general";
  status: "Applied" | "Under Review" | "Assigned";
  facultyRequired?: string;
  studentsRequired?: string;
  duration?: string;
  location?: string;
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

interface Activity {
  id: string;
  text: string;
  target: string;
  time: string;
  type: "apply" | "message" | "document" | "update";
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

const AVAILABLE_NGOS = [
  { name: "Green Earth Foundation", about: "Environmental sustainability and conservation of natural resources.", email: "info@greenearth.org", phone: "+91 98765 43210", avatar: "logo", avatarBg: "bg-green-50 text-green-700" },
  { name: "EduRise NGO", about: "Empowering underprivileged children through quality education.", email: "contact@edurise.org", phone: "+91 91234 56789", avatar: "ED", avatarBg: "bg-blue-50 text-blue-700" },
  { name: "Health For All", about: "Promoting health awareness and healthcare support in slums.", email: "hello@healthforall.in", phone: "+91 97654 32109", avatar: "HE", avatarBg: "bg-rose-50 text-rose-700" },
  { name: "Women Empowerment Society", about: "Providing skills and financial literacy classes to women.", email: "support@womensociety.org", phone: "+91 98230 45678", avatar: "WO", avatarBg: "bg-purple-50 text-purple-700" },
  { name: "Rural Development Organization", about: "Clean drinking water and sanitation in villages.", email: "info@ruraldev.org", phone: "+91 94220 12345", avatar: "RU", avatarBg: "bg-amber-50 text-amber-700" }
];

export default function CollegePortalPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [moreOptionsOpen, setMoreOptionsOpen] = useState(true);
  const [notificationsDropdownOpen, setNotificationsDropdownOpen] = useState(false);

  // College Profile Editable States
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState("Pune College of Engineering");
  const [profileLocation, setProfileLocation] = useState("Pune, Maharashtra, India");
  const [profileEst, setProfileEst] = useState("1854");
  const [profileType, setProfileType] = useState("Government Autonomous");
  const [profileRegNo, setProfileRegNo] = useState("COEP/AUT/1854/01");
  const [profileDesc, setProfileDesc] = useState("One of the oldest and most prestigious engineering institutions in India, committed to excellence in education, research, and community upliftment.");
  const [profileAbout1, setProfileAbout1] = useState("Pune College of Engineering (COEP) is a premier autonomous engineering institute located in Pune, Maharashtra, India. Established in 1854, it is the third oldest engineering college in Asia, holding a rich heritage of technological excellence.");
  const [profileAbout2, setProfileAbout2] = useState("Our students actively participate in social innovation projects, rural development initiatives, and community service clubs, aligning engineering knowledge with social impact to serve underprivileged communities.");
  const [profilePhone, setProfilePhone] = useState("+91 20 2550 7000");
  const [profileEmail, setProfileEmail] = useState("director@coep.ac.in");
  const [profileWebsite, setProfileWebsite] = useState("www.coep.org.in");
  const [profileAddress, setProfileAddress] = useState("Wellesley Road, Shivaji Nagar, Pune, Maharashtra - 411005, India");
  const [profilePan, setProfilePan] = useState("AAATC8876F");
  const [profile12A, setProfile12A] = useState("COEP12AEE20216");
  const [profile80G, setProfile80G] = useState("COEP80GEF20216");
  const [profileFcra, setProfileFcra] = useState("987654321");
  const [profileFocusAreas, setProfileFocusAreas] = useState(["Technology Transfer", "Rural Development", "Skill Training"]);
  const [profileBeneficiaries, setProfileBeneficiaries] = useState("Engineering Students, Rural Artisans, Local Communities, Environment");

  // Problem Statements filter state
  const [psSearch, setPsSearch] = useState("");
  const [psFilter, setPsFilter] = useState<"All" | "Applied" | "Under Review" | "Assigned">("All");
  const [psFilterDropdownOpen, setPsFilterDropdownOpen] = useState(false);
  const [psSelectedStatement, setPsSelectedStatement] = useState<AppliedProblem | null>(null);

  // College States
  const [appliedProblems, setAppliedProblems] = useState<AppliedProblem[]>([]);
  const [psLoading, setPsLoading] = useState(false);

  const [activities, setActivities] = useState<Activity[]>([
    {
      id: "act-1",
      text: "You applied for a new problem statement",
      target: '"Waste Management Awareness in Rural Areas"',
      time: "2h ago",
      type: "apply"
    },
    {
      id: "act-2",
      text: "New message from Green Earth Foundation",
      target: "Regarding your application",
      time: "5h ago",
      type: "message"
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
      text: "Your project status updated",
      target: "Digital Literacy for Underprivileged Children",
      time: "2d ago",
      type: "update"
    }
  ]);

  // Documents state
  const [documents, setDocuments] = useState([
    { id: "doc-1", name: "SIU College Affiliation.pdf", size: "3.4 MB", status: "Verified" },
    { id: "doc-2", name: "NAAC Accreditation.pdf", size: "5.1 MB", status: "Verified" },
    { id: "doc-3", name: "NOC Certificate.pdf", size: "1.2 MB", status: "Verified" }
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
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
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

  // Load all problem statements from backend for college portal
  const loadProblemStatements = async () => {
    setPsLoading(true);
    try {
      const { problemStatements: psApi } = await import("@/lib/api");
      const data = await psApi.getAll();

      // Helper: derive iconType from category/title keywords
      const getIconType = (category: string, title: string): AppliedProblem["iconType"] => {
        const c = (category + " " + title).toLowerCase();
        if (c.includes("water") || c.includes("clean") || c.includes("sanit")) return "water";
        if (c.includes("tree") || c.includes("plant") || c.includes("forest") || c.includes("green")) return "tree";
        if (c.includes("edu") || c.includes("digit") || c.includes("literat") || c.includes("school")) return "education";
        if (c.includes("health") || c.includes("mental") || c.includes("medic")) return "health";
        if (c.includes("community") || c.includes("librar") || c.includes("rural")) return "community";
        return "general";
      };

      // Map backend status to AppliedProblem status display labels
      const mapStatus = (s: string): AppliedProblem["status"] => {
        if (s === "OPEN") return "Applied";
        if (s === "UNDER_REVIEW") return "Under Review";
        if (s === "ASSIGNED") return "Assigned";
        return "Applied";
      };

      setAppliedProblems(
        data.map((ps) => ({
          id: ps.id,
          title: ps.title,
          ngo: ps.ngo,
          description: ps.description,
          date: new Date(ps.datePosted).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          iconType: getIconType(ps.category, ps.title),
          status: mapStatus(ps.status),
          facultyRequired: ps.facultyRequired,
          studentsRequired: ps.studentsRequired,
          duration: ps.duration,
          location: ps.location,
          extraFields: ps.extraFields || {},
        }))
      );
    } catch (err) {
      console.error("Failed to load problem statements for college", err);
    } finally {
      setPsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "Problem Statements") {
      loadProblemStatements();
    }
  }, [activeTab]);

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
        sender: "NGO" as const,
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
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [authorized, myUserId, activeChatId]);

  // Departments State
  const [departments, setDepartments] = useState([
    { id: "d-1", name: "Department of Computer Engineering", studentCount: 25 },
    { id: "d-2", name: "Institute of Business Management", studentCount: 18 },
    { id: "d-3", name: "Department of Liberal Arts", studentCount: 12 }
  ]);
  const [newDeptName, setNewDeptName] = useState("");
  const [newStudentCount, setNewStudentCount] = useState(15);
  const [showAddDept, setShowAddDept] = useState(false);

  // Auth Protection Check — verify session with backend
  useEffect(() => {
    import("@/lib/api").then(({ auth }) => {
      auth.me()
        .then((me) => {
          if (me.role !== "COLLEGE_REP") {
            router.push("/login");
          } else {
            // Always overwrite localStorage so stale IDs from a previous session never bleed through
            localStorage.setItem("isLoggedIn", "true");
            localStorage.setItem("userRole", "COLLEGE");
            localStorage.setItem("myUserId", me.userId);
            setAuthorized(true);
            setMyUserId(me.userId);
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

  const handleLogout = () => {
    disconnectSocket();
    import("@/lib/api").then(({ auth }) => {
      auth.logout().finally(() => {
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("userRole");
        window.location.href = "/";
      });
    });
  };

  const formatRelativeTime = (dateInput: string | Date): string => {
    try {
      const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHrs = Math.floor(diffMins / 60);
      if (diffHrs < 24) return `${diffHrs}h ago`;
      const diffDays = Math.floor(diffHrs / 24);
      if (diffDays === 1) return "Yesterday";
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    } catch {
      return "Just now";
    }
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
            sender: (isMe ? "COLLEGE" : "NGO") as "NGO" | "COLLEGE",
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
        sender: "COLLEGE" as const,
        text: messageText,
        time: new Date(response.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
        type: "text" as const
      };

      setChatMessages(prev => ({
        ...prev,
        [activeChatId]: [...(prev[activeChatId] || []), newMsg]
      }));

      loadChatData();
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
        sender: "COLLEGE",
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
    }
  };

  const handleAddDept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeptName.trim() || newStudentCount <= 0) return;

    const newDept = {
      id: `d-${Date.now()}`,
      name: newDeptName,
      studentCount: Number(newStudentCount)
    };

    setDepartments([...departments, newDept]);
    setNewDeptName("");
    setNewStudentCount(15);
    setShowAddDept(false);
  };

  const handleRemoveDept = (id: string) => {
    setDepartments(prev => prev.filter(d => d.id !== id));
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
    { label: "Problem Statements", icon: FileText },
    { label: "Documents", icon: Folder },
    { label: "Message / Chat", icon: MessageSquare }
  ];

  return (
    <div className="min-h-screen flex bg-[#f4f6fb] font-sans overflow-hidden">
      
      {/* 1. Left Sidebar — navy blue theme matching reference */}
      <aside className="w-[260px] h-screen bg-[#13233d] text-white shrink-0 flex flex-col justify-between p-6 sticky top-0">
        <div className="flex flex-col">
          {/* Logo Section */}
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center overflow-hidden shrink-0 select-none">
              <img src="/images-website/logo.png" alt="SevaSaarthi Logo" className="w-full h-full object-contain" />
            </div>
            <div className="leading-tight">
              <span className="text-2xl font-bold tracking-tight block">Seva<span className="text-[#4ade80]">Saarthi</span></span>
              <span className="text-[10px] text-blue-200/70 block mt-0.5 font-semibold">Collaborate. Contribute. Create Impact.</span>
            </div>
          </Link>

          {/* Heading */}
          <div className="text-[10px] font-bold text-blue-300/60 tracking-widest uppercase mt-10 mb-3 select-none">
            College Dashboard
          </div>

          {/* Nav List */}
          <nav className="flex flex-col gap-1">
            {menuItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.label;
              return (
                <button
                  key={item.label}
                  onClick={() => setActiveTab(item.label)}
                  className={`flex items-center gap-3 w-full py-3 px-4 rounded-xl text-[14px] font-semibold transition-all duration-150 cursor-pointer ${
                    isActive
                      ? "bg-white/10 text-white border border-white/10"
                      : "text-blue-100/60 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" strokeWidth={isActive ? 2.5 : 2} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom section */}
        <div className="flex flex-col gap-1 border-t border-white/10 pt-4">
          <button
            onClick={() => setMoreOptionsOpen(!moreOptionsOpen)}
            className="flex items-center justify-between w-full py-3 px-4 rounded-xl text-[14px] font-semibold text-blue-100/60 hover:bg-white/5 hover:text-white transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Plus className="h-5 w-5 shrink-0 rotate-45" />
              <span>More Options</span>
            </div>
            <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${moreOptionsOpen ? "rotate-180" : ""}`} />
          </button>

          {moreOptionsOpen && (
            <div className="flex flex-col gap-1 pl-3 animate-in fade-in duration-150">
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full py-2.5 px-4 rounded-xl text-[13px] font-bold text-red-300 hover:bg-red-900/30 hover:text-red-200 transition cursor-pointer"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                Logout
              </button>
              <Link
                href="/"
                className="flex items-center gap-3 w-full py-2.5 px-4 rounded-xl text-[13px] font-bold text-blue-100/60 hover:bg-white/5 hover:text-white transition"
              >
                <Home className="h-4 w-4 shrink-0" />
                Back to Home
              </Link>
            </div>
          )}

          {/* Changemaker Card */}
          <div className="mt-4 bg-white/5 border border-white/10 rounded-2xl p-4 relative overflow-hidden select-none">
            <div className="h-8 w-8 rounded-lg bg-blue-900/60 border border-blue-700/30 flex items-center justify-center mb-3">
              <Leaf className="h-4 w-4 text-green-400" />
            </div>
            <h4 className="text-xs font-bold text-white leading-tight">Every small step creates a big impact.</h4>
            <p className="text-[10px] text-blue-200/50 font-semibold mt-1">Thank you for being a changemaker!</p>
            <div className="absolute right-3.5 bottom-3.5">
              <Heart className="h-4 w-4 text-blue-400/30 fill-transparent" />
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
              const totalUnreadCount = conversations.reduce((acc, c) => acc + c.unreadCount, 0);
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
                          conversations
                            .filter(c => c.unreadCount > 0)
                            .map(c => (
                              <div
                                key={c.id}
                                onClick={() => {
                                  setActiveTab("Message / Chat");
                                  setActiveChatId(c.id);
                                  // Clear unread count on view
                                  setConversations(prev =>
                                    prev.map(conv => (conv.id === c.id ? { ...conv, unreadCount: 0 } : conv))
                                  );
                                  setNotificationsDropdownOpen(false);
                                }}
                                className="p-3.5 hover:bg-slate-50 cursor-pointer flex gap-3 transition text-left"
                              >
                                <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 select-none ${c.avatar === "logo" ? "bg-green-50 text-green-700 border border-green-200" : c.avatarBg}`}>
                                  {c.avatar === "logo" ? <Leaf className="h-5 w-5" /> : c.avatar}
                                </div>
                                <div className="leading-tight min-w-0 flex-grow">
                                  <div className="flex justify-between items-baseline mb-0.5">
                                    <span className="block font-extrabold text-gray-950 text-sm truncate max-w-[140px]">{c.name}</span>
                                    <span className="text-[11px] text-gray-400 font-bold">{c.time}</span>
                                  </div>
                                  <p className="text-xs text-slate-500 font-semibold truncate mt-0.5">
                                    {c.lastMessage}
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
                  CI
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-sm font-bold text-gray-900 leading-tight">Pune College of Engineering</p>
                  <p className="text-xs text-gray-400 font-semibold mt-0.5">College Account</p>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-500" />
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-lg py-2.5 z-50">
                  <button onClick={() => { setActiveTab("Profile"); setProfileDropdownOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-slate-50">College Profile</button>
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50">Logout</button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Tab Switch View */}
        <div className={`flex-grow flex flex-col ${
          activeTab === "Message / Chat" ? "p-0 h-[calc(100vh-64px)] min-h-0 overflow-hidden" : "p-6 md:p-8 justify-between"
        }`}>
          
          {/* TAB 1: DASHBOARD */}
          {activeTab === "Dashboard" && (
            <div className="space-y-8 animate-in fade-in duration-200 flex-grow flex flex-col justify-between">
              
              <div className="space-y-8">
                {/* Welcome Card */}
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                      Welcome back, <span className="text-green-700">Pune College of Engineering</span>! 👋
                    </h2>
                    <p className="text-base text-gray-500 mt-1.5 font-semibold">
                      Here&apos;s what&apos;s happening with your institute today.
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
                        <h4 className="text-sm font-bold text-gray-800 leading-tight">Update Profile</h4>
                        <p className="text-xs text-gray-400 font-semibold mt-0.5">Keep your institute information up to date</p>
                      </div>
                    </div>
                    <ChevronRight className="h-4.5 w-4.5 text-gray-400" />
                  </button>
                </div>

                {/* Stats Cards (4 items matching College Portal screenshot) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Stats 1 */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5">
                    <div className="w-14 h-14 bg-green-50 rounded-xl flex items-center justify-center text-green-700 shrink-0">
                      <FileText className="h-7 w-7" />
                    </div>
                    <div>
                      <h3 className="text-4xl font-extrabold text-gray-900">{appliedProblems.length}</h3>
                      <p className="text-sm font-bold text-gray-500 mt-0.5">Applied PS</p>
                      <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-md mt-2 inline-block">Total</span>
                    </div>
                  </div>
                  {/* Stats 2 */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5">
                    <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                      <Users className="h-7 w-7" />
                    </div>
                    <div>
                      <h3 className="text-4xl font-extrabold text-gray-900">3</h3>
                      <p className="text-sm font-bold text-gray-500 mt-0.5">In Progress</p>
                      <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md mt-2 inline-block">Projects</span>
                    </div>
                  </div>
                  {/* Stats 3 */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5">
                    <div className="w-14 h-14 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 shrink-0">
                      <Award className="h-7 w-7" />
                    </div>
                    <div>
                      <h3 className="text-4xl font-extrabold text-gray-900">2</h3>
                      <p className="text-sm font-bold text-gray-500 mt-0.5">Completed</p>
                      <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md mt-2 inline-block">Projects</span>
                    </div>
                  </div>
                  {/* Stats 4 */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5">
                    <div className="w-14 h-14 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 shrink-0">
                      <MessageSquare className="h-7 w-7" />
                    </div>
                    <div>
                      <h3 className="text-4xl font-extrabold text-gray-900">5</h3>
                      <p className="text-sm font-bold text-gray-500 mt-0.5">Unread</p>
                      <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md mt-2 inline-block">Messages</span>
                    </div>
                  </div>
                </div>

                {/* Dashboard Main Workspace (Split Grid: Left list, Right activity) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  
                  {/* Left Column: My Applied Problem Statements */}
                  <div className="lg:col-span-7 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileText className="h-5.5 w-5.5 text-gray-500" />
                        <h3 className="text-lg font-bold text-gray-900">My Applied Problem Statements</h3>
                      </div>
                      <button onClick={() => setActiveTab("Problem Statements")} className="text-xs font-bold text-[#15803D] hover:underline bg-[#fcfdfc] border border-slate-100 rounded-lg px-3 py-1.5 cursor-pointer">
                        View All
                      </button>
                    </div>

                    <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-white shadow-xs overflow-hidden">
                      {appliedProblems.map(ap => (
                        <div key={ap.id} className="p-4 flex items-center justify-between hover:bg-slate-50/40 transition">
                          <div className="flex items-center gap-3.5">
                            {/* Tiny category check representation */}
                            <div className="h-9 w-9 bg-green-50 rounded-lg flex items-center justify-center text-green-700">
                              <CheckCircle className="h-5 w-5" />
                            </div>
                            <div>
                              <h4 className="font-bold text-gray-900 text-sm leading-snug">{ap.title}</h4>
                              <p className="text-xs text-gray-400 font-semibold mt-0.5">
                                NGO:{" "}
                                <Link href={ap.ngo === "Green Earth Foundation" ? "/ngos?select=1" : "/ngos"} className="hover:text-green-700 hover:underline">
                                  {ap.ngo}
                                </Link>
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${
                              ap.status === "Under Review"
                                ? "bg-blue-50 text-blue-700 border border-blue-100"
                                : ap.status === "Assigned"
                                ? "bg-green-50 text-green-700 border border-green-100"
                                : "bg-amber-50 text-amber-700 border border-amber-100"
                            }`}>
                              {ap.status}
                            </span>
                            <ChevronRight className="h-4.5 w-4.5 text-gray-400" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Column: Recent Activity */}
                  <div className="lg:col-span-5 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="h-5.5 w-5.5 text-gray-500" />
                        <h3 className="text-lg font-bold text-gray-900">Recent Activity</h3>
                      </div>
                      <button className="text-xs font-bold text-[#15803D] hover:underline bg-[#fcfdfc] border border-slate-100 rounded-lg px-3 py-1.5 cursor-pointer">
                        View All
                      </button>
                    </div>

                    <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex-grow">
                      <div className="relative pl-8 border-l-2 border-slate-100 space-y-6">
                        {activities.map((act) => (
                          <div key={act.id} className="relative">
                            {/* Timeline bullet icon */}
                            <span className={`absolute -left-[45px] top-0.5 h-7 w-7 rounded-full border-2 border-white flex items-center justify-center shadow-xs shrink-0 ${
                              act.type === "apply" ? "bg-green-50 text-green-700" :
                              act.type === "message" ? "bg-blue-50 text-blue-600" :
                              act.type === "document" ? "bg-amber-50 text-amber-600" :
                              "bg-purple-50 text-purple-600"
                            }`}>
                              {act.type === "apply" ? <FileText className="h-4 w-4" /> :
                               act.type === "message" ? <MessageSquare className="h-4 w-4" /> :
                               act.type === "document" ? <Folder className="h-4 w-4" /> :
                               <CheckCircle className="h-4 w-4" />}
                            </span>

                            <div className="flex justify-between items-start gap-4">
                              <div>
                                <span className="text-[15px] font-bold text-gray-800 leading-snug">{act.text}</span>
                                <p className={`text-sm mt-0.5 leading-snug font-semibold ${
                                  act.type === "apply" ? "text-green-700" :
                                  act.type === "message" ? "text-blue-600" :
                                  act.type === "document" ? "text-amber-600" :
                                  "text-purple-600"
                                }`}>
                                  {act.target}
                                </p>
                              </div>
                              <span className="text-xs font-bold text-slate-400 tracking-wide uppercase shrink-0">
                                {act.time}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* Bottom Banner with academy building illustration matching design */}
              <div className="bg-[#f0f9f0] border border-green-100/50 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden mt-8 shrink-0">
                <div className="max-w-lg z-10 text-center md:text-left">
                  <h3 className="text-xl font-bold text-gray-900">Learn, Collaborate. Create Impact.</h3>
                  <p className="text-sm text-slate-500 leading-relaxed font-semibold mt-2">
                    Partner with NGOs and work on meaningful projects that build a better tomorrow.
                  </p>
                </div>
                {/* SVG Illustration - College building silhouette with columns */}
                <div className="w-full md:w-64 h-24 relative select-none z-0 shrink-0">
                  <svg className="w-full h-full text-green-700/20" viewBox="0 0 250 100" fill="currentColor">
                    <path d="M 50,85 H 200 V 90 H 50 Z" />
                    
                    {/* Columns structure */}
                    <path d="M 60,40 H 190 V 45 H 60 Z" />
                    <rect x="70" y="45" width="8" height="40" />
                    <rect x="95" y="45" width="8" height="40" />
                    <rect x="120" y="45" width="8" height="40" />
                    <rect x="145" y="45" width="8" height="40" />
                    <rect x="170" y="45" width="8" height="40" />
                    
                    {/* Pediment / Triangle */}
                    <polygon points="125,15 55,40 195,40" />
                    <circle cx="125" cy="8" r="4" />
                    <line x1="125" y1="4" x2="125" y2="0" stroke="currentColor" strokeWidth="2" />
                    
                    {/* Trees */}
                    <circle cx="35" cy="70" r="15" className="text-green-700/15" />
                    <circle cx="215" cy="70" r="15" className="text-green-700/15" />
                  </svg>
                </div>
              </div>

            </div>
          )}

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
                          <CheckCircle2 className="h-3 w-3" /> Verified Institute
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 font-semibold mt-2.5 max-w-xl leading-relaxed">
                        {profileDesc}
                      </p>
                    </div>

                    <button
                      onClick={() => setIsEditingProfile(!isEditingProfile)}
                      className="flex items-center gap-2 px-5 py-2.5 bg-[#042d18] hover:bg-[#074724] text-white text-sm font-bold rounded-xl shadow-xs transition shrink-0 select-none cursor-pointer self-center"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      {isEditingProfile ? "View Profile" : "Edit Profile"}
                    </button>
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
                          <label className="block text-xs font-bold text-gray-500 mb-1">Institute Name</label>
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
                          <label className="block text-xs font-bold text-gray-500 mb-1">Institute Type</label>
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
                        <label className="block text-xs font-bold text-gray-500 mb-1">Campus Address</label>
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
                        onClick={() => setIsEditingProfile(false)}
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
                        <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Institute Type</span>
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
                          <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Institute Type</span>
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

          {/* TAB 3: PROBLEM STATEMENTS */}
          {activeTab === "Problem Statements" && (() => {
            const getIconConfig = (iconType: AppliedProblem["iconType"]) => {
              switch (iconType) {
                case "water": return { Icon: Droplet, bg: "bg-blue-50", iconColor: "text-blue-500", border: "border-blue-100" };
                case "tree": return { Icon: Trees, bg: "bg-green-50", iconColor: "text-green-600", border: "border-green-100" };
                case "education": return { Icon: GraduationCap, bg: "bg-purple-50", iconColor: "text-purple-600", border: "border-purple-100" };
                case "health": return { Icon: Heart, bg: "bg-rose-50", iconColor: "text-rose-500", border: "border-rose-100" };
                case "community": return { Icon: BookOpen, bg: "bg-orange-50", iconColor: "text-orange-500", border: "border-orange-100" };
                default: return { Icon: FileText, bg: "bg-slate-50", iconColor: "text-slate-500", border: "border-slate-100" };
              }
            };

            const getStatusBadge = (status: AppliedProblem["status"]) => {
              switch (status) {
                case "Applied": return "bg-amber-50 text-amber-600 border border-amber-100";
                case "Under Review": return "bg-blue-50 text-blue-600 border border-blue-100";
                case "Assigned": return "bg-green-50 text-green-600 border border-green-100";
              }
            };

            const filtered = appliedProblems.filter(p => {
              const matchSearch = p.title.toLowerCase().includes(psSearch.toLowerCase()) ||
                p.description.toLowerCase().includes(psSearch.toLowerCase());
              const matchFilter = psFilter === "All" || p.status === psFilter;
              return matchSearch && matchFilter;
            });

            const appliedList = filtered.filter(p => p.status === "Applied" || p.status === "Under Review");
            const grantedList = filtered.filter(p => p.status === "Assigned");

            const totalApplied = appliedProblems.filter(p => p.status === "Applied" || p.status === "Under Review").length;
            const totalGranted = appliedProblems.filter(p => p.status === "Assigned").length;

            const PSCard = ({ ps }: { ps: AppliedProblem }) => {
              const { Icon, bg, iconColor, border } = getIconConfig(ps.iconType);
              return (
                <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className={`h-11 w-11 rounded-xl ${bg} border ${border} flex items-center justify-center shrink-0`}>
                      <Icon className={`h-5.5 w-5.5 ${iconColor}`} />
                    </div>
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${getStatusBadge(ps.status)}`}>
                      {ps.status}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-[15px] leading-snug">{ps.title}</h4>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <Calendar className="h-3.5 w-3.5 text-gray-400" />
                      <span className="text-xs text-gray-400 font-semibold">{ps.date}</span>
                    </div>
                  </div>
                  <p className="text-[13px] text-slate-500 font-medium leading-relaxed">{ps.description}</p>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-50">
                    <div className="flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-gray-400" />
                      <Link
                        href={ps.ngo === "Green Earth Foundation" ? "/ngos?select=1" : "/ngos"}
                        className="text-xs font-semibold text-gray-500 hover:text-[#1e40af] hover:underline transition"
                      >
                        {ps.ngo}
                      </Link>
                    </div>
                    <button
                      onClick={() => setPsSelectedStatement(ps)}
                      className="text-xs font-bold text-[#1e40af] hover:text-[#1d4ed8] flex items-center gap-1 transition cursor-pointer"
                    >
                      View Details <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            };

            return (
              <div className="space-y-7 animate-in fade-in duration-150">
                {/* Page Header */}
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Problem Statements</h2>
                  <p className="text-sm text-gray-500 font-medium mt-1">View and manage the problem statements your college has applied for or been granted.</p>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Applied Card */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5 relative overflow-hidden">
                    <div className="h-16 w-16 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center shrink-0 relative z-10">
                      <FileText className="h-8 w-8 text-[#1e40af]" />
                    </div>
                    <div className="relative z-10">
                      <h3 className="text-5xl font-extrabold text-[#1e40af] leading-none">{totalApplied}</h3>
                      <p className="text-lg font-bold text-gray-800 mt-1">Applied</p>
                      <p className="text-sm text-gray-400 font-medium">Problem statements your college has applied for.</p>
                    </div>
                    {/* Watermark illustration */}
                    <div className="absolute right-4 bottom-2 opacity-[0.07] pointer-events-none select-none">
                      <Building2 className="h-28 w-28 text-[#1e40af]" />
                    </div>
                  </div>

                  {/* Granted Card */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5 relative overflow-hidden">
                    <div className="h-16 w-16 bg-green-50 border border-green-100 rounded-2xl flex items-center justify-center shrink-0 relative z-10">
                      <CheckCircle2 className="h-8 w-8 text-green-600" />
                    </div>
                    <div className="relative z-10">
                      <h3 className="text-5xl font-extrabold text-green-600 leading-none">{totalGranted}</h3>
                      <p className="text-lg font-bold text-gray-800 mt-1">Granted / Assigned</p>
                      <p className="text-sm text-gray-400 font-medium">Problem statements approved and assigned to your college.</p>
                    </div>
                    <div className="absolute right-4 bottom-2 opacity-[0.07] pointer-events-none select-none">
                      <Building2 className="h-28 w-28 text-green-600" />
                    </div>
                  </div>
                </div>

                {/* Search, Filter & Sort bar */}
                <div className="flex flex-wrap gap-3 items-center">
                  <div className="relative flex-grow min-w-[200px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={psSearch}
                      onChange={e => setPsSearch(e.target.value)}
                      placeholder="Search problem statements..."
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-700 font-medium outline-none transition focus:border-[#1e40af] focus:ring-2 focus:ring-blue-100 shadow-xs"
                    />
                  </div>
                  {/* Filter Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setPsFilterDropdownOpen(v => !v)}
                      className="flex items-center gap-2 border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-slate-50 transition shadow-xs cursor-pointer"
                    >
                      <SlidersHorizontal className="h-4 w-4 text-gray-500" />
                      Filter
                      <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${psFilterDropdownOpen ? "rotate-180" : ""}`} />
                    </button>
                    {psFilterDropdownOpen && (
                      <div className="absolute top-full mt-2 right-0 bg-white border border-slate-150 rounded-2xl shadow-xl py-2 z-50 w-44 animate-in fade-in slide-in-from-top-2 duration-150">
                        {(["All", "Applied", "Under Review", "Assigned"] as const).map(opt => (
                          <button
                            key={opt}
                            onClick={() => { setPsFilter(opt); setPsFilterDropdownOpen(false); }}
                            className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50 transition cursor-pointer ${
                              psFilter === opt ? "text-[#1e40af]" : "text-gray-700"
                            }`}
                          >
                            <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                              opt === "All" ? "bg-blue-400" :
                              opt === "Applied" ? "bg-amber-400" :
                              opt === "Under Review" ? "bg-orange-400" :
                              "bg-green-500"
                            }`} />
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-xs flex items-center gap-2">
                    <Filter className="h-4 w-4 text-gray-400" />
                    Latest First
                  </div>
                </div>

                {/* Loading state */}
                {psLoading ? (
                  <div className="flex items-center justify-center py-16 text-slate-400 font-semibold col-span-full">
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-8 w-8 border-2 border-[#15803D] border-t-transparent rounded-full animate-spin" />
                      <span className="text-sm">Loading problem statements...</span>
                    </div>
                  </div>
                ) : (
                <>

                {/* Applied Problem Statements Section */}
                {appliedList.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4.5 w-4.5 text-[#1e40af]" />
                      <h3 className="text-base font-bold text-gray-800">Applied Problem Statements ({appliedList.length})</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {appliedList.map(ps => <PSCard key={ps.id} ps={ps} />)}
                    </div>
                  </div>
                )}

                {/* Granted / Assigned Problem Statements Section */}
                {grantedList.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4.5 w-4.5 text-green-600" />
                      <h3 className="text-base font-bold text-gray-800">Granted / Assigned Problem Statements ({grantedList.length})</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                      {grantedList.map(ps => <PSCard key={ps.id} ps={ps} />)}
                    </div>
                  </div>
                )}

                {filtered.length === 0 && !psLoading && (
                  <div className="text-center py-16 text-gray-400 text-sm font-semibold border border-dashed border-slate-200 rounded-2xl bg-white">
                    No problem statements found matching your filters.
                  </div>
                )}

                </>
                )}

                {/* View Details Modal */}
                {psSelectedStatement && (() => {
                  const { Icon, bg, iconColor, border } = getIconConfig(psSelectedStatement.iconType);
                  return (
                    <div
                      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-150"
                      onClick={() => setPsSelectedStatement(null)}
                    >
                      <div
                        className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-7 relative animate-in zoom-in-95 duration-150"
                        onClick={e => e.stopPropagation()}
                      >
                        <button
                          onClick={() => setPsSelectedStatement(null)}
                          className="absolute top-5 right-5 h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-gray-500 transition cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                        <div className={`h-14 w-14 rounded-2xl ${bg} border ${border} flex items-center justify-center mb-5`}>
                          <Icon className={`h-7 w-7 ${iconColor}`} />
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${getStatusBadge(psSelectedStatement.status)}`}>
                            {psSelectedStatement.status}
                          </span>
                          <span className="flex items-center gap-1 text-xs text-gray-400 font-semibold">
                            <Calendar className="h-3.5 w-3.5" /> {psSelectedStatement.date}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 leading-snug mb-3">{psSelectedStatement.title}</h3>
                        <p className="text-sm text-slate-500 font-medium leading-relaxed mb-5">{psSelectedStatement.description}</p>
                        <div className="flex items-center gap-2 pt-4 border-t border-slate-100">
                          <Building2 className="h-4 w-4 text-gray-400" />
                          <Link
                            href={psSelectedStatement.ngo === "Green Earth Foundation" ? "/ngos?select=1" : "/ngos"}
                            className="text-sm font-bold text-[#1e40af] hover:underline"
                          >
                            {psSelectedStatement.ngo}
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            );
          })()}

          {/* TAB 4: DOCUMENTS */}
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

          {/* TAB 5: CHAT */}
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
                                const isSent = msg.sender === "COLLEGE";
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
                placeholder="Search NGOs..."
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
              alt="Zoomed asset"
              className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl border border-white/10"
            />
          </div>
        </div>
      )}
    </div>
  );
}
