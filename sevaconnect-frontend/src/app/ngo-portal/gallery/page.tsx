"use client";

import { useState } from "react";
import {
  ImageIcon, FileText, MoreHorizontal, Pencil, Trash2, X, Plus,
} from "lucide-react";
import type { GalleryPost, Activity } from "../_shared/types";

export default function GalleryPage() {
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
  const [activities, setActivities] = useState<Activity[]>([]);

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGalleryTitle.trim()) return;

    if (editingPostId) {
      setGalleryPosts(prev =>
        prev.map(p => p.id === editingPostId ? { ...p, text: newGalleryTitle, images: selectedImages } : p)
      );
      setEditingPostId(null);
    } else {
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-200 flex-grow">
      <div className="lg:col-span-8 space-y-6">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900">Gallery</h2>
          <p className="text-base text-gray-500 mt-1 font-semibold">
            Share your stories, achievements and impact with the community.
          </p>
        </div>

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

        <div className="space-y-6">
          {[...galleryPosts]
            .filter(p => galleryFilter === "all" || p.type === galleryFilter)
            .sort((a, b) => (gallerySort === "newest" ? b.timestamp - a.timestamp : a.timestamp - b.timestamp))
            .map(post => (
              <div key={post.id} className="bg-white border border-slate-100 rounded-2xl p-5 md:p-6 shadow-xs relative">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-green-50 border border-green-200 flex items-center justify-center text-[#15803D] font-extrabold text-sm shrink-0">
                      GE
                    </div>
                    <div className="leading-snug">
                      <div className="flex items-center">
                        <span className="font-bold text-gray-900 text-base">{post.author}</span>
                        <span className="text-sm text-gray-400 font-semibold ml-2">{post.handle}</span>
                        <span className="text-gray-300 mx-2 text-xs font-bold">•</span>
                        <span className="text-sm text-gray-400 font-semibold">{post.date}</span>
                      </div>
                    </div>
                  </div>

                  <div className="relative">
                    <button
                      onClick={() => setActivePostMenuId(activePostMenuId === post.id ? null : post.id)}
                      className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-slate-50 transition cursor-pointer"
                    >
                      <MoreHorizontal className="h-5 w-5" />
                    </button>

                    {activePostMenuId === post.id && (
                      <div className="absolute right-0 mt-1 w-36 bg-white border border-slate-100 rounded-xl shadow-lg py-1.5 z-40">
                        <button onClick={() => handleEditPost(post)} className="px-4 py-2 hover:bg-slate-50 flex items-center gap-2 text-xs font-semibold text-gray-700 w-full text-left cursor-pointer">
                          <Pencil className="h-3.5 w-3.5" /> Edit Post
                        </button>
                        <button onClick={() => handleDeletePost(post.id)} className="px-4 py-2 hover:bg-red-50 flex items-center gap-2 text-xs font-bold text-red-600 w-full text-left cursor-pointer">
                          <Trash2 className="h-3.5 w-3.5" /> Delete Post
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-[15px] text-gray-800 mt-4 leading-relaxed font-medium">{post.text}</p>

                {post.images && post.images.length > 0 && (
                  <div className={`mt-4 ${post.images.length === 1 ? "h-[300px]" : "grid grid-cols-3 gap-3 h-[200px]"}`}>
                    {post.images.map((img, idx) => (
                      <div key={idx} className={`rounded-xl overflow-hidden border border-slate-100 bg-slate-50 relative ${post.images.length === 1 ? "w-full h-full" : "h-full"}`}>
                        <img src={img} alt="Gallery asset" className="w-full h-full object-cover cursor-zoom-in hover:opacity-95 transition" onClick={() => setZoomedImage(img)} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
        </div>
      </div>

      <div className="lg:col-span-4 space-y-6">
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

            {selectedImages.length > 0 && (
              <div className="grid grid-cols-3 gap-2 border border-slate-100 p-2 rounded-xl bg-slate-50/50">
                {selectedImages.map((img, idx) => (
                  <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-slate-200">
                    <img src={img} className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removeSelectedImage(idx)} className="absolute top-1 right-1 h-5 w-5 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-md transition cursor-pointer" title="Remove image">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <input type="file" id="gallery-photo-upload" accept="image/*" multiple className="hidden" onChange={handlePhotoSelected} />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-slate-400">
                <button type="button" onClick={() => document.getElementById("gallery-photo-upload")?.click()} className="hover:text-green-700 p-1.5 rounded-lg hover:bg-slate-50 transition cursor-pointer" title="Add Photo">
                  <ImageIcon className="h-5.5 w-5.5" />
                </button>
                <button type="button" className="hover:text-green-700 p-1.5 rounded-lg hover:bg-slate-50 transition cursor-pointer" title="Add File">
                  <FileText className="h-5.5 w-5.5" />
                </button>
              </div>
              <button type="submit" className="bg-[#15803D] hover:bg-[#116932] text-white font-semibold rounded-xl text-xs py-2.5 px-5 cursor-pointer flex items-center gap-1.5">
                {editingPostId ? "Save Edit" : "Post"}
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs">
          <h3 className="font-bold text-gray-900 text-sm mb-4">Filters</h3>
          <div className="flex flex-col gap-1">
            <button
              onClick={() => setGalleryFilter("all")}
              className={`w-full text-left py-2.5 px-4 rounded-xl text-sm font-semibold transition ${galleryFilter === "all" ? "bg-[#eaf5eb] text-[#15803D]" : "text-gray-600 hover:bg-slate-50 cursor-pointer"}`}
            >
              All Posts
            </button>
            <button
              onClick={() => setGalleryFilter("photo")}
              className={`w-full text-left py-2.5 px-4 rounded-xl text-sm font-semibold transition ${galleryFilter === "photo" ? "bg-[#eaf5eb] text-[#15803D]" : "text-gray-600 hover:bg-slate-50 cursor-pointer"}`}
            >
              Photos
            </button>
          </div>
        </div>

        <div className="bg-[#f4faf4] border border-green-100/50 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="z-10">
            <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-700 border border-green-100">
              <Plus className="h-5.5 w-5.5 rotate-45 text-green-700" />
            </div>
            <h4 className="font-bold text-gray-900 text-sm leading-snug mt-3">Share your impact stories and inspire others!</h4>
            <p className="text-xs text-gray-400 mt-2 font-semibold leading-relaxed">Your posts help build trust and encourage more collaborations.</p>
          </div>
          <div className="self-end mt-4 text-green-700/10 h-16 w-16 select-none pointer-events-none">
            <svg className="w-full h-full" viewBox="0 0 100 100" fill="currentColor">
              <path d="M50,90 C50,90 20,60 20,40 C20,20 50,10 50,10 C50,10 80,20 80,40 C80,60 50,90 50,90 Z" />
            </svg>
          </div>
        </div>
      </div>

      {zoomedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-in fade-in duration-200" onClick={() => setZoomedImage(null)}>
          <div className="relative max-w-5xl max-h-[90vh] overflow-hidden" onClick={e => e.stopPropagation()}>
            <button onClick={() => setZoomedImage(null)} className="absolute top-4 right-4 h-9 w-9 text-white bg-black/40 hover:bg-black/60 flex items-center justify-center rounded-full transition cursor-pointer z-50 shadow-md">
              <X className="h-5 w-5" />
            </button>
            <img src={zoomedImage} alt="Zoomed gallery asset" className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl border border-white/10" />
          </div>
        </div>
      )}
    </div>
  );
}