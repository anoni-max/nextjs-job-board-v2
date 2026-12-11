"use client";

import { useState, useRef, useEffect } from "react";
import { Share2, MessageCircle, Copy, Check, Link2, Smartphone } from "lucide-react";

type ShareMenuProps = {
  url: string;
  title: string;
  content?: string; // full details to include in the shared message / copied text
};

export default function ShareMenu({ url, title, content }: ShareMenuProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://www.kazispot.com";

  const fullUrl = url
    ? url.startsWith("http")
      ? url
      : `${origin}${url.startsWith("/") ? url : `/${url}`}`
    : origin;

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const details = content?.trim();
  const shareText = details ? `${title}\n\n${details}` : title;

  const encUrl = encodeURIComponent(fullUrl);
  const encText = encodeURIComponent(shareText);
  const canNativeShare =
    typeof navigator !== "undefined" && typeof (navigator as any).share === "function";

  async function copyAll() {
    const textToCopy = `${shareText}\n${fullUrl}`;
    try {
      await navigator.clipboard.writeText(textToCopy);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = textToCopy;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  async function nativeShare() {
    try {
      await (navigator as any).share({ title, text: shareText, url: fullUrl });
    } catch {
      /* user cancelled */
    }
    setOpen(false);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
        aria-label="Share"
      >
        <Share2 className="w-3.5 h-3.5" /> Share
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-30 p-1.5 text-left">
          <a
            href={`https://wa.me/?text=${encText}%20${encUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
          >
            <MessageCircle className="w-4 h-4 text-green-600" /> WhatsApp
          </a>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encUrl}&quote=${encText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
          >
            <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">f</span> Facebook
          </a>
          <a
            href={`https://twitter.com/intent/tweet?text=${encText}&url=${encUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
          >
            <span className="w-4 h-4 text-black font-bold flex items-center justify-center">𝕏</span> X (Twitter)
          </a>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}&summary=${encText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
          >
            <span className="w-4 h-4 rounded bg-blue-700 text-white text-[10px] font-bold flex items-center justify-center">in</span> LinkedIn
          </a>
          <button
            onClick={copyAll}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md text-left"
          >
            {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4 text-gray-500" />}
            {copied ? "Copied details!" : "Copy details"}
          </button>
          {canNativeShare && (
            <button
              onClick={nativeShare}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md text-left"
            >
              <Smartphone className="w-4 h-4 text-gray-500" /> More options…
            </button>
          )}
        </div>
      )}
    </div>
  );
}
