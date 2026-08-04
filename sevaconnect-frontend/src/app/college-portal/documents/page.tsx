"use client";

import { useState, useEffect } from "react";
import { Folder, Upload, Loader2, Eye, Download } from "lucide-react";
import { documentApi, getCachedDocumentsSync } from "@/lib/api";

export default function DocumentsPage() {
  const cached = getCachedDocumentsSync();
  const [documents, setDocuments] = useState<any[]>(cached || []);
  const [loading, setLoading] = useState(!cached);
  const [uploading, setUploading] = useState(false);

  const fetchDocuments = async () => {
    try {
      const docs = await documentApi.getMyDocuments();
      setDocuments(docs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!cached) fetchDocuments();
  }, []);

  const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploading(true);
      try {
        await documentApi.upload(file);
        fetchDocuments();
      } catch (err) {
        console.error(err);
        alert('Failed to upload document');
      } finally {
        setUploading(false);
      }
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-150 flex-grow">
      <h3 className="text-xl font-bold text-gray-900">Uploaded Verification Documents</h3>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[400px]">
            <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
          </div>
        ) : documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center bg-white border border-slate-100 rounded-2xl p-13 text-center shadow-xs min-h-[400px]">
            <img 
              src="/images-website/empty_documents.svg" 
              alt="No documents yet" 
              className="w-90 max-w-full h-auto mb-7 object-contain"
            />
            <h3 className="text-xl font-bold text-gray-900 mb-2 uppercase tracking-wide">No Documents Uploaded</h3>
            <p className="text-sm text-gray-500 font-medium max-w-sm">Upload your verification documents such as Registration Certificate, Trust Deed, or PAN Card to get started.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl bg-white shadow-xs overflow-hidden">
            {documents.map(doc => (
              <div key={doc.id} className="p-4 flex items-center justify-between hover:bg-slate-50/50 transition">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
                    <Folder className="h-5.5 w-5.5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-base">{doc.name}</h4>
                    <p className="text-sm text-gray-400 mt-0.5 font-semibold">{new Date(doc.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm font-bold px-2 py-0.5 rounded-md border ${
                    doc.verificationStatus === 'ACTIVE' ? 'text-emerald-700 bg-emerald-50 border-emerald-100' :
                    doc.verificationStatus === 'SUSPENDED' ? 'text-red-700 bg-red-50 border-red-100' :
                    'text-amber-700 bg-amber-50 border-amber-100'
                  }`}>
                    {doc.verificationStatus.replace('_VERIFICATION', ' VERIFICATION')}
                  </span>
                  
                  <div className="flex items-center border-l border-slate-100 pl-3 gap-1">
                    <button
                      onClick={async () => {
                        try {
                          const res = await documentApi.getDocumentViewUrl(doc.id, false);
                          window.open(res.url, '_blank');
                        } catch (err) {
                          console.error(err);
                          alert('Failed to preview document');
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Preview"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          const res = await documentApi.getDocumentViewUrl(doc.id, true);
                          window.location.assign(res.url);
                        } catch (err) {
                          console.error(err);
                          alert('Failed to download document');
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                      title="Download"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="lg:col-span-4 bg-white border border-slate-100 rounded-2xl p-6 shadow-xs h-fit space-y-4">
        <h4 className="font-bold text-sm text-gray-900">Upload Document</h4>
        <div
          onClick={() => !uploading && document.getElementById("document-upload-input")?.click()}
          className={`border border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-center transition cursor-pointer ${uploading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-slate-50/40'}`}
        >
          <input type="file" id="document-upload-input" accept=".pdf,.doc,.docx" onChange={handleDocumentUpload} className="hidden" disabled={uploading} />
          {uploading ? (
            <Loader2 className="h-9 w-9 text-amber-500 animate-spin mb-2" />
          ) : (
            <Upload className="h-9 w-9 text-gray-400 mb-2" />
          )}
          <p className="text-sm font-bold text-gray-700">{uploading ? 'Uploading...' : 'Click to upload document'}</p>
          <p className="text-xs text-gray-400 mt-1 font-semibold">Supports PDF, DOC, DOCX up to 10MB</p>
        </div>
      </div>
    </div>
    </div>
  );
}