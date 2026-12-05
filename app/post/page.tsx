"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Zap, ShieldCheck, Mail, Target, Eye, Send, AlertCircle } from "lucide-react";

export default function PostJob() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    company: "",
    title: "",
    category: "Engineering",
    location: "",
    employmentType: "Full-time",
    workplace: "On-site",
    description: "",
    applyUrl: "",
    salary: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear the error for this field when the user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  // Validate form before Preview or Submit
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.company.trim()) newErrors.company = "Company Name is required.";
    if (!formData.title.trim()) newErrors.title = "Job Title is required.";
    if (!formData.location.trim()) newErrors.location = "Location is required.";
    if (!formData.description.trim()) newErrors.description = "Job Description is required.";
    
    if (!formData.applyUrl.trim()) {
      newErrors.applyUrl = "Application URL or Email is required.";
    } else {
      // Basic URL/Email format check
      const isEmail = formData.applyUrl.includes("@");
      const isUrl = formData.applyUrl.startsWith("http");
      if (!isEmail && !isUrl) {
        newErrors.applyUrl = "Please enter a valid URL (http...) or email address.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePreview = () => {
    if (validateForm()) {
      setIsPreview(true);
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      setIsPreview(false); // Go back to form if there are errors
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/post-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      
      if (res.ok) {
        setIsSubmitted(true);
      } else {
        const errorData = await res.json();
        setErrors({ form: errorData.error || "Failed to submit. Please try again." });
      }
    } catch (error) {
      setErrors({ form: "Network error. Please check your connection." });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <main className="min-h-screen bg-slate-50 py-12 px-4 flex items-center justify-center">
        <div className="bg-white p-12 rounded-3xl border border-gray-200 shadow-xl max-w-lg text-center">
          <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Vacancy Received!</h2>
          <p className="text-gray-600 mb-8">
            Thank you for submitting your vacancy. Your job has been received and is awaiting review by the KaziSpot team. We will notify you once it is live.
          </p>
          <Link href="/" className="bg-slate-900 text-white font-bold py-3 px-8 rounded-xl hover:bg-slate-800 transition">
            Return to Homepage
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <Link href="/" className="text-blue-600 hover:underline mb-6 inline-flex items-center gap-2 font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to jobs
        </Link>

        <div className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden">
          <div className="bg-slate-900 p-8 text-center text-white">
            <h1 className="text-3xl font-extrabold mb-2">Post a Job for Free</h1>
            <p className="text-slate-300">
              Post your job for free on KaziSpot and connect with potential candidates worldwide.
            </p>
          </div>

          <div className="p-8 md:p-12">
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
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                      Company Name <span className="text-red-500">*</span>
                    </label>
                    <input 
                      name="company" 
                      value={formData.company} 
                      onChange={handleChange} 
                      className={`w-full px-4 py-3 border rounded-xl outline-none ${errors.company ? "border-red-500 focus:ring-red-200" : "focus:ring-blue-500"}`} 
                      placeholder="e.g. Safaricom" 
                    />
                    {errors.company && <p className="text-red-500 text-xs mt-1">{errors.company}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                      Job Title <span className="text-red-500">*</span>
                    </label>
                    <input 
                      name="title" 
                      value={formData.title} 
                      onChange={handleChange} 
                      className={`w-full px-4 py-3 border rounded-xl outline-none ${errors.title ? "border-red-500 focus:ring-red-200" : "focus:ring-blue-500"}`} 
                      placeholder="e.g. Software Engineer" 
                    />
                    {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Category <span className="text-red-500">*</span></label>
                    <select name="category" value={formData.category} onChange={handleChange} className="w-full px-4 py-3 border rounded-xl bg-white">
                      <option>Engineering</option>
                      <option>Marketing</option>
                      <option>Sales</option>
                      <option>Customer Service</option>
                      <option>Operations</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Employment Type <span className="text-red-500">*</span></label>
                    <select name="employmentType" value={formData.employmentType} onChange={handleChange} className="w-full px-4 py-3 border rounded-xl bg-white">
                      <option>Full-time</option>
                      <option>Part-time</option>
                      <option>Contract</option>
                      <option>Internship</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Workplace <span className="text-red-500">*</span></label>
                    <select name="workplace" value={formData.workplace} onChange={handleChange} className="w-full px-4 py-3 border rounded-xl bg-white">
                      <option>On-site</option>
                      <option>Remote</option>
                      <option>Hybrid</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                      Location <span className="text-red-500">*</span>
                    </label>
                    <input 
                      name="location" 
                      value={formData.location} 
                      onChange={handleChange} 
                      className={`w-full px-4 py-3 border rounded-xl outline-none ${errors.location ? "border-red-500 focus:ring-red-200" : "focus:ring-blue-500"}`} 
                      placeholder="e.g. Nairobi, Kenya" 
                    />
                    {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Salary (Optional)</label>
                    <input name="salary" value={formData.salary} onChange={handleChange} className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" placeholder="e.g. KES 80,000 - 120,000" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">
                    Job Description <span className="text-red-500">*</span>
                  </label>
                  <textarea 
                    name="description" 
                    value={formData.description} 
                    onChange={handleChange} 
                    rows={6} 
                    className={`w-full px-4 py-3 border rounded-xl outline-none ${errors.description ? "border-red-500 focus:ring-red-200" : "focus:ring-blue-500"}`} 
                    placeholder="Describe the role, responsibilities, and requirements..."
                  ></textarea>
                  {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">
                    Application URL or Email <span className="text-red-500">*</span>
                  </label>
                  <input 
                    name="applyUrl" 
                    value={formData.applyUrl} 
                    onChange={handleChange} 
                    className={`w-full px-4 py-3 border rounded-xl outline-none ${errors.applyUrl ? "border-red-500 focus:ring-red-200" : "focus:ring-blue-500"}`} 
                    placeholder="https://company.com/apply or hr@company.com" 
                  />
                  {errors.applyUrl && <p className="text-red-500 text-xs mt-1">{errors.applyUrl}</p>}
                </div>

                <button onClick={handlePreview} className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition flex items-center justify-center gap-2 mt-4">
                  <Eye className="w-5 h-5" /> Preview Job Post
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 mb-6">
                  <p className="text-sm text-blue-800 font-medium text-center">
                    This is a preview. Review your details before final submission.
                  </p>
                </div>

                <div className="border border-gray-200 rounded-2xl p-6 bg-white">
                  <h2 className="text-2xl font-bold text-gray-900">{formData.title}</h2>
                  <p className="text-lg text-gray-600 mb-4">{formData.company}</p>
                  
                  <div className="flex flex-wrap gap-2 mb-6">
                    <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">{formData.workplace}</span>
                    <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">{formData.employmentType}</span>
                    <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">{formData.category}</span>
                  </div>

                  <div className="mb-6">
                    <h3 className="font-bold text-gray-900 mb-2">Description</h3>
                    <p className="text-gray-700 whitespace-pre-line">{formData.description}</p>
                  </div>

                  {formData.salary && (
                    <p className="text-green-700 font-bold mb-2">Salary: {formData.salary}</p>
                  )}
                  <p className="text-sm text-gray-500">Location: {formData.location}</p>
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setIsPreview(false)} className="flex-1 bg-gray-100 text-gray-700 font-bold py-4 rounded-xl hover:bg-gray-200">
                    Edit Details
                  </button>
                  <button onClick={handleSubmit} disabled={isSubmitting} className="flex-1 bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition flex items-center justify-center gap-2 disabled:bg-blue-400">
                    {isSubmitting ? "Submitting..." : <><Send className="w-5 h-5" /> Submit for Review</>}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}