"use client";

import { useState } from "react";
import { Folder, Upload } from "lucide-react";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState([
    { id: "doc-1", name: "Registration Certificate.pdf", size: "2.4 MB", status: "Verified" },
    { id: "doc-2", name: "Trust Deed.pdf", size: "4.8 MB", status: "Verified" },
    { id: "doc-3", name: "NOC Certificate.pdf", size: "1.2 MB", status: "Verified" },
    { id: "doc-4", name: "PAN Card Copy.pdf", size: "850 KB", status: "Verified" },
    { id: "doc-5", name: "FCRA Certificate.pdf", size: "3.1 MB", status: "Verified" }
  ]);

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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-150">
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

      <div className="lg:col-span-4 bg-white border border-slate-100 rounded-2xl p-6 shadow-xs h-fit space-y-4">
        <h4 className="font-bold text-sm text-gray-900">Upload Document</h4>
        <div
          onClick={() => document.getElementById("document-upload-input")?.click()}
          className="border border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:bg-slate-50/40 transition cursor-pointer"
        >
          <input type="file" id="document-upload-input" accept=".pdf,.doc,.docx" onChange={handleDocumentUpload} className="hidden" />
          <Upload className="h-9 w-9 text-gray-400 mb-2" />
          <p className="text-sm font-bold text-gray-700">Click to upload document</p>
          <p className="text-xs text-gray-400 mt-1 font-semibold">Supports PDF, DOC, DOCX up to 10MB</p>
        </div>
      </div>
    </div>
  );
}