"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function StatusUpdate({ applicationId, currentStatus }: { applicationId: string, currentStatus: string }) {
  const [status, setStatus] = useState(currentStatus);
  const [isUpdating, setIsUpdating] = useState(false);
  const router = useRouter();

  const handleUpdate = async (newStatus: string) => {
    setIsUpdating(true);
    try {
      const res = await fetch("/api/apply/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId, status: newStatus }),
      });

      if (res.ok) {
        setStatus(newStatus);
        router.refresh(); // Refresh the page to get the latest data
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-2 mt-4">
      <button 
        onClick={() => handleUpdate("Shortlisted")}
        disabled={isUpdating || status === "Shortlisted"}
        className={`px-3 py-1 text-xs font-bold rounded-md transition ${
          status === "Shortlisted" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-green-700"
        }`}
      >
        {isUpdating && status !== "Shortlisted" ? <Loader2 className="w-3 h-3 animate-spin" /> : "Shortlist"}
      </button>
      
      <button 
        onClick={() => handleUpdate("Interview Scheduled")}
        disabled={isUpdating || status === "Interview Scheduled"}
        className={`px-3 py-1 text-xs font-bold rounded-md transition ${
          status === "Interview Scheduled" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-600 hover:bg-purple-50 hover:text-purple-700"
        }`}
      >
        Interview
      </button>

      <button 
        onClick={() => handleUpdate("Rejected")}
        disabled={isUpdating || status === "Rejected"}
        className={`px-3 py-1 text-xs font-bold rounded-md transition ${
          status === "Rejected" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-700"
        }`}
      >
        Reject
      </button>
    </div>
  );
}