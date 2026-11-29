"use client";

import { useState } from "react";
import { MessageCircle, Share2, Link2, Check, Briefcase } from "lucide-react";

export default function JobShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const text = `${title} — KaziSpot`;

  function copy() {
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* WhatsApp */}
      <a href={`https://wa.me/?text=${encodeURIComponent(text + " " + url)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 bg-[#25D366] text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:opacity-90">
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

      {/* X (Twitter) */}
      <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 bg-slate-900 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:opacity-90">
        <Share2 className="w-4 h-4" /> X
      </a>

      {/* Copy Link */}
      <button onClick={copy} className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-700 text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-gray-200">
        {copied ? <Check className="w-4 h-4 text-green-600" /> : <Link2 className="w-4 h-4" />}
        {copied ? "Copied" : "Copy Link"}
      </button>
    </div>
  );
}