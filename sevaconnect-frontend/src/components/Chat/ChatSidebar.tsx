import React, { useState } from 'react';
import { MessageCircle, Search, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export type Conversation = {
  roomId: string;
  targetId: string; // Peer organization ID (Ngo.id or College.id)
  name: string;
  lastMessage?: string;
  unreadCount?: number;
};

export default function ChatSidebar({
  conversations,
  activeRoomId,
  onSelect,
  onStartChat,
}: {
  conversations: Conversation[];
  activeRoomId: string | null;
  onSelect: (roomId: string) => void;
  onStartChat: (targetId: string) => void;
}) {
  const [isSearching, setIsSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setQuery(q);
    if (q.length > 2) {
      try {
        const data = await apiFetch<any[]>(`/chat/search?q=${encodeURIComponent(q)}`);
        if (Array.isArray(data)) {
          setSearchResults(data);
        } else {
          setSearchResults([]);
        }
      } catch (err) {
        console.error('Search failed', err);
        setSearchResults([]);
      }
    } else {
      setSearchResults([]);
    }
  };

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-full">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <MessageCircle className="text-indigo-600 w-6 h-6" />
            <h2 className="text-lg font-semibold text-gray-900 font-sans">Messages</h2>
          </div>
          <button 
            onClick={() => setIsSearching(!isSearching)}
            className="text-gray-500 hover:text-indigo-600"
          >
            {isSearching ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>
        </div>

        {isSearching && (
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={handleSearch}
              placeholder="Search NGOs/Colleges..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-sm text-black"
            />
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {isSearching && query.length > 2 ? (
          <div>
            <div className="px-4 py-2 text-xs font-semibold text-gray-600 uppercase tracking-wider">Search Results</div>
            {searchResults.length === 0 ? (
              <div className="p-4 text-center text-sm text-gray-500">No results found.</div>
            ) : (
              searchResults.map((res) => (
                <button
                  key={res.id}
                  onClick={() => {
                    onStartChat(res.id);
                    setIsSearching(false);
                    setQuery('');
                  }}
                  className="w-full text-left p-4 border-b border-gray-100 hover:bg-indigo-50 transition-colors flex flex-col"
                >
                  <span className="text-sm font-medium text-black font-sans">{res.name}</span>
                  <span className="text-xs text-gray-600 mt-1 font-sans">{res.domainCategory || res.affiliatedUniversity || ''}</span>
                </button>
              ))
            )}
          </div>
        ) : (
          conversations.length === 0 ? (
            <div className="p-4 text-center text-sm text-gray-600 font-sans">No active conversations. Click the search icon to start a chat.</div>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.roomId}
                onClick={() => onSelect(conv.roomId)}
                className={`w-full text-left p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors flex items-start space-x-3 ${
                  activeRoomId === conv.roomId ? 'bg-indigo-50 border-l-4 border-l-indigo-600' : ''
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold flex-shrink-0 font-sans">
                  {conv.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <h3 className="text-sm font-medium text-black truncate font-sans">{conv.name}</h3>
                  </div>
                  <p className="text-xs text-gray-700 truncate font-sans">{conv.lastMessage || 'No messages yet'}</p>
                </div>
                {!!conv.unreadCount && (
                  <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center text-white text-[10px] font-bold">
                    {conv.unreadCount}
                  </div>
                )}
              </button>
            ))
          )
        )}
      </div>
    </div>
  );
}
