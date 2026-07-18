"use client";

import { useState } from "react";
import Image from "next/image";
import { Mail, Phone, MapPin, Clock, Send } from "lucide-react";
import { publicApi } from "@/lib/api";

export default function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(null);
    setError(null);
    try {
      await publicApi.submitContact({ name, email, subject, message });
      setSuccess("Your message has been sent successfully!");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err: any) {
      setError(err?.message || "Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-20 bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center md:text-left mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
            Contact Us
          </h2>
          <p className="text-slate-500 text-sm md:text-base max-w-2xl leading-relaxed">
            We&apos;d love to hear from you! Reach out to us for any queries, support or collaboration opportunities.
          </p>
        </div>

        {/* Outer Card Wrapper */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-100/80 overflow-hidden">
          
          {/* Column 1: Contact Info (4/12 width) */}
          <div className="lg:col-span-4 p-8 md:p-12 bg-slate-50/50 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-100">
            <div className="space-y-8">
              <div>
                <span className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider bg-[#E8F5E9] px-2.5 py-1 rounded-full">
                  Get in Touch
                </span>
                <p className="text-xs text-slate-400 mt-3 font-medium">
                  We usually respond within a few hours.
                </p>
              </div>

              <div className="space-y-6">
                {/* Email */}
                <div className="flex items-start gap-4 group">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-600 flex-shrink-0 group-hover:border-[#E8F5E9] group-hover:bg-[#E8F5E9]/30 transition-all duration-300">
                    <Mail className="w-4 h-4 text-[#2E7D32]" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email</h4>
                    <p className="text-sm font-semibold text-slate-700 hover:text-[#2E7D32] transition-colors">
                      support@sevasaarthi.org
                    </p>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start gap-4 group">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-600 flex-shrink-0 group-hover:border-[#E8F5E9] group-hover:bg-[#E8F5E9]/30 transition-all duration-300">
                    <Phone className="w-4 h-4 text-[#2E7D32]" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Phone</h4>
                    <p className="text-sm font-semibold text-slate-700">+91 98765 43210</p>
                  </div>
                </div>

                {/* Address */}
                <div className="flex items-start gap-4 group">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-600 flex-shrink-0 group-hover:border-[#E8F5E9] group-hover:bg-[#E8F5E9]/30 transition-all duration-300">
                    <MapPin className="w-4 h-4 text-[#2E7D32]" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Address</h4>
                    <p className="text-sm font-semibold text-slate-700 leading-relaxed">
                      123 Green Street, Kothrud,<br />
                      Pune, Maharashtra - 411038
                    </p>
                  </div>
                </div>

                {/* Working Hours */}
                <div className="flex items-start gap-4 group">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-600 flex-shrink-0 group-hover:border-[#E8F5E9] group-hover:bg-[#E8F5E9]/30 transition-all duration-300">
                    <Clock className="w-4 h-4 text-[#2E7D32]" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Working Hours</h4>
                    <p className="text-sm font-semibold text-slate-700">Mon - Sat: 9:00 AM - 6:00 PM</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Form (5/12 width) */}
          <form onSubmit={handleSubmit} className="lg:col-span-5 p-8 md:p-12 flex flex-col gap-6 bg-white justify-between">
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#2E7D32] focus:ring-4 focus:ring-emerald-500/5 transition-all text-slate-800 bg-white placeholder-slate-400"
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Your Email
                </label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#2E7D32] focus:ring-4 focus:ring-emerald-500/5 transition-all text-slate-800 bg-white placeholder-slate-400"
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Subject
                </label>
                <input
                  type="text"
                  placeholder="Enter message subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#2E7D32] focus:ring-4 focus:ring-emerald-500/5 transition-all text-slate-800 bg-white placeholder-slate-400"
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Your Message
                </label>
                <textarea
                  placeholder="Tell us what you'd like to discuss..."
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full text-sm py-3 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#2E7D32] focus:ring-4 focus:ring-emerald-500/5 transition-all resize-none text-slate-800 bg-white placeholder-slate-400"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            {success && (
              <div className="p-3 bg-green-50 border border-green-100 rounded-xl text-xs text-green-700 font-medium">
                {success}
              </div>
            )}
            {error && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-600 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-[#2E7D32] hover:bg-[#256428] active:scale-[0.98] text-white font-semibold rounded-xl transition-all shadow-sm hover:shadow-md hover:shadow-emerald-900/10 flex items-center justify-center gap-2 mt-4 disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? "Sending..." : "Send Message"}
              <Send className="w-4 h-4" />
            </button>
          </form>

          {/* Column 3: Photograph Image (3/12 width) */}
          <div className="lg:col-span-3 relative min-h-[300px] lg:min-h-full w-full overflow-hidden group">
            <Image
              src="/hands_stacked.jpg"
              alt="Hands stacked in cooperation"
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700"
            />
            {/* Soft overlay gradient to blend in */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/30 via-transparent to-transparent pointer-events-none" />
          </div>

        </div>
      </div>
    </section>
  );
}