"use client";

import { useState } from "react";
import { Share2, MessageCircle, Copy, Check, X } from "lucide-react";
import { buildJobCaption, jobUrl, safeEncode } from "@/lib/jobPoster";

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.5 1.49-3.89 3.77-3.89 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.9h-2.34V22c4.78-.79 8.44-4.94 8.44-9.94z" />
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.62 0 4.29 2.39 4.29 5.49v6.25zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z" />
    </svg>
  );
}

export type JobShareProps = {
  id: string;
  title: string;
  company?: string | null;
  location?: string | null;
  salary?: string | null;
  expiresAt?: string | Date | null;
};

export default function JobShareButton({ job }: { job: JobShareProps }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<"caption" | "link" | null>(null);

  const caption = buildJobCaption(job);
  const url = jobUrl(job.id);
  const company = (job.company || "").trim() || "Confidential Employer";

  async function nativeShare() {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${job.title} — ${company}`,
          text: caption,
          url,
        });
      } else {
        setOpen(true);
      }
    } catch {
      // user cancelled the share sheet
    }
  }

  async function copy(kind: "caption" | "link") {
    const text = kind === "caption" ? caption : url;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      alert("Copy failed — please copy manually.");
    }
  }

  const wa = `https://wa.me/?text=${safeEncode(caption)}`;
  const fb = `https://www.facebook.com/sharer/sharer.php?u=${safeEncode(url)}`;
  const lk = `https://www.linkedin.com/sharing/share-offsite/?url=${safeEncode(url)}`;

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={nativeShare}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
      >
        <Share2 className="w-4 h-4" /> Share Job
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-11 z-50 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-800">Share this job</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-slate-400 hover:text-slate-600"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-3 space-y-2">
              <a
                target="_blank"
                rel="noopener noreferrer"
                href={wa}
                className="flex items-center gap-2 rounded-lg bg-emerald-500 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-600"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
              <a
                target="_blank"
                rel="noopener noreferrer"
                href={fb}
                className="flex items-center gap-2 rounded-lg bg-blue-700 px-3 py-2 text-sm font-medium text-white hover:bg-blue-800"
              >
                <FacebookIcon className="w-4 h-4" /> Facebook
              </a>
              <a
                target="_blank"
                rel="noopener noreferrer"
                href={lk}
                className="flex items-center gap-2 rounded-lg bg-sky-700 px-3 py-2 text-sm font-medium text-white hover:bg-sky-800"
              >
                <LinkedinIcon className="w-4 h-4" /> LinkedIn
              </a>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => copy("caption")}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800"
              >
                {copied === "caption" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied === "caption" ? "Copied caption" : "Copy caption"}
              </button>
              <button
                type="button"
                onClick={() => copy("link")}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200"
              >
                {copied === "link" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied === "link" ? "Copied link" : "Copy link"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
