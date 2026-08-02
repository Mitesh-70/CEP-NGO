"use client";

import { useState, useEffect } from "react";
import {
  ImageIcon, FileText, MoreHorizontal, Pencil, Trash2, X, Plus, ChevronLeft, ChevronRight, Loader2
} from "lucide-react";
import type { GalleryPost, Activity } from "../_shared/types";
import { ngo, getCachedGallerySync } from "@/lib/api";
import { usePortal } from "../_shared/PortalContext";
import CustomDropdown from "@/components/CustomDropdown";

const getOptimizedUrl = (url: string, width?: number) => {
  if (!url || !url.includes("cloudinary.com/")) return url;
  const transforms = width ? `w_${width},q_auto,f_auto` : `q_auto,f_auto`;
  return url.replace("/upload/", `/upload/${transforms}/`);
};

export default function GalleryPage() {
  const cached = getCachedGallerySync();
  const initPosts = cached ? cached.map((d: any) => ({
    id: d.id,
    author: "",
    handle: "",
    date: new Date(d.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }),
    timestamp: new Date(d.createdAt).getTime(),
    text: d.caption,
    images: d.images,
    type: "photo" as const,
  })) : [];

  const [galleryPosts, setGalleryPosts] = useState<GalleryPost[]>(initPosts);
  const [newGalleryTitle, setNewGalleryTitle] = useState("");
  const [galleryFilter, setGalleryFilter] = useState<"all" | "photo">("all");
  const [gallerySort, setGallerySort] = useState<"newest" | "oldest">("newest");
  const [activePostMenuId, setActivePostMenuId] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [selectedImages, setSelectedImages] = useState<(File | string)[]>([]);
  const [selectedImageUrls, setSelectedImageUrls] = useState<string[]>([]);
  const [zoomedViewer, setZoomedViewer] = useState<{ images: string[], currentIndex: number, isStaged?: boolean } | null>(null);
  const [isLoading, setIsLoading] = useState(!cached);
  const [isPosting, setIsPosting] = useState(false);
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [postError, setPostError] = useState<string | null>(null);

  const { backgroundUploads, addBackgroundUpload, removeBackgroundUpload } = usePortal();

  useEffect(() => {
    if (!cached) {
      fetchGallery();
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!zoomedViewer) return;
      if (e.key === "ArrowLeft") {
        setZoomedViewer(prev => prev ? { ...prev, currentIndex: Math.max(0, prev.currentIndex - 1) } : null);
      } else if (e.key === "ArrowRight") {
        setZoomedViewer(prev => {
          if (!prev) return null;
          const len = prev.isStaged ? selectedImageUrls.length : prev.images.length;
          return { ...prev, currentIndex: Math.min(len - 1, prev.currentIndex + 1) };
        });
      } else if (e.key === "Escape") {
        setZoomedViewer(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [zoomedViewer, selectedImageUrls]);

  useEffect(() => {
    if (zoomedViewer) {
      const preloadImage = (index: number) => {
        const images = zoomedViewer.isStaged ? selectedImageUrls : zoomedViewer.images;
        if (index >= 0 && index < images.length) {
          const img = new Image();
          img.src = zoomedViewer.isStaged ? images[index] : getOptimizedUrl(images[index], 1920);
        }
      };
      preloadImage(zoomedViewer.currentIndex + 1);
      preloadImage(zoomedViewer.currentIndex - 1);
    }
  }, [zoomedViewer, selectedImageUrls]);

  const fetchGallery = async () => {
    try {
      setIsLoading(true);
      const data = await ngo.getMyGallery();
      const mapped = data.map((d: any) => ({
        id: d.id,
        author: "",
        handle: "",
        date: new Date(d.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }),
        timestamp: new Date(d.createdAt).getTime(),
        text: d.caption,
        images: d.images,
        type: "photo" as const,
      }));
      setGalleryPosts(mapped);
      
      // Preload high-res versions of the first 3 images of the newest post
      // so the lightbox opens instantly when the user clicks them
      if (mapped.length > 0 && mapped[0].images && mapped[0].images.length > 0) {
        mapped[0].images.slice(0, 3).forEach((img: string) => {
          const image = new Image();
          image.src = getOptimizedUrl(img, 1920);
        });
      }
    } catch (err) {
      console.error("Failed to fetch gallery:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGalleryTitle.trim()) return;
    setPostError(null);

    if (editingPostId) {
      const formData = new FormData();
      formData.append("caption", newGalleryTitle);
      
      // Separate existing Cloudinary URLs from new File objects
      const existingImages = selectedImages.filter(item => typeof item === "string");
      formData.append("existingImages", JSON.stringify(existingImages));
      
      selectedImages.forEach(item => {
        if (typeof item !== "string") {
          formData.append("images", item);
        }
      });

      const editId = editingPostId;
      setEditingPostId(null);
      setNewGalleryTitle("");
      setSelectedImages([]);
      setSelectedImageUrls([]);

      try {
        await ngo.updateGalleryPost(editId, formData);
        fetchGallery();
      } catch (err) {
        console.error("Failed to update post:", err);
        setPostError("Failed to update post. Please try again.");
      }
    } else {
      const formData = new FormData();
      formData.append("caption", newGalleryTitle);
      selectedImages.forEach((file) => {
        formData.append("images", file);
      });
      const count = selectedImages.length;
      const uploadId = Date.now().toString();
      const currentTitle = newGalleryTitle;
      const currentUrls = [...selectedImageUrls];
      const currentDate = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
      
      addBackgroundUpload({ id: uploadId, count, text: currentTitle, date: currentDate, localImages: currentUrls });

      setNewGalleryTitle("");
      setSelectedImages([]);
      setSelectedImageUrls([]);

      ngo.createGalleryPost(formData)
        .then(() => {
          fetchGallery();
        })
        .catch((err: any) => {
          console.error("Failed to post gallery:", err);
          setPostError(err?.message || "Failed to create post. Please try again.");
        })
        .finally(() => {
          removeBackgroundUpload(uploadId);
        });
    }
  };

  const [deleteModalPost, setDeleteModalPost] = useState<GalleryPost | null>(null);
  const [isDeletingPost, setIsDeletingPost] = useState(false);

  const confirmDeletePost = async () => {
    if (!deleteModalPost) return;
    setIsDeletingPost(true);
    setDeletingPostId(deleteModalPost.id);
    setActivePostMenuId(null);
    try {
      await ngo.deleteGalleryPost(deleteModalPost.id);
      setGalleryPosts(prev => prev.filter(post => post.id !== deleteModalPost.id));
      setDeleteModalPost(null);
    } catch (err) {
      console.error("Failed to delete post:", err);
      alert("Failed to delete post.");
    } finally {
      setDeletingPostId(null);
      setIsDeletingPost(false);
    }
  };

  const handleEditPost = (post: GalleryPost) => {
    setNewGalleryTitle(post.text);
    if (post.images) {
      setSelectedImages([...post.images]);
      setSelectedImageUrls([...post.images]);
    } else {
      setSelectedImages([]);
      setSelectedImageUrls([]);
    }
    setEditingPostId(post.id);
    setActivePostMenuId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePhotoSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      if (selectedImages.length + filesArray.length > 25) {
        alert("You can only upload a maximum of 25 images per post.");
        return;
      }
      const objectUrls = filesArray.map(file => URL.createObjectURL(file));
      
      setSelectedImages(prev => [...prev, ...filesArray]);
      setSelectedImageUrls(prev => [...prev, ...objectUrls]);
    }
  };

  const removeSelectedImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, idx) => idx !== index));
    setSelectedImageUrls(prev => {
      const newUrls = prev.filter((_, idx) => idx !== index);
      if (zoomedViewer?.isStaged) {
        if (newUrls.length === 0) {
          setZoomedViewer(null);
        } else {
          setZoomedViewer(zv => zv ? { ...zv, currentIndex: Math.min(zv.currentIndex, newUrls.length - 1) } : null);
        }
      }
      return newUrls;
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200 flex-grow relative">
      <style>{`
        @keyframes loading-dots {
          0% { content: "."; }
          33% { content: ".."; }
          66%, 100% { content: "..."; }
        }
        .animate-typing-dots::after {
          content: ".";
          animation: loading-dots 1.5s infinite steps(1);
          display: inline-block;
          width: 1em;
          text-align: left;
        }
      `}</style>
      <div>
        <h2 className="text-3xl font-extrabold text-gray-900">Gallery</h2>
        <p className="text-base text-gray-500 mt-1 font-semibold">
          Share your stories, achievements and impact with the community.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">

        <div className="flex items-center justify-between bg-white border border-slate-100 p-4 rounded-2xl shadow-xs">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase">Sort by:</span>
            <CustomDropdown
              value={gallerySort}
              onChange={(val) => setGallerySort(val as "newest" | "oldest")}
              options={[
                { label: "Newest First", value: "newest" },
                { label: "Oldest First", value: "oldest" }
              ]}
            />
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase">
            Showing {galleryPosts.filter(p => galleryFilter === "all" || p.type === galleryFilter).length} posts
          </span>
        </div>

        <div className="space-y-6">
          {backgroundUploads.map(upload => (
            <div key={upload.id} className="bg-white border border-slate-100 rounded-2xl p-5 md:p-6 shadow-xs relative opacity-70">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-slate-200 rounded-full animate-pulse" />
                  <div className="leading-snug">
                    <div className="h-3 w-24 bg-slate-200 rounded-full animate-pulse mb-2" />
                    <span className="text-xs text-gray-400 font-semibold">{upload.date}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-green-600 bg-green-50 px-3 py-1.5 rounded-full">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-xs font-bold">Uploading...</span>
                </div>
              </div>
              <p className="text-[15px] text-gray-800 leading-relaxed font-medium whitespace-pre-wrap">{upload.text}</p>
              
              <div className={`mt-4 ${upload.count === 1 ? "h-[300px]" : "grid grid-cols-3 gap-3 h-[200px]"}`}>
                {Array.from({ length: Math.min(upload.count, 3) }).map((_, idx) => (
                  <div key={idx} className={`rounded-xl border border-slate-100 bg-slate-200 animate-pulse relative overflow-hidden ${upload.count === 1 ? "col-span-3 w-full h-full" : "h-full"}`}>
                    {upload.localImages && upload.localImages[idx] ? (
                       <img src={upload.localImages[idx]} className="w-full h-full object-cover opacity-50" alt="Uploading thumbnail" />
                    ) : (
                       <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" />
                    )}
                    {idx === 2 && upload.count > 3 && (
                      <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                        <span className="text-white font-bold text-xl">+{upload.count - 3}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
          {isLoading ? (
            <div className="flex justify-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-700"></div>
            </div>
          ) : galleryPosts.length === 0 && backgroundUploads.length === 0 ? (
            <div className="flex flex-col items-center justify-center bg-white border border-slate-100 rounded-2xl p-10 text-center shadow-xs min-h-[400px]">
              <img 
                src="/images-website/gallery_empty_1.svg" 
                alt="No posts yet" 
                className="w-130 max-w-full h-auto mb-8 object-contain"
              />
              <h3 className="text-xl font-bold text-gray-900 mb-2 uppercase tracking-wide">No Posts Yet</h3>
              <p className="text-sm text-gray-500 font-medium max-w-sm">Create your first gallery post to share your impact stories and inspire others.</p>
            </div>
          ) : (
            [...galleryPosts]
              .filter(p => galleryFilter === "all" || p.type === galleryFilter)
              .sort((a, b) => (gallerySort === "newest" ? b.timestamp - a.timestamp : a.timestamp - b.timestamp))
              .map((post, postIndex) => (
                <div key={post.id} className="bg-white border border-slate-100 rounded-2xl p-5 md:p-6 shadow-xs relative overflow-hidden">
                  {deletingPostId === post.id && (
                    <div className="absolute inset-0 bg-white/70 backdrop-blur-sm z-50 flex items-center justify-center rounded-2xl">
                      <span className="text-red-600 font-bold text-lg flex items-center">
                        Deleting<span className="animate-typing-dots"></span>
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="leading-snug">
                        <div className="flex items-center">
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
                          <button onClick={() => { setDeleteModalPost(post); setActivePostMenuId(null); }} className="px-4 py-2 hover:bg-red-50 flex items-center gap-2 text-xs font-bold text-red-600 w-full text-left cursor-pointer">
                            <Trash2 className="h-3.5 w-3.5" /> Delete Post
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="text-[15px] text-gray-800 mt-4 leading-relaxed font-medium whitespace-pre-wrap">{post.text}</p>

                  {post.images && post.images.length > 0 && (
                    <div className={`mt-4 ${post.images.length === 1 ? "h-[300px]" : "grid grid-cols-3 gap-3 h-[200px]"}`}>
                      {post.images.slice(0, 3).map((img, idx) => (
                        <div key={idx} className={`rounded-xl overflow-hidden border border-slate-100 bg-slate-50 relative ${post.images.length === 1 ? "col-span-3 w-full h-full" : "h-full"}`}>
                          <img src={getOptimizedUrl(img, 600)} loading={postIndex === 0 ? "eager" : "lazy"} fetchPriority={postIndex === 0 ? "high" : "auto"} alt="Gallery asset" className="w-full h-full object-cover cursor-zoom-in hover:opacity-95 transition" onClick={() => setZoomedViewer({ images: post.images, currentIndex: idx })} />
                          {idx === 2 && post.images.length > 3 && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center cursor-pointer" onClick={() => setZoomedViewer({ images: post.images, currentIndex: 3 })}>
                              <span className="text-white font-bold text-xl">+{post.images.length - 3}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
          )}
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

            {selectedImageUrls.length > 0 && (
              <div className="grid grid-cols-3 gap-2 border border-slate-100 p-2 rounded-xl bg-slate-50/50">
                {selectedImageUrls.slice(0, 3).map((img, idx) => (
                  <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-slate-200">
                    <img src={img} className="w-full h-full object-cover cursor-zoom-in" onClick={() => setZoomedViewer({ images: selectedImageUrls, currentIndex: idx, isStaged: true })} />
                    <button type="button" onClick={() => removeSelectedImage(idx)} className="absolute top-1 right-1 h-5 w-5 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-md transition cursor-pointer z-10" title="Remove image">
                      <X className="h-3 w-3" />
                    </button>
                    {idx === 2 && selectedImageUrls.length > 3 && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center cursor-pointer pointer-events-auto" onClick={() => setZoomedViewer({ images: selectedImageUrls, currentIndex: 3, isStaged: true })}>
                        <span className="text-white font-bold text-lg">+{selectedImageUrls.length - 3}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <input type="file" id="gallery-photo-upload" accept="image/*" multiple className="hidden" onChange={handlePhotoSelected} />

            {postError && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs font-semibold text-red-700">
                <span className="shrink-0 mt-0.5">⚠</span>
                <span>{postError}</span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-slate-400">
                <button type="button" onClick={() => document.getElementById("gallery-photo-upload")?.click()} className="hover:text-green-700 p-1.5 rounded-lg hover:bg-slate-50 transition cursor-pointer" title="Add Photo">
                  <ImageIcon className="h-5.5 w-5.5" />
                </button>
                <button type="button" className="hover:text-green-700 p-1.5 rounded-lg hover:bg-slate-50 transition cursor-pointer" title="Add File">
                  <FileText className="h-5.5 w-5.5" />
                </button>
              </div>
              <button disabled={isPosting} type="submit" className="bg-[#15803D] hover:bg-[#116932] disabled:opacity-50 text-white font-semibold rounded-xl text-xs py-2.5 px-5 cursor-pointer flex items-center gap-1.5">
                {isPosting ? "Posting..." : editingPostId ? "Save Edit" : "Post"}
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
      </div>

      {zoomedViewer && (() => {
        const images = zoomedViewer.isStaged ? selectedImageUrls : zoomedViewer.images;
        if (images.length === 0) return null;
        const currentIndex = Math.min(zoomedViewer.currentIndex, images.length - 1);
        
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-in fade-in duration-200" onClick={() => setZoomedViewer(null)}>
            <div className="relative w-full max-w-5xl flex items-center justify-center pointer-events-none">
              <button 
                onClick={(e) => { e.stopPropagation(); setZoomedViewer(prev => prev ? { ...prev, currentIndex: Math.max(0, currentIndex - 1) } : null); }} 
                className={`absolute left-0 lg:-left-12 p-3 text-white bg-black/40 hover:bg-black/60 rounded-full transition cursor-pointer z-50 shadow-md pointer-events-auto ${currentIndex === 0 ? 'opacity-30 cursor-not-allowed' : 'opacity-100'}`}
                disabled={currentIndex === 0}
              >
                <ChevronLeft className="h-8 w-8" />
              </button>
              
              <div className="relative max-w-full max-h-[90vh] overflow-hidden pointer-events-auto" onClick={e => e.stopPropagation()}>
                <button onClick={() => setZoomedViewer(null)} className="absolute top-4 right-4 h-9 w-9 text-white bg-black/40 hover:bg-black/60 flex items-center justify-center rounded-full transition cursor-pointer z-50 shadow-md">
                  <X className="h-5 w-5" />
                </button>
                {zoomedViewer.isStaged && (
                  <button onClick={() => removeSelectedImage(currentIndex)} className="absolute top-4 left-4 h-9 px-3 gap-1.5 text-white bg-red-500/80 hover:bg-red-600 flex items-center justify-center rounded-full transition cursor-pointer z-50 shadow-md font-bold text-xs backdrop-blur-md">
                    <Trash2 className="h-4 w-4" /> Remove
                  </button>
                )}
                <img src={zoomedViewer.isStaged ? images[currentIndex] : getOptimizedUrl(images[currentIndex], 1920)} alt="Zoomed gallery asset" className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl border border-white/10" />
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 text-white text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-md">
                  {currentIndex + 1} / {images.length}
                </div>
              </div>

              <button 
                onClick={(e) => { e.stopPropagation(); setZoomedViewer(prev => prev ? { ...prev, currentIndex: Math.min(images.length - 1, currentIndex + 1) } : null); }} 
                className={`absolute right-0 lg:-right-12 p-3 text-white bg-black/40 hover:bg-black/60 rounded-full transition cursor-pointer z-50 shadow-md pointer-events-auto ${currentIndex === images.length - 1 ? 'opacity-30 cursor-not-allowed' : 'opacity-100'}`}
                disabled={currentIndex === images.length - 1}
              >
                <ChevronRight className="h-8 w-8" />
              </button>
            </div>
          </div>
        );
      })()}

      {/* Delete Post Confirmation Modal */}
      {deleteModalPost && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-red-600 mb-2">
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                <Trash2 className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Delete Gallery Post</h3>
                <p className="text-xs text-slate-500 font-medium">This action cannot be undone</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Are you sure you want to delete this gallery post? It will be permanently removed from your profile.
            </p>
            {deleteModalPost.text && (
              <p className="text-xs text-slate-500 italic mt-2 p-3 bg-slate-50 rounded-xl border border-slate-100 line-clamp-2">
                "{deleteModalPost.text}"
              </p>
            )}
            <div className="flex justify-end gap-3 mt-6">
              <button
                disabled={isDeletingPost}
                onClick={() => setDeleteModalPost(null)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-semibold cursor-pointer transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                disabled={isDeletingPost}
                onClick={confirmDeletePost}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold shadow-sm transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isDeletingPost ? "Deleting..." : "Delete Post"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}