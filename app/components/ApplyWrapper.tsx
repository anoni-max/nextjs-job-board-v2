"use client";

import { useState } from "react";
import ApplyModal from "./ApplyModal";
import { ExternalLink } from "lucide-react";

export default function ApplyWrapper({ 
  jobId, 
  jobTitle, 
  company, 
  employerId, 
  applyUrl 
}: { 
  jobId: string; 
  jobTitle: string; 
  company: string; 
  employerId: string | null; 
  applyUrl: string | null;
}) {
  const [isOpen, setIsOpen] = useState(false);

  // If the employer has an account on KaziSpot, show the Modal
  if (employerId) {
    return (
      <>
        <button 
          onClick={() => setIsOpen(true)} 
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
        >
          Apply via KaziSpot
        </button>
        <ApplyModal 
          isOpen={isOpen} 
          onClose={() => setIsOpen(false)} 
          jobId={jobId} 
          jobTitle={jobTitle} 
          company={company} 
        />
      </>
    );
  }

  // If it's an external/scraped job, send them to the external URL
  return (
    <a 
      href={applyUrl || "#"} 
      target="_blank" 
      rel="noopener noreferrer"
      className="bg-slate-900 text-white px-6 py-3 rounded-lg font-medium hover:bg-slate-800 transition inline-flex items-center gap-2"
    >
      Apply on Company Site <ExternalLink className="w-4 h-4" />
    </a>
  );
}