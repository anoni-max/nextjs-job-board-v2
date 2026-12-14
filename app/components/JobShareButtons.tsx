"use client";

import { useState } from "react";
import {
  Share2,
  MessageCircle,
  Facebook,
  Linkedin,
  Copy,
  Check,
  X,
} from "lucide-react";
import { buildJobCaption, jobUrl } from "@/lib/jobPoster";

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

  const wa = `https://wa.me/?text=${encodeURIComponent(caption)}`;
  const fb = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  const lk = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;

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
                <Facebook className="w-4 h-4" /> Facebook
              </a>
              <a
                target="_blank"
                rel="noopener noreferrer"
                href={lk}
                className="flex items-center gap-2 rounded-lg bg-sky-700 px-3 py-2 text-sm font-medium text-white hover:bg-sky-800"
              >
                <Linkedin className="w-4 h-4" /> LinkedIn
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
