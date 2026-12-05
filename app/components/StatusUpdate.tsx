"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

export default function StatusUpdate({ 
  applicationId, 
  currentStatus, 
  userEmail 
}: { 
  applicationId: string; 
  currentStatus: string; 
  userEmail: string; 
}) {
  const [status, setStatus] = useState(currentStatus);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdate = async (newStatus: string) => {
    setIsUpdating(true);
    try {
      const res = await fetch("/api/apply/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId, status: newStatus, userEmail }),
      });

      if (res.ok) {
        setStatus(newStatus);
        window.location.reload(); 
      } else {
        const err = await res.json();
        alert(err.error || "Failed to update status");
      }
    } catch (error) {
      console.error("Update failed:", error);
      alert("Network error. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-2 mt-4 md:mt-0">
      <button 
        onClick={() => handleUpdate("Shortlisted")}
        disabled={isUpdating || status === "Shortlisted"}
        className={`px-3 py-1.5 text-xs font-bold rounded-md transition flex items-center gap-1 ${
          status === "Shortlisted" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-green-700"
        }`}
      >
        {isUpdating && status !== "Shortlisted" ? <Loader2 className="w-3 h-3 animate-spin" /> : "Shortlist"}
      </button>
      
      <button 
        onClick={() => handleUpdate("Interview Scheduled")}
        disabled={isUpdating || status === "Interview Scheduled"}
        className={`px-3 py-1.5 text-xs font-bold rounded-md transition flex items-center gap-1 ${
          status === "Interview Scheduled" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-600 hover:bg-purple-50 hover:text-purple-700"
        }`}
      >
        Interview
      </button>

      <button 
        onClick={() => handleUpdate("Rejected")}
        disabled={isUpdating || status === "Rejected"}
        className={`px-3 py-1.5 text-xs font-bold rounded-md transition flex items-center gap-1 ${
          status === "Rejected" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-700"
        }`}
      >
        Reject
      </button>
    </div>
  );
}