"use client";

import { useState } from "react";
import { MessageCircle, Share2, Link2, Check, Briefcase } from "lucide-react";

export default function JobShareButtons({ url, job }: { url: string; job: any }) {
  const [copied, setCopied] = useState(false);

  // Format the date (e.g., 28 Dec 2026)
  const deadline = job.expiresAt 
    ? new Date(job.expiresAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "Open";

  // 🪄 THE MAGIC TEMPLATE (Matches your screenshot exactly)
  const shareText = `🚨 NEW JOB ALERT — KaziSpot

${job.title}
${job.company}

📍 ${job.location || "Kenya"}
💰 ${job.salary || "Competitive Salary"}
💼 Featured Opportunity
⏳ Deadline: ${deadline}

🔗 Apply now: ${url}

➡️ Join our WhatsApp Channel for daily alerts: https://whatsapp.com/channel/0029Vb9lSsOFSAt5o20KvL1Q
➡️ Join our Telegram: https://t.me/kazispot

Your Work Awaits.
#KaziSpot #JobsInKenya #Hiring #NowHiring`;

  function copyText() {
    navigator.clipboard.writeText(shareText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* WhatsApp */}
      <a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 bg-[#25D366] text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:opacity-90">
        <MessageCircle className="w-4 h-4" /> WhatsApp
      </a>

      {/* Facebook */}
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 bg-[#1877F2] text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:opacity-90">
        <Share2 className="w-4 h-4" /> Facebook
      </a>

      {/* LinkedIn */}
      <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 bg-[#0A66C2] text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:opacity-90">
        <Briefcase className="w-4 h-4" /> LinkedIn
      </a>

      {/* X (Twitter) - We only pass the text here to avoid duplicate links */}
      <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 bg-slate-900 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:opacity-90">
        <Share2 className="w-4 h-4" /> X
      </a>

      {/* Copy Text (So you can paste it anywhere) */}
      <button onClick={copyText} className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-700 text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-gray-200">
        {copied ? <Check className="w-4 h-4 text-green-600" /> : <Link2 className="w-4 h-4" />}
        {copied ? "Text Copied!" : "Copy Post Text"}
      </button>
    </div>
  );
}