"use client";

import { useState } from "react";
import { X, CheckCircle2, AlertCircle } from "lucide-react";

export default function ApplyModal({ 
  isOpen, 
  onClose, 
  jobId, 
  jobTitle, 
  company,
  userEmail
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  jobId: string; 
  jobTitle: string; 
  company: string; 
  userEmail: string | null;
}) {
  const [coverLetter, setCoverLetter] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleApply = async () => {
    setIsSubmitting(true);
    setError("");

    if (!userEmail) {
      setError("Please log in to apply.");
      setIsSubmitting(false);
      return;
    }
    
    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId, coverLetter, userEmail }), // Pass the email!
      });

      const data = await res.json();

      if (res.ok) {
        setIsSuccess(true);
      } else {
        setError(data.error || "Something went wrong");
      }
    } catch (error) {
      setError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-900">
          <X className="w-6 h-6" />
        </button>

        {isSuccess ? (
          <div className="text-center py-8">
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Application Sent!</h2>
            <p className="text-gray-600 mb-6">We have forwarded your details to {company}.</p>
            <button onClick={onClose} className="bg-slate-900 text-white font-bold py-3 px-8 rounded-xl hover:bg-slate-800">
              Close
            </button>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Apply for {jobTitle}</h2>
            <p className="text-sm text-gray-500 mb-6">at {company}</p>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 flex items-center gap-2 text-sm">
                <AlertCircle className="w-4 h-4" /> {error}
              </div>
            )}

            <label className="block text-sm font-bold text-gray-700 mb-1">Cover Letter (Optional)</label>
            <textarea
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              rows={6}
              placeholder="Tell the employer why you are a great fit..."
              className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none mb-6"
            />

            <button
              onClick={handleApply}
              disabled={isSubmitting}
              className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition disabled:bg-blue-400"
            >
              {isSubmitting ? "Submitting..." : "Submit Application"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}