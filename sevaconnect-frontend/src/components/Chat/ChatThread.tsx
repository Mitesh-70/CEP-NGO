import React from 'react';
import { ChatMessage } from '../../hooks/useChat';

export default function ChatThread({ messages, currentUserId }: { messages: ChatMessage[], currentUserId: string }) {
  return (
    <div className="flex-1 overflow-y-auto p-4 bg-gray-50 flex flex-col space-y-4">
      {messages.map((msg) => {
        const isMe = msg.senderId === currentUserId;
        return (
          <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs md:max-w-md p-3 rounded-xl shadow-sm ${isMe ? 'bg-indigo-100 text-black border border-indigo-200 rounded-br-none' : 'bg-white text-black border border-gray-200 rounded-bl-none'}`}>
              <p className="text-sm font-medium">{msg.content}</p>
              <span className={`text-[10px] mt-1 block ${isMe ? 'text-indigo-600' : 'text-gray-500'}`}>
                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
