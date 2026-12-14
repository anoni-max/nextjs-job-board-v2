"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  MessageCircle,
  Copy,
  Check,
  Upload,
  ImageIcon,
} from "lucide-react";
import {
  buildPosterSvg,
  buildJobCaption,
  jobUrl,
  companyDisplay,
  formatDeadline,
  POSTER_FORMATS,
  POSTER_BACKGROUNDS,
  safeEncode,
} from "@/lib/jobPoster";
import type { PosterFormatKey, PosterBackground } from "@/lib/jobPoster";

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

function splitList(raw?: string | null, max = 3): string[] {
  if (!raw) return [];
  return raw
    .split(/\n|;|,|\|/)
    .map((s) => s.replace(/^[-•*>\s]+/, "").trim())
    .filter(Boolean)
    .slice(0, max);
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "job";
}

function svgToPng(svg: string, width: number, height: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("no ctx");
        ctx.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/png"));
      } catch (e) {
        URL.revokeObjectURL(url);
        reject(e);
      }
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}

export default function PosterStudio({ id }: { id: string }) {
  const [job, setJob] = useState<any | null>(null);
  const [error, setError] = useState("");
  const [format, setFormat] = useState<PosterFormatKey>("portrait");
  const [background, setBackground] = useState<PosterBackground>("light");
  const [heading, setHeading] = useState("NEW JOB ALERT");
  const [bgImage, setBgImage] = useState<string | null>(null);
  const [logo, setLogo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState<"caption" | "link" | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`/api/admin/marketing/${id}`);
        const j = await r.json();
        if (!r.ok) {
          setError(j.error || "Failed to load job");
          return;
        }
        setJob(j.job);
      } catch {
        setError("Network error");
      }
    })();
  }, [id]);

  const svg = useMemo(() => {
    if (!job) return "";
    try {
      return buildPosterSvg(
        {
          company: companyDisplay(job.company),
          title: job.title,
          location: job.location,
          salary: job.salary,
          category: job.category,
          employmentType: job.employmentType,
          qualifications: splitList(job.qualifications),
          skills: splitList(job.skills),
          deadline: formatDeadline(job.expiresAt),
          url: job.url,
          logo: logo || undefined,
        },
        format,
        { background, backgroundImage: bgImage || undefined, heading }
      );
    } catch (e) {
      console.error("buildPosterSvg failed:", e);
      return "";
    }
  }, [job, format, background, bgImage, logo, heading]);

  const svgUri = `data:image/svg+xml;utf8,${safeEncode(svg)}`;
  const caption = job ? buildJobCaption(job) : "";
  const link = job ? jobUrl(job.id) : "";

  function onFile(setter: (s: string) => void) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (!f) return;
      if (f.size > 2 * 1024 * 1024) {
        alert("Image too large (max 2 MB)");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => setter(String(reader.result as string));
      reader.readAsDataURL(f);
    };
  }

  async function downloadPng() {
    if (!job || !svg) return;
    setBusy(true);
    try {
      const size = POSTER_FORMATS[format];
      const png = await svgToPng(svg, size.width, size.height);
      const a = document.createElement("a");
      a.href = png;
      a.download = `kazi-${slugify(job.title)}-${format}.png`;
      a.click();
    } catch {
      alert("Could not generate PNG in this browser. Try another browser or screenshot the preview.");
    } finally {
      setBusy(false);
    }
  }

  async function copy(kind: "caption" | "link") {
    const text = kind === "caption" ? caption : link;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      alert("Copy failed — please copy manually.");
    }
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center">
        <p className="text-red-600 font-semibold">{error}</p>
        <Link href="/admin/marketing" className="text-sm text-blue-600 hover:underline mt-4 inline-block">
          ← Back to posters
        </Link>
      </div>
    );
  }

  if (!job) {
    return <div className="p-8 text-slate-500">Loading job…</div>;
  }

  const shareUrl = link;
  const wa = `https://wa.me/?text=${safeEncode(caption)}`;
  const fb = `https://www.facebook.com/sharer/sharer.php?u=${safeEncode(shareUrl)}`;
  const lk = `https://www.linkedin.com/sharing/share-offsite/?url=${safeEncode(shareUrl)}`;

  const inputCls = "w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/admin/marketing" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600">
          <ArrowLeft className="w-4 h-4" /> All posters
        </Link>
        <span className="text-xs text-slate-400">{companyDisplay(job.company)}</span>
      </div>

      <div className="grid lg:grid-cols-[340px_1fr] gap-6 items-start">
        {/* Controls */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-500">Poster size</label>
            <select className={inputCls} value={format} onChange={(e) => setFormat(e.target.value as PosterFormatKey)}>
              {Object.entries(POSTER_FORMATS).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500">Background</label>
            <select className={inputCls} value={background} onChange={(e) => setBackground(e.target.value as PosterBackground)}>
              {POSTER_BACKGROUNDS.map((b) => (
                <option key={b.key} value={b.key}>{b.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500">Heading</label>
            <input className={inputCls} value={heading} onChange={(e) => setHeading(e.target.value)} maxLength={20} />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500">Background image (optional)</label>
            <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-500 hover:bg-slate-50">
              <ImageIcon className="w-4 h-4" /> Upload image
              <input type="file" accept="image/*" className="hidden" onChange={onFile(setBgImage)} />
            </label>
            {bgImage && (
              <button onClick={() => setBgImage(null)} className="mt-1 text-xs text-red-600 underline">
                Remove background image
              </button>
            )}
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500">Company logo (optional)</label>
            <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-500 hover:bg-slate-50">
              <Upload className="w-4 h-4" /> Upload logo
              <input type="file" accept="image/*" className="hidden" onChange={onFile(setLogo)} />
            </label>
            {logo && (
              <button onClick={() => setLogo(null)} className="mt-1 text-xs text-red-600 underline">
                Remove logo
              </button>
            )}
          </div>

          <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
            The employer name is always the most visible element. If it&apos;s blank, the poster shows
            &quot;Confidential Employer&quot; — never KaziSpot.
          </p>
        </div>

        {/* Preview + actions */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="flex justify-center rounded-xl bg-slate-100 p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={svgUri}
              alt={`${companyDisplay(job.company)} — ${job.title} poster preview`}
              className="max-w-full rounded-lg shadow-md"
              style={{ maxHeight: "72vh", width: "auto", height: "auto" }}
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              onClick={downloadPng}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Download className="w-4 h-4" /> {busy ? "Generating…" : "Download PNG"}
            </button>
            <a target="_blank" rel="noopener noreferrer" href={wa}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600">
              <MessageCircle className="w-4 h-4" /> WhatsApp
            </a>
            <a target="_blank" rel="noopener noreferrer" href={fb}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">
              <FacebookIcon className="w-4 h-4" /> Facebook
            </a>
            <a target="_blank" rel="noopener noreferrer" href={lk}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800">
              <LinkedinIcon className="w-4 h-4" /> LinkedIn
            </a>
          </div>

          <div className="mt-5">
            <label className="text-xs font-medium text-slate-500">Share caption</label>
            <textarea readOnly value={caption} rows={7}
              className="mt-1 w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-700 bg-slate-50" />
            <div className="mt-2 flex flex-wrap gap-2">
              <button onClick={() => copy("caption")}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white">
                {copied === "caption" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied === "caption" ? "Copied" : "Copy caption"}
              </button>
              <button onClick={() => copy("link")}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700">
                {copied === "link" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied === "link" ? "Copied" : "Copy link"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
