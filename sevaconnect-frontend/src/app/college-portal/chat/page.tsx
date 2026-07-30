"use client";

import { useState, useEffect, useRef } from "react";
import { useCollegePortal } from "../_shared/CollegePortalContext";
import { getRoomKey } from "../_shared/utils";
import { getSocket } from "@/lib/socket";
import {
  Search, Plus, MoreHorizontal, X, Send, Paperclip,
  CheckCheck, ShieldCheck, FileText, FileSpreadsheet, File,
} from "lucide-react";
import { formatSidebarTime, formatMessageGroupDate } from "@/lib/date-utils";

interface Conversation {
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

interface ChatMessage {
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

export default function CollegeChatPage() {
  const { authorized, myUserId } = useCollegePortal();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>({});

  const [chatPartners, setChatPartners] = useState<any[]>([]);
  const [activeChatId, setActiveChatId] = useState("");
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [newChatSearchQuery, setNewChatSearchQuery] = useState("");
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [viewingPdfUrl, setViewingPdfUrl] = useState<string | null>(null);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [typedMessage, setTypedMessage] = useState("");
  const [showChatProfile, setShowChatProfile] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [sidebarWidth, setSidebarWidth] = useState(340);
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
    const w = localStorage.getItem("chatSidebarWidth");
    if (w) setSidebarWidth(parseInt(w, 10));
  }, []);

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = sidebarWidth;
    
    const onMouseMove = (moveEvent: MouseEvent) => {
      const newWidth = Math.max(250, Math.min(startWidth + (moveEvent.clientX - startX), 600));
      setSidebarWidth(newWidth);
    };
    const onMouseUp = () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };
  
  useEffect(() => {
    if (isClient) localStorage.setItem("chatSidebarWidth", sidebarWidth.toString());
  }, [sidebarWidth, isClient]);

  // Auto-scroll effects
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
  }, [activeChatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Load messages when active chat changes
  useEffect(() => {
    if (activeChatId && myUserId) {
      loadMessages(activeChatId);
    }
  }, [activeChatId, myUserId]);

  // Load chat data on mount
  useEffect(() => {
    if (authorized) {
      loadChatData();
    }
  }, [authorized]);

  // Socket: real-time incoming messages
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
      if (msg.senderId === myUserId) return;

      const { decryptText } = await import("@/lib/crypto");
      const key = getRoomKey(myUserId, msg.senderId);
      const decrypted = await decryptText(msg.content, key);

      const newMsg: ChatMessage = {
        id: msg.id,
        sender: "NGO",
        text: decrypted,
        time: new Date(msg.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
        timestamp: new Date(msg.createdAt).getTime(),
        type: "text",
      };

      setChatMessages(prev => ({
        ...prev,
        [msg.senderId]: [...(prev[msg.senderId] ?? []), newMsg],
      }));

      setConversations(prev =>
        prev.map(c =>
          c.id === msg.senderId
            ? { 
                ...c, 
                unreadCount: activeChatId !== msg.senderId ? (c.unreadCount ?? 0) + 1 : 0, 
                lastMessage: decrypted,
                time: formatSidebarTime(new Date(msg.createdAt).getTime()),
                lastInteractionTimestamp: new Date(msg.createdAt).getTime(),
              }
            : c
        )
      );
    };

    socket.on("newMessage", handleNewMessage);
    return () => { socket.off("newMessage", handleNewMessage); };
  }, [authorized, myUserId, activeChatId]);

  const loadChatData = async (resolvedId?: string) => {
    try {
      const { chat } = await import("@/lib/api");
      const { decryptText } = await import("@/lib/crypto");

      const conversationsData = await chat.getConversations();
      const partnersData = await chat.getPartners();

      const myId = resolvedId || myUserId || (typeof window !== "undefined" ? localStorage.getItem("myUserId") || "" : "");

      const decryptedConversations = await Promise.all(
        conversationsData.map(async (c: any) => {
          const key = getRoomKey(myId, c.id);
          const decryptedLastMsg = await decryptText(c.lastMessage, key);
          const cleanName = c.name.replace(/\s\d{4}-\d{2}-\d{2}T.*$/, "");
          return {
            ...c,
            name: cleanName,
            lastMessage: decryptedLastMsg,
            time: c.time ? formatSidebarTime(new Date(c.time).getTime()) : "Just now",
            lastInteractionTimestamp: c.time ? new Date(c.time).getTime() : Date.now(),
            avatar: cleanName.charAt(0),
            avatarBg: c.role === "NGO" ? "bg-green-50 text-green-700" : "bg-blue-50 text-blue-700",
            logoUrl: c.logoUrl,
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
          let msgType: "text" | "image" | "pdf" | "excel" | "document" = "text";
          if (msg.attachmentUrl) {
            if (msg.attachmentType?.startsWith("image/")) msgType = "image";
            else if (msg.attachmentType === "application/pdf") msgType = "pdf";
            else if (msg.attachmentType?.includes("spreadsheet") || msg.attachmentType?.includes("excel") || msg.attachmentName?.endsWith(".xlsx") || msg.attachmentName?.endsWith(".xls")) msgType = "excel";
            else msgType = "document";
          }
          return {
            id: msg.id,
            sender: (isMe ? "COLLEGE" : "NGO") as "NGO" | "COLLEGE",
            text: msgType === "text" ? decryptedText : undefined,
            time: new Date(msg.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
            timestamp: new Date(msg.createdAt).getTime(),
            type: msgType,
            fileUrl: msg.attachmentUrl,
            fileName: msg.attachmentName,
            fileSize: msg.attachmentSize ? (msg.attachmentSize / (1024 * 1024)).toFixed(1) + " MB" : undefined,
          };
        })
      );

      setChatMessages(prev => ({ ...prev, [partnerId]: decryptedMsgs }));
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

      const newMsg: ChatMessage = {
        id: response.id,
        sender: "COLLEGE",
        text: messageText,
        time: new Date(response.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
        timestamp: new Date(response.createdAt).getTime(),
        type: "text",
      };

      setChatMessages(prev => ({
        ...prev,
        [activeChatId]: [...(prev[activeChatId] || []), newMsg],
      }));

      setConversations(prev =>
        prev.map(c =>
          c.id === activeChatId
            ? {
                ...c,
                lastMessage: messageText,
                time: formatSidebarTime(new Date(response.createdAt).getTime()),
                lastInteractionTimestamp: new Date(response.createdAt).getTime(),
              }
            : c
        )
      );
    } catch (err) {
      alert("Failed to send message.");
    }
  };

  const handleViewPdf = async (url: string) => {
    setLoadingPdf(true);
    try {
      // Bypass Cloudflare CORS & Attachment disposition via Next.js proxy
      const proxyUrl = `/api/proxy-pdf?url=${encodeURIComponent(url)}`;
      const res = await fetch(proxyUrl);
      if (!res.ok) throw new Error("Failed to load");
      
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      setViewingPdfUrl(objUrl);
    } catch (err) {
      console.error(err);
      alert("Failed to load document");
    } finally {
      setLoadingPdf(false);
    }
  };

  const closePdfViewer = () => {
    if (viewingPdfUrl) {
      URL.revokeObjectURL(viewingPdfUrl);
      setViewingPdfUrl(null);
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
        logoUrl: partner.logoUrl,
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
    setNewChatSearchQuery("");
  };

  const handleChatAttachment = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        return;
      }
      
      const isImg = file.type.startsWith("image/");
      const isPdf = file.type === "application/pdf";
      const isExcel = file.type.includes("spreadsheet") || file.type.includes("excel") || file.name.endsWith(".xlsx") || file.name.endsWith(".xls");

      try {
        const { chat } = await import("@/lib/api");
        const { encryptText } = await import("@/lib/crypto");

        // 1. Upload
        const uploadRes = await chat.uploadAttachment(file);
        if (!uploadRes.success) throw new Error("Upload failed");
        
        const { url, name, size, type } = uploadRes.data;

        // 2. Send message with attachment
        const key = getRoomKey(myUserId, activeChatId);
        // We still need a text payload, can be empty or a generic string
        const encryptedText = await encryptText(isImg ? "[Image Attachment]" : "[Document Attachment]", key);
        
        const response = await chat.sendMessage(activeChatId, encryptedText, url, name, size, type);

        const newMsg: ChatMessage = {
          id: response.id,
          sender: "COLLEGE",
          time: new Date(response.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
          timestamp: new Date(response.createdAt).getTime(),
          type: isImg ? "image" : isPdf ? "pdf" : isExcel ? "excel" : "document",
          text: undefined,
          fileUrl: url,
          fileName: name,
          fileSize: (size / (1024 * 1024)).toFixed(1) + " MB",
        };

        setChatMessages(prev => ({
          ...prev,
          [activeChatId]: [...(prev[activeChatId] || []), newMsg],
        }));

        setConversations(prev =>
          prev.map(c =>
            c.id === activeChatId
              ? {
                  ...c,
                  lastMessage: isImg ? "Photo" : isPdf ? "Document" : isExcel ? "Excel Sheet" : name,
                  time: formatSidebarTime(new Date(response.createdAt).getTime()),
                  lastInteractionTimestamp: new Date(response.createdAt).getTime(),
                }
              : c
          )
        );
      } catch (err) {
        alert("Failed to upload attachment");
        console.error(err);
      }
    }
  };

  const activeConv = conversations.find(c => c.id === activeChatId);
  const activeMsgs = chatMessages[activeChatId] || [];

  return (
    <div className="bg-white h-full w-full flex overflow-hidden animate-in fade-in duration-150">

      {/* Column 1: Conversations List */}
      <div 
        className={`flex flex-col bg-white shrink-0 ${activeConv ? "hidden md:flex" : "flex w-full"}`}
        style={{ width: typeof window !== "undefined" && window.innerWidth >= 768 ? sidebarWidth : undefined }}
      >
        <div className="p-4 flex flex-col gap-3 bg-white select-none shrink-0 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <span className="font-extrabold text-gray-900 text-xl tracking-tight">Chats</span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setShowNewChatModal(true)}
                className="p-2 hover:bg-slate-50 rounded-full text-slate-600 hover:text-slate-900 transition cursor-pointer"
                title="New Chat"
              >
                <Plus className="h-5 w-5" />
              </button>
              <button className="p-2 hover:bg-slate-50 rounded-full text-slate-400 hover:text-slate-600 transition">
                <MoreHorizontal className="h-5 w-5" />
              </button>
            </div>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={chatSearchQuery}
              onChange={e => setChatSearchQuery(e.target.value)}
              placeholder="Search or start a new chat"
              className="w-full rounded-lg border border-transparent bg-slate-100 py-2 pl-9 pr-4 text-xs text-gray-700 outline-none transition focus:border-slate-200 focus:bg-white"
            />
          </div>
        </div>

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
                    setConversations(prev =>
                      prev.map(c => (c.id === conv.id ? { ...c, unreadCount: 0 } : c))
                    );
                    setShowChatProfile(false);
                  }}
                  className={`w-full text-left p-4 hover:bg-slate-50/50 transition cursor-pointer flex gap-3.5 relative border-l-[3px] ${
                    isActive
                      ? "bg-slate-50 border-blue-500 text-gray-900"
                      : "border-transparent text-gray-700"
                  }`}
                >
                  <div className="relative shrink-0 select-none">
                    <div className={`h-11 w-11 rounded-full flex items-center justify-center font-bold text-sm overflow-hidden ${conv.logoUrl ? 'bg-white' : conv.avatarBg}`}>
                      {conv.logoUrl ? (
                        <img src={conv.logoUrl} alt={conv.name} className="h-full w-full object-cover" />
                      ) : (
                        conv.avatar
                      )}
                    </div>
                    {conv.online && (
                      <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-white"></span>
                    )}
                  </div>
                  <div className="flex-grow min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <h4 className="font-bold text-gray-950 text-[15px] truncate pr-2">{conv.name}</h4>
                      <span className="text-xs text-gray-400 font-semibold shrink-0">{conv.time}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="text-xs text-slate-400 font-semibold truncate flex-grow">{conv.lastMessage}</p>
                      {conv.unreadCount > 0 && (
                        <span className="bg-blue-600 text-white text-[10px] font-extrabold h-4 min-w-4 px-1.5 rounded-full flex items-center justify-center shrink-0 ml-1.5">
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

        {/* Resizer */}
        <div 
          className="hidden md:block w-1 bg-slate-200/80 hover:bg-blue-400 cursor-col-resize shrink-0 transition-colors"
          onMouseDown={handleResizeMouseDown}
        />

        {/* Column 2+3: Chat or Empty */}
      {activeConv ? (
        <>
          {/* Chat View */}
          <div className="flex-grow flex flex-col justify-between bg-[#f8fafc] relative min-w-0">
            {/* Header */}
            <div
              onClick={() => setShowChatProfile(!showChatProfile)}
              className="p-3 bg-white border-b border-slate-200/80 flex items-center gap-3.5 shadow-2xs z-10 shrink-0 select-none cursor-pointer hover:bg-slate-50/60 transition"
            >
              <div className="relative shrink-0">
                <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm overflow-hidden ${activeConv.logoUrl ? 'bg-white' : activeConv.avatarBg}`}>
                  {activeConv.logoUrl ? (
                    <img src={activeConv.logoUrl} alt={activeConv.name} className="h-full w-full object-cover" />
                  ) : (
                    activeConv.avatar
                  )}
                </div>
                {activeConv.online && (
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 border-2 border-white"></span>
                )}
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-sm leading-tight">{activeConv.name}</h4>
                <p className="text-[10px] text-blue-600 font-bold mt-0.5 flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span>
                  Online
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-grow p-5 md:p-6 overflow-y-auto space-y-4 bg-slate-50/30">
              {activeMsgs.length === 0 ? (
                <div className="flex h-48 items-center justify-center text-gray-400 text-sm font-semibold border border-dashed border-slate-200 rounded-2xl bg-white p-6">
                  No messages yet. Send a greeting to start collaborating!
                </div>
              ) : (
                activeMsgs.map((msg, idx) => {
                  const isSent = msg.sender === "COLLEGE";
                  const groupDate = formatMessageGroupDate(msg.timestamp);
                  const showDateHeader = idx === 0 || formatMessageGroupDate(activeMsgs[idx - 1].timestamp) !== groupDate;

                  return (
                    <div key={msg.id} className="flex flex-col">
                      {showDateHeader && (
                        <div className="flex justify-center my-4">
                          <span className="text-[10px] font-bold text-gray-500 bg-slate-200/50 border border-slate-200 px-3 py-1 rounded-full uppercase tracking-wider shadow-sm select-none">
                            {groupDate}
                          </span>
                        </div>
                      )}
                      <div className={`flex ${isSent ? "justify-end" : "justify-start"} mb-4`}>
                        {msg.type === "text" && (
                          <div className={`max-w-[70%] rounded-2xl p-4 text-[15px] font-medium leading-relaxed shadow-sm ${
                            isSent
                              ? "bg-[#ebf3ff] text-slate-900 rounded-tr-none border border-blue-100/50"
                              : "bg-white border border-slate-150 text-gray-800 rounded-tl-none"
                          }`}>
                            <p className="whitespace-pre-line">{msg.text}</p>
                            <div className="flex items-center justify-end gap-1 mt-1.5 text-[10px] font-semibold text-gray-400 select-none">
                              <span>{msg.time}</span>
                              {isSent && <CheckCheck className="h-3.5 w-3.5 text-blue-600" />}
                            </div>
                          </div>
                        )}
                        {(msg.type === "pdf" || msg.type === "excel" || msg.type === "document") && (
                          <div className={`max-w-[80%] min-w-[280px] rounded-xl shadow-sm flex flex-col overflow-hidden ${
                            isSent ? "bg-[#d9fdd3] text-slate-900 border border-green-200/50" : "bg-white border border-slate-200 text-gray-800"
                          }`}>
                            <div className="flex items-center gap-4 p-3 bg-white/50 backdrop-blur-sm border-b border-black/5">
                              <div className={`h-12 w-12 rounded-lg flex items-center justify-center font-bold text-lg select-none shrink-0 ${msg.type === 'pdf' ? 'bg-red-100 text-red-600' : msg.type === 'excel' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-600'}`}>
                                {msg.type === 'pdf' ? 'PDF' : msg.type === 'excel' ? <FileSpreadsheet className="h-6 w-6" /> : <File className="h-6 w-6" />}
                              </div>
                              <div className="leading-tight pr-4">
                                <span className="block font-bold text-gray-800 text-[15px] truncate max-w-[200px]">{msg.fileName}</span>
                                <span className="block text-xs text-gray-500 mt-1 font-semibold">{msg.type.toUpperCase()} • {msg.fileSize}</span>
                              </div>
                            </div>
                            <div className={`flex items-center justify-between px-4 py-2 ${isSent ? "bg-[#c5f5bd]" : "bg-slate-50"} text-[13px] font-bold text-slate-700`}>
                              {msg.type === "pdf" ? (
                                <button onClick={() => handleViewPdf(msg.fileUrl || "")} className="hover:text-blue-600 transition flex-1 text-center py-1 cursor-pointer">View</button>
                              ) : (
                                <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 transition flex-1 text-center py-1">View</a>
                              )}
                              <div className="w-[1px] h-4 bg-black/10 mx-2"></div>
                              <a href={msg.fileUrl} download={msg.fileName} target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 transition flex-1 text-center py-1">Save as...</a>
                            </div>
                            <div className="flex items-center justify-end gap-1 px-3 py-1 bg-white/40 text-[10px] font-semibold text-gray-500 select-none">
                              <span>{msg.time}</span>
                              {isSent && <CheckCheck className="h-3.5 w-3.5 text-blue-500" />}
                            </div>
                          </div>
                        )}
                        {msg.type === "image" && (
                          <div className="max-w-[70%] rounded-2xl overflow-hidden p-1 shadow-sm bg-white border border-slate-150">
                            <div className="h-44 w-72 relative bg-slate-50">
                              <img
                                src={msg.fileUrl}
                                alt="Chat Attachment"
                                onClick={() => setZoomedImage(msg.fileUrl || null)}
                                className="w-full h-full object-cover rounded-xl cursor-zoom-in hover:opacity-95 transition"
                              />
                              <div className="absolute bottom-2 right-2 bg-black/40 text-white text-[9px] font-bold px-2 py-0.5 rounded-md select-none">{msg.time}</div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Send Form */}
            <input type="file" id="college-chat-attachment-input" onChange={handleChatAttachment} className="hidden" />
            <form onSubmit={handleSendChatMessage} className="p-4 bg-white border-t border-slate-200 flex gap-3 items-center shrink-0">
              <div className="relative flex-grow flex items-center">
                <input
                  type="text"
                  required
                  value={typedMessage}
                  onChange={e => setTypedMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="w-full text-sm py-3.5 pl-4 pr-12 border border-slate-200 rounded-full focus:outline-none focus:border-blue-600 bg-slate-50/10 placeholder-slate-400 text-slate-800"
                />
                <button
                  type="button"
                  onClick={() => document.getElementById("college-chat-attachment-input")?.click()}
                  className="absolute right-3 text-slate-400 hover:text-blue-600 p-1.5 rounded-lg transition cursor-pointer"
                  title="Attach files"
                >
                  <Paperclip className="h-5 w-5" />
                </button>
              </div>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white p-3.5 rounded-xl cursor-pointer shadow-xs transition shrink-0"
              >
                <Send className="h-5 w-5" />
              </button>
            </form>
          </div>

          {/* Column 3: Profile Drawer */}
          {showChatProfile && (
            <div className="w-[320px] shrink-0 bg-white flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-200 h-full overflow-hidden select-none">
              <div className="h-[60px] border-b border-slate-100 flex items-center gap-5 px-5 bg-white shrink-0">
                <button
                  onClick={() => setShowChatProfile(false)}
                  className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
                <span className="font-extrabold text-gray-900 text-base">Contact info</span>
              </div>
              <div className="flex-grow overflow-y-auto bg-slate-50/50">
                <div className="p-6 flex flex-col items-center justify-center text-center border-b border-slate-100">
                  <div className={`h-20 w-20 rounded-full flex items-center justify-center font-bold text-3xl mb-4 overflow-hidden shadow-sm ${activeConv.logoUrl ? 'bg-white' : activeConv.avatarBg}`}>
                    {activeConv.logoUrl ? (
                      <img src={activeConv.logoUrl} alt={activeConv.name} className="h-full w-full object-cover" />
                    ) : (
                      activeConv.avatar
                    )}
                  </div>
                  <h4 className="font-extrabold text-gray-900 text-lg leading-tight">{activeConv.name}</h4>
                  {activeConv.email && <p className="text-slate-400 text-xs mt-1.5 font-bold">{activeConv.email}</p>}
                </div>
                <div className="w-full bg-white border border-slate-200/60 rounded-2xl p-5 text-left space-y-4 shadow-sm mt-4">
                  {activeConv.about && (
                    <div>
                      <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">About</span>
                      <p className="text-sm text-slate-600 font-semibold leading-relaxed">{activeConv.about}</p>
                    </div>
                  )}
                  {activeConv.phone && (
                    <div>
                      <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Phone</span>
                      <p className="text-sm text-slate-800 font-bold">{activeConv.phone}</p>
                    </div>
                  )}
                  {activeConv.email && (
                    <div>
                      <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email</span>
                      <a href={`mailto:${activeConv.email}`} className="text-sm text-blue-600 hover:underline font-bold">{activeConv.email}</a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Empty state */
        <div className="flex-grow flex flex-col items-center justify-center bg-[#f8fafc] p-8 text-center select-none border-b-4 border-blue-600">
          <div className="flex flex-col items-center max-w-md">
            <div className="h-28 w-28 overflow-hidden rounded-full bg-white border border-slate-100 flex items-center justify-center shadow-md mb-6">
              <img src="/images-website/logo.png" alt="SevaSaarthi Logo" className="w-[85%] h-[85%] object-contain" />
            </div>
            <h3 className="text-gray-900 font-extrabold text-2xl tracking-tight">SevaConnect Web</h3>
            <p className="text-slate-500 text-sm mt-2 font-medium leading-relaxed">
              Send and receive messages securely. SevaConnect connects NGOs and Colleges to collaborate on community projects and social initiatives in real-time.
            </p>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-16 font-semibold">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              <span>End-to-end encrypted</span>
            </div>
          </div>
        </div>
      )}

      {/* New Chat Modal */}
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
            <h3 className="text-xl font-bold text-gray-900 mb-6">Start a New Conversation</h3>
            <div className="relative mb-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={newChatSearchQuery}
                onChange={e => setNewChatSearchQuery(e.target.value)}
                placeholder="Search NGOs..."
                className="w-full text-sm font-semibold text-gray-700 py-2.5 pl-10 pr-4 bg-slate-100/50 border border-slate-200 rounded-full focus:outline-none focus:border-blue-500 focus:bg-white transition"
              />
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {chatPartners
                .filter(p => p.name.toLowerCase().includes(newChatSearchQuery.toLowerCase()))
                .map(partner => (
                  <button
                    key={partner.id}
                    onClick={() => handleStartNewChat(partner)}
                    className="w-full text-left flex items-center gap-3.5 p-3.5 hover:bg-slate-50 rounded-xl transition cursor-pointer border border-transparent hover:border-slate-100"
                  >
                    <div className="h-10 w-10 rounded-full bg-green-50 text-green-700 flex items-center justify-center font-bold text-sm shrink-0">
                      {partner.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{partner.name}</p>
                      <p className="text-xs text-slate-400 font-semibold">{partner.role}</p>
                    </div>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Zoomed Image Modal */}
      {zoomedImage && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm" onClick={() => setZoomedImage(null)}>
          <button className="absolute top-6 right-6 text-white hover:text-gray-300 transition cursor-pointer" onClick={() => setZoomedImage(null)}>
            <X className="h-8 w-8" />
          </button>
          <img src={zoomedImage} alt="Zoomed" className="max-w-full max-h-[90vh] object-contain rounded-lg" onClick={e => e.stopPropagation()} />
        </div>
      )}

      {/* PDF Viewer Modal */}
      {viewingPdfUrl && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-black/90 backdrop-blur-sm">
          <div className="flex justify-end p-4">
            <button onClick={closePdfViewer} className="text-white hover:text-gray-300 transition cursor-pointer">
              <X className="h-8 w-8" />
            </button>
          </div>
          <div className="flex-grow p-4 md:p-8 pt-0 flex justify-center items-center">
            <iframe 
              src={viewingPdfUrl} 
              className="w-full h-full max-w-6xl rounded-lg bg-white shadow-2xl" 
              title="PDF Viewer" 
            />
          </div>
        </div>
      )}

      {/* Loading Modal */}
      {loadingPdf && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white p-4 rounded-xl flex items-center gap-3 shadow-xl">
            <div className="h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="font-semibold text-gray-700">Loading document...</span>
          </div>
        </div>
      )}
    </div>
  );
}
