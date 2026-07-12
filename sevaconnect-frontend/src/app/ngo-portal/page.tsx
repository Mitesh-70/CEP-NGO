"use client";

import { useState, useEffect, useRef } from "react";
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
  online: boolean;
  about: string;
  email: string;
  phone: string;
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

  // Modal States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Environment");
  const [newLocation, setNewLocation] = useState("Pune City");
  const [newDuration, setNewDuration] = useState("3 Months");
  const [newStudents, setNewStudents] = useState("10 - 15");
  const [newDesc, setNewDesc] = useState("");

  // Portal lists state
  const [problems, setProblems] = useState<ProblemStatement[]>([
    {
      id: "ps-1",
      title: "Waste Management Awareness in Rural Areas",
      category: "Environment",
      location: "Pune Rural",
      status: "OPEN",
      description: "We need innovative ideas and support to conduct awareness campaigns and implement effective waste segregation and management in rural communities.",
      datePosted: "May 20, 2025",
      applicationsCount: 5
    },
    {
      id: "ps-2",
      title: "Clean Water Initiative in Urban Slums",
      category: "Clean Water",
      location: "Pune City",
      status: "UNDER_REVIEW",
      description: "Seeking solutions for improving access to clean drinking water and promoting hygiene practices in underserved urban slum areas.",
      datePosted: "May 18, 2025",
      applicationsCount: 3
    },
    {
      id: "ps-3",
      title: "Digital Literacy for Underprivileged Youth",
      category: "Education",
      location: "Pune City",
      status: "ASSIGNED",
      description: "We are looking for academic partners to help deliver digital literacy programs and computer training to underprivileged youth.",
      datePosted: "May 15, 2025",
      applicationsCount: 4
    },
    {
      id: "ps-4",
      title: "Tree Plantation and Green Cover Expansion",
      category: "Forestry",
      location: "Pune Outskirts",
      status: "OPEN",
      description: "Collaborate with us to increase green cover by planting native trees in deforested and urban areas.",
      datePosted: "May 12, 2025",
      applicationsCount: 7
    },
    {
      id: "ps-5",
      title: "Mental Health Support for Adolescents",
      category: "Health",
      location: "Pune City",
      status: "UNDER_REVIEW",
      description: "We aim to create awareness and provide mental health support for adolescents in schools and communities.",
      datePosted: "May 10, 2025",
      applicationsCount: 2
    },
    {
      id: "ps-6",
      title: "Community Library Development",
      category: "Community",
      location: "Pune Village",
      status: "ASSIGNED",
      description: "Help us build community libraries in remote villages to promote reading and lifelong learning.",
      datePosted: "May 8, 2025",
      applicationsCount: 6
    }
  ]);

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
  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: "c-1",
      name: "Bright Future Institute",
      avatar: "logo",
      avatarBg: "bg-green-50 text-green-700",
      lastMessage: "Thank you! 🙌",
      time: "2:30 PM",
      lastInteractionTimestamp: Date.now() - 1000 * 60 * 5, // 5 mins ago
      unreadCount: 3,
      online: true,
      about: "Educational Institute. Empowering students for a sustainable future.",
      email: "info@brightfuture.edu.in",
      phone: "+91 98765 43210"
    },
    {
      id: "c-2",
      name: "Green Valley College",
      avatar: "G",
      avatarBg: "bg-emerald-50 text-emerald-700",
      lastMessage: "Please find the document.",
      time: "1:15 PM",
      lastInteractionTimestamp: Date.now() - 1000 * 60 * 30, // 30 mins ago
      unreadCount: 1,
      online: false,
      about: "A leading engineering and arts college in Pune focusing on ecological research.",
      email: "contact@gvc.edu",
      phone: "+91 99887 76655"
    },
    {
      id: "c-3",
      name: "ABC University",
      avatar: "A",
      avatarBg: "bg-purple-50 text-purple-700",
      lastMessage: "We'd love to collaborate.",
      time: "Yesterday",
      lastInteractionTimestamp: Date.now() - 1000 * 60 * 60 * 24, // 1 day ago
      unreadCount: 0,
      online: false,
      about: "Global academic research university with focus on community outreach.",
      email: "outreach@abc.edu",
      phone: "+91 98901 23456"
    },
    {
      id: "c-4",
      name: "Youth Education NGO",
      avatar: "Y",
      avatarBg: "bg-green-50 text-green-700",
      lastMessage: "Shared a gallery image",
      time: "Yesterday",
      lastInteractionTimestamp: Date.now() - 1000 * 60 * 60 * 25, // 25 hours ago
      unreadCount: 0,
      online: true,
      about: "Youth leadership and developmental education council.",
      email: "youth@edu.org",
      phone: "+91 98675 30999"
    },
    {
      id: "c-5",
      name: "IIT Delhi",
      avatar: "ID",
      avatarBg: "bg-amber-50 text-amber-700",
      lastMessage: "Let's connect next week.",
      time: "2 days ago",
      lastInteractionTimestamp: Date.now() - 1000 * 60 * 60 * 48, // 2 days ago
      unreadCount: 0,
      online: false,
      about: "Premier technology research and education institute.",
      email: "cep@iitd.ac.in",
      phone: "+91 11265 91731"
    },
    {
      id: "c-6",
      name: "Rural Development Org",
      avatar: "R",
      avatarBg: "bg-fuchsia-50 text-fuchsia-700",
      lastMessage: "Thank you for reaching out!",
      time: "3 days ago",
      lastInteractionTimestamp: Date.now() - 1000 * 60 * 60 * 72, // 3 days ago
      unreadCount: 0,
      online: false,
      about: "Working on sanitation, drinking water, and infrastructure in villages.",
      email: "info@ruraldev.org",
      phone: "+91 94220 12345"
    },
    {
      id: "c-7",
      name: "Tree Plantation Drive",
      avatar: "T",
      avatarBg: "bg-teal-50 text-teal-700",
      lastMessage: "Photo",
      time: "3 days ago",
      lastInteractionTimestamp: Date.now() - 1000 * 60 * 60 * 73, // ~3 days ago
      unreadCount: 0,
      online: false,
      about: "An active collective driving plantation of native trees across Pune.",
      email: "trees@pune.org",
      phone: "+91 98811 22334"
    }
  ]);

  const [activeChatId, setActiveChatId] = useState("c-1");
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

  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>({
    "c-1": [
      {
        id: "m-1",
        sender: "COLLEGE",
        text: "Hello Team Green Earth Foundation! 🌱\nWe are interested in collaborating with you on the waste management awareness program.",
        time: "10:15 AM",
        type: "text"
      },
      {
        id: "m-2",
        sender: "NGO",
        text: "Hello! That's wonderful to hear. 😊\nWe'd love to work together on this initiative.\nCan we schedule a meeting this week?",
        time: "10:17 AM",
        type: "text"
      },
      {
        id: "m-3",
        sender: "COLLEGE",
        text: "Yes, that works for us. How about Thursday at 11 AM?",
        time: "10:18 AM",
        type: "text"
      },
      {
        id: "m-4",
        sender: "NGO",
        text: "Perfect! Let me share the meeting details.",
        time: "10:20 AM",
        type: "text"
      },
      {
        id: "m-5",
        sender: "NGO",
        time: "10:20 AM",
        type: "pdf",
        fileName: "Meeting_Details.pdf",
        fileSize: "1.2 MB"
      },
      {
        id: "m-6",
        sender: "COLLEGE",
        text: "Thank you! 🙌",
        time: "10:21 AM",
        type: "text"
      },
      {
        id: "m-7",
        sender: "COLLEGE",
        time: "10:22 AM",
        type: "image",
        fileUrl: "/waste_management_1783531982655.jpg"
      }
    ],
    "c-2": [
      {
        id: "m-1",
        sender: "COLLEGE",
        text: "Hi, please review our project proposal for waste management.",
        time: "1:10 PM",
        type: "text"
      },
      {
        id: "m-2",
        sender: "COLLEGE",
        text: "Please find the document.",
        time: "1:15 PM",
        type: "text"
      }
    ]
  });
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

  // Session guard check
  useEffect(() => {
    if (typeof window !== "undefined") {
      const loggedIn = localStorage.getItem("isLoggedIn") === "true";
      const role = localStorage.getItem("userRole");

      if (!loggedIn || role !== "NGO") {
        router.push("/login");
      } else {
        setAuthorized(true);
      }
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userRole");
    eraseCookie("isLoggedIn");
    eraseCookie("userRole");
    eraseCookie("rememberMe");
    window.location.href = "/";
  };

  const handleCreatePS = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDesc) return;

    const newStatement: ProblemStatement = {
      id: `ps-${Date.now()}`,
      title: newTitle,
      category: newCategory,
      location: newLocation,
      duration: newDuration,
      studentsRequired: newStudents,
      status: "OPEN",
      description: newDesc,
      datePosted: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      applicationsCount: 0
    };

    setProblems([newStatement, ...problems]);

    // Add activity
    const newAct: Activity = {
      id: `act-${Date.now()}`,
      text: "You added a new problem statement",
      target: `"${newTitle}"`,
      time: "Just now",
      type: "problem"
    };
    setActivities([newAct, ...activities]);

    // Reset Form
    setNewTitle("");
    setNewCategory("Environment");
    setNewLocation("Pune City");
    setNewDuration("3 Months");
    setNewStudents("10 - 15");
    setNewDesc("");
    setShowCreateModal(false);
  };

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim()) return;

    const newMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: "NGO",
      text: typedMessage,
      time: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
      type: "text"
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
              lastMessage: typedMessage,
              time: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
              lastInteractionTimestamp: Date.now()
            }
          : c
      )
    );

    setTypedMessage("");
  };

  const handleStartNewChat = (partner: typeof AVAILABLE_COLLEGES[0]) => {
    const newId = `c-${Date.now()}`;
    const newConv: Conversation = {
      id: newId,
      name: partner.name,
      avatar: partner.avatar,
      avatarBg: partner.avatarBg,
      lastMessage: "No messages yet",
      time: "Just now",
      lastInteractionTimestamp: Date.now(),
      unreadCount: 0,
      online: Math.random() > 0.3,
      about: partner.about,
      email: partner.email,
      phone: partner.phone
    };
    setConversations([newConv, ...conversations]);
    setChatMessages({
      ...chatMessages,
      [newId]: []
    });
    setActiveChatId(newId);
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
  };

  const handleDeletePost = (id: string) => {
    setGalleryPosts(prev => prev.filter(p => p.id !== id));
    setActivePostMenuId(null);
  };

  const handleEditPost = (post: GalleryPost) => {
    setNewGalleryTitle(post.text);
    setSelectedImages(post.images || []);
    setEditingPostId(post.id);
    setActivePostMenuId(null);
  };

  const handleDeleteProblem = (id: string) => {
    setProblems(prev => prev.filter(p => p.id !== id));
  };

  const handleReopenProblem = (id: string) => {
    setProblems(prev =>
      prev.map(p =>
        p.id === id ? { ...p, status: "OPEN" } : p
      )
    );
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
      <div className="flex-grow flex flex-col min-h-screen overflow-y-auto bg-[#f9fafb] relative">
        
        {/* Top Header Navigation */}
        <header className="h-16 border-b border-gray-100 bg-white flex items-center justify-between px-8 sticky top-0 z-30 shadow-xs">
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
        <div className={`flex-grow flex flex-col ${activeTab === "Message / Chat" ? "p-0" : "p-6 md:p-8 justify-between"}`}>
          
          {/* TAB 1: DASHBOARD */}
          {activeTab === "Dashboard" && (
            <div className="space-y-8 animate-in fade-in duration-200 flex-grow flex flex-col justify-between">
              
              {/* Welcome banner & Stats grid wrapper */}
              <div className="space-y-8">
                {/* Welcome Card */}
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                      Welcome back, <span className="text-green-700">Green Earth Foundation</span>! 👋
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
                        <h4 className="text-sm font-bold text-gray-800 leading-tight">Update Profile</h4>
                        <p className="text-xs text-gray-400 font-semibold mt-0.5">Keep your organization information up to date</p>
                      </div>
                    </div>
                    <ChevronRight className="h-4.5 w-4.5 text-gray-400" />
                  </button>
                </div>

                {/* Stats row (4 cards matching NGO Portal) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Stats 1 */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5">
                    <div className="w-14 h-14 bg-green-50 rounded-xl flex items-center justify-center text-green-700 shrink-0">
                      <Users className="h-7 w-7" />
                    </div>
                    <div>
                      <h3 className="text-4xl font-extrabold text-gray-900">{problems.length}</h3>
                      <p className="text-sm font-bold text-gray-500 mt-0.5">Problem Statements</p>
                      <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-md mt-2 inline-block">Active</span>
                    </div>
                  </div>
                  {/* Stats 2 */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5">
                    <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                      <ImageIcon className="h-7 w-7" />
                    </div>
                    <div>
                      <h3 className="text-4xl font-extrabold text-gray-900">{galleryPosts.length + 26}</h3>
                      <p className="text-sm font-bold text-gray-500 mt-0.5">Gallery Posts</p>
                      <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md mt-2 inline-block">Published</span>
                    </div>
                  </div>
                  {/* Stats 3 */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5">
                    <div className="w-14 h-14 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 shrink-0">
                      <Folder className="h-7 w-7" />
                    </div>
                    <div>
                      <h3 className="text-4xl font-extrabold text-gray-900">{documents.length}</h3>
                      <p className="text-sm font-bold text-gray-500 mt-0.5">Documents</p>
                      <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md mt-2 inline-block">Uploaded</span>
                    </div>
                  </div>
                  {/* Stats 4 */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex items-center gap-5">
                    <div className="w-14 h-14 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 shrink-0">
                      <MessageSquare className="h-7 w-7" />
                    </div>
                    <div>
                      <h3 className="text-4xl font-extrabold text-gray-900">7</h3>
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
                    <button className="text-sm font-bold text-[#15803D] hover:underline bg-[#fcfdfc] border border-slate-100 rounded-lg px-4 py-2 cursor-pointer">
                      View All
                    </button>
                  </div>

                  {/* Timeline */}
                  <div className="relative pl-8 border-l-2 border-slate-100 space-y-6">
                    {activities.map((act) => (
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
                            <span className="text-[15px] font-bold text-gray-800 leading-snug">{act.text}</span>
                            <p className={`text-sm mt-0.5 leading-snug font-semibold ${
                              act.type === "problem" ? "text-green-700" :
                              act.type === "gallery" ? "text-blue-600" :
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
                          <CheckCircle2 className="h-3 w-3" /> Verified NGO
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
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {(() => {
                  let filtered = problems.filter(p => {
                    const matchSearch = p.title.toLowerCase().includes(psSearchQuery.toLowerCase()) || 
                                        p.description.toLowerCase().includes(psSearchQuery.toLowerCase());
                    const matchFilter = psFilter === "ALL" || p.status === psFilter;
                    return matchSearch && matchFilter;
                  });

                  if (psSort === "LATEST") {
                    // Sorting logic: ps-6 to ps-1, or standard descending
                    filtered = [...filtered].sort((a, b) => b.id.localeCompare(a.id));
                  } else {
                    filtered = [...filtered].sort((a, b) => a.id.localeCompare(b.id));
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
                        className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:shadow-sm hover:border-slate-150 transition-all duration-300"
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
                        <div className="flex items-center justify-between pt-3.5 border-t border-slate-50 text-sm text-gray-400 font-bold mt-auto select-none">
                          <span className="flex items-center gap-1.5 text-slate-700 font-bold">
                            <Users className="h-4.5 w-4.5 text-gray-400" />
                            Applications: <span className="text-green-700 font-extrabold text-[15px]">{ps.applicationsCount}</span>
                          </span>
                          <div className="flex items-center gap-2">
                            {ps.status === "ASSIGNED" && (
                              <button
                                onClick={() => handleReopenProblem(ps.id)}
                                className="text-xs font-extrabold text-white bg-green-700 hover:bg-green-800 px-3 py-1.5 rounded-xl transition shadow-3xs cursor-pointer select-none"
                                title="Reopen Problem Statement"
                              >
                                Reopen
                              </button>
                            )}
                            <button 
                              onClick={() => handleDeleteProblem(ps.id)} 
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
          {activeTab === "Message / Chat" && (
            <div className="bg-white flex-grow h-[calc(100vh-73px)] w-full flex overflow-hidden animate-in fade-in duration-150">
              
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

              {/* Column 2: Chat View Window */}
              {(() => {
                const activeConv = conversations.find(c => c.id === activeChatId) || conversations[0];
                const activeMsgs = chatMessages[activeChatId] || [];
                return (
                  <div className="flex-grow flex flex-col justify-between bg-[#fafbfc] relative">
                    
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
              {(() => {
                const activeConv = conversations.find(c => c.id === activeChatId) || conversations[0];
                return (
                  <div className="w-[260px] shrink-0 bg-white flex flex-col p-6 items-center border-l border-slate-100 overflow-y-auto text-center">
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
                );
              })()}

            </div>
          )}

        </div>
      </div>

      {/* Modal for Creating Problem Statement */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={() => setShowCreateModal(false)}></div>
          <div className="relative w-full max-w-[600px] bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 md:p-8 z-10 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-6 right-6 h-8 w-8 text-gray-400 hover:text-gray-600 flex items-center justify-center rounded-lg border border-slate-100 hover:bg-slate-50 transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <CheckCircle2 className="h-5.5 w-5.5 text-green-700" />
              Post a New Problem Statement
            </h3>

            <form onSubmit={handleCreatePS} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Project Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Clean Energy Audits for Local Schools"
                  className="w-full text-sm py-3.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] focus:ring-4 focus:ring-green-700/5 transition-all text-slate-800 bg-white placeholder-slate-400"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full text-sm py-3.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white"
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
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Location</label>
                  <input
                    type="text"
                    required
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g. Pune Rural"
                    className="w-full text-sm py-3.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Duration</label>
                  <input
                    type="text"
                    required
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    placeholder="e.g. 3 Months"
                    className="w-full text-sm py-3.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Students Required</label>
                  <input
                    type="text"
                    required
                    value={newStudents}
                    onChange={(e) => setNewStudents(e.target.value)}
                    placeholder="e.g. 10 - 15"
                    className="w-full text-sm py-3.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] text-slate-800 bg-white placeholder-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Detailed Description</label>
                <textarea
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Explain the project objective, key deliverables, and context..."
                  rows={4}
                  className="w-full text-sm py-3.5 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#15803D] resize-none text-slate-800 bg-white placeholder-slate-400"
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
                const filtered = AVAILABLE_COLLEGES.filter(col =>
                  col.name.toLowerCase().includes(newChatSearchQuery.toLowerCase()) ||
                  col.about.toLowerCase().includes(newChatSearchQuery.toLowerCase())
                );
                if (filtered.length === 0) {
                  return (
                    <div className="text-center py-8 text-gray-500 font-semibold">
                      No matching colleges found.
                    </div>
                  );
                }
                return filtered.map(col => {
                  const existing = conversations.find(c => c.name === col.name);
                  const hasActiveChat = !!existing;

                  return (
                    <div
                      key={col.name}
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
                        <div className={`h-11 w-11 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${col.avatarBg}`}>
                          {col.avatar}
                        </div>
                        <div className="leading-snug min-w-0">
                          <span className="block font-bold text-gray-900 group-hover:text-green-700 transition truncate max-w-[220px]">
                            {col.name}
                          </span>
                          <span className="block text-xs text-gray-400 mt-0.5 font-semibold truncate max-w-[220px]">
                            {col.about}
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
