"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { CheckCircle2, Eye, Send, AlertCircle } from "lucide-react";

export default function PostJobSection({ onDone }: { onDone?: () => void }) {
  const { data: session } = useSession();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    company: "", title: "", category: "Engineering", location: "",
    employmentType: "Full-time", workplace: "On-site",
    description: "", applyUrl: "", salary: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.company.trim()) newErrors.company = "Company Name is required.";
    if (!formData.title.trim()) newErrors.title = "Job Title is required.";
    if (!formData.location.trim()) newErrors.location = "Location is required.";
    if (!formData.description.trim()) newErrors.description = "Job Description is required.";
    if (!formData.applyUrl.trim()) newErrors.applyUrl = "Application details are required.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) { setIsPreview(false); return; }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/post-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, userEmail: session?.user?.email }),
      });
      if (res.ok) setIsSubmitted(true);
      else {
        const d = await res.json();
        setErrors({ form: d.error || "Failed to submit. Please try again." });
      }
    } catch {
      setErrors({ form: "Network error. Please check your connection." });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="bg-white p-10 rounded-2xl border border-gray-200 shadow-sm text-center max-w-lg mx-auto">
        <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Vacancy Received!</h2>
        <p className="text-gray-600 mb-6">Your job has been received and is awaiting review.</p>
        <button onClick={onDone} className="bg-blue-600 text-white font-bold py-3 px-6 rounded-xl hover:bg-blue-700 transition">
          View My Job Listings
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Post a Job</h2>
        <p className="text-gray-500 mt-1">Post your vacancy for free and reach candidates worldwide.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 md:p-8">
        {errors.form && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6 flex items-center gap-3">
            <AlertCircle className="w-5 h-5" />
            <p className="text-sm font-medium">{errors.form}</p>
          </div>
        )}

        {!isPreview ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Company Name <span className="text-red-500">*</span></label>
                <input name="company" value={formData.company} onChange={handleChange} className={`w-full px-4 py-3 border rounded-xl outline-none ${errors.company ? "border-red-500" : "focus:ring-2 focus:ring-blue-500"}`} placeholder="e.g. Safaricom" />
                {errors.company && <p className="text-red-500 text-xs mt-1">{errors.company}</p>}
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Job Title <span className="text-red-500">*</span></label>
                <input name="title" value={formData.title} onChange={handleChange} className={`w-full px-4 py-3 border rounded-xl outline-none ${errors.title ? "border-red-500" : "focus:ring-2 focus:ring-blue-500"}`} placeholder="e.g. Software Engineer" />
                {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Category</label>
                <select name="category" value={formData.category} onChange={handleChange} className="w-full px-4 py-3 border rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500">
                  <option>Engineering</option><option>Marketing</option><option>Sales</option>
                  <option>Customer Service</option><option>Operations</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Employment Type</label>
                <select name="employmentType" value={formData.employmentType} onChange={handleChange} className="w-full px-4 py-3 border rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500">
                  <option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Workplace</label>
                <select name="workplace" value={formData.workplace} onChange={handleChange} className="w-full px-4 py-3 border rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500">
                  <option>On-site</option><option>Remote</option><option>Hybrid</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Location <span className="text-red-500">*</span></label>
                <input name="location" value={formData.location} onChange={handleChange} className={`w-full px-4 py-3 border rounded-xl outline-none ${errors.location ? "border-red-500" : "focus:ring-2 focus:ring-blue-500"}`} placeholder="e.g. Nairobi, Kenya" />
                {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Salary (Optional)</label>
                <input name="salary" value={formData.salary} onChange={handleChange} className="w-full px-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" placeholder="e.g. KES 80,000 - 120,000" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Job Description <span className="text-red-500">*</span></label>
              <textarea name="description" value={formData.description} onChange={handleChange} rows={6} className={`w-full px-4 py-3 border rounded-xl outline-none ${errors.description ? "border-red-500" : "focus:ring-2 focus:ring-blue-500"}`} placeholder="Describe the role, responsibilities, and requirements..."></textarea>
              {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">How should candidates apply? <span className="text-red-500">*</span></label>
              <input name="applyUrl" value={formData.applyUrl} onChange={handleChange} className={`w-full px-4 py-3 border rounded-xl outline-none ${errors.applyUrl ? "border-red-500" : "focus:ring-2 focus:ring-blue-500"}`} placeholder="e.g. https://company.com/apply, hr@company.com, or +254 700 000 000" />
              {errors.applyUrl && <p className="text-red-500 text-xs mt-1">{errors.applyUrl}</p>}
            </div>

            <button onClick={() => setIsPreview(validateForm())} className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition flex items-center justify-center gap-2">
              <Eye className="w-5 h-5" /> Preview Job Post
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
              <p className="text-sm text-blue-800 font-medium text-center">This is a preview. Review your details before final submission.</p>
            </div>

            <div className="border border-gray-200 rounded-2xl p-6 bg-white">
              <h2 className="text-2xl font-bold text-gray-900">{formData.title}</h2>
              <p className="text-lg text-gray-600 mb-4">{formData.company}</p>
              <div className="flex flex-wrap gap-2 mb-6">
                <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">{formData.workplace}</span>
                <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">{formData.employmentType}</span>
                <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">{formData.category}</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Description</h3>
              <p className="text-gray-700 whitespace-pre-line mb-4">{formData.description}</p>
              {formData.salary && <p className="text-green-700 font-bold">Salary: {formData.salary}</p>}
              <p className="text-sm text-gray-500">Location: {formData.location}</p>
              <p className="text-sm text-gray-500 mt-2">Apply via: {formData.applyUrl}</p>
            </div>

            <div className="flex gap-4">
              <button onClick={() => setIsPreview(false)} className="flex-1 bg-gray-100 text-gray-700 font-bold py-4 rounded-xl hover:bg-gray-200">Edit Details</button>
              <button onClick={handleSubmit} disabled={isSubmitting} className="flex-1 bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition flex items-center justify-center gap-2 disabled:bg-blue-400">
                {isSubmitting ? "Submitting..." : <><Send className="w-5 h-5" /> Submit for Review</>}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
