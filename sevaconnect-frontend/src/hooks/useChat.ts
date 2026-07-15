"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { getChatSocket } from "@/lib/chatSocket";

export interface ChatMessage {
  id: string;
  senderId: string;
  sender: { id: string; email: string; role: string };
  content: string;
  createdAt: string;
  readAt?: string | null;
}

export function useChat(roomId: string, accessToken: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const roomIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!roomId || !accessToken) return;

    const socket = getChatSocket(accessToken);

    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    // Join room using roomId
    socket.emit("joinRoom", { roomId }, (res: { roomId: string; history: ChatMessage[] }) => {
      roomIdRef.current = res.roomId;
      setMessages(res.history);
    });

    socket.on("newMessage", (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("userTyping", ({ userId }: { userId: string }) => {
      setTypingUsers((prev) => (prev.includes(userId) ? prev : [...prev, userId]));
      setTimeout(() => {
        setTypingUsers((prev) => prev.filter((id) => id !== userId));
      }, 3000);
    });

    socket.on("messageRead", ({ messageId, readAt }: { messageId: string; readAt: string }) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, readAt } : m)),
      );
    });

    if (socket.connected) {
      setIsConnected(true);
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("newMessage");
      socket.off("userTyping");
      socket.off("messageRead");
    };
  }, [roomId, accessToken]);

  const sendMessage = useCallback(
    (content: string) => {
      if (!roomIdRef.current) return;
      const socket = getChatSocket(accessToken);
      socket.emit("sendMessage", { roomId: roomIdRef.current, content });
    },
    [accessToken],
  );

  const sendTyping = useCallback(() => {
    if (!roomIdRef.current) return;
    const socket = getChatSocket(accessToken);
    socket.emit("typing", { roomId: roomIdRef.current });
  }, [accessToken]);

  const markRead = useCallback(
    (messageId: string) => {
      const socket = getChatSocket(accessToken);
      socket.emit("markRead", { messageId });
    },
    [accessToken],
  );

  return { messages, isConnected, typingUsers, sendMessage, sendTyping, markRead };
}
