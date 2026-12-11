"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  ChevronLeft, ChevronRight, Bookmark, ListChecks, FileText, Sparkles,
  Briefcase, Inbox, Users, LayoutDashboard, Target, TrendingUp, ArrowRight,
} from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import SmartCTA from "./SmartCTA";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  bookmark: Bookmark,
  list: ListChecks,
  file: FileText,
  sparkles: Sparkles,
  briefcase: Briefcase,
  inbox: Inbox,
  users: Users,
  layout: LayoutDashboard,
  target: Target,
  trending: TrendingUp,
};

const ACCENTS: Record<string, { iconBg: string; iconText: string; buttonBg: string; buttonHover: string }> = {
  blue:    { iconBg: "bg-blue-100",    iconText: "text-blue-600",    buttonBg: "bg-blue-600",    buttonHover: "hover:bg-blue-700" },
  emerald: { iconBg: "bg-emerald-100", iconText: "text-emerald-600", buttonBg: "bg-emerald-600", buttonHover: "hover:bg-emerald-700" },
  purple:  { iconBg: "bg-purple-100",  iconText: "text-purple-600",  buttonBg: "bg-purple-600",  buttonHover: "hover:bg-purple-700" },
  amber:   { iconBg: "bg-amber-100",   iconText: "text-amber-600",   buttonBg: "bg-amber-500",   buttonHover: "hover:bg-amber-600" },
  rose:    { iconBg: "bg-rose-100",    iconText: "text-rose-600",    buttonBg: "bg-rose-600",    buttonHover: "hover:bg-rose-700" },
  slate:   { iconBg: "bg-slate-200",   iconText: "text-slate-700",   buttonBg: "bg-slate-800",   buttonHover: "hover:bg-slate-900" },
};

export default function JobAds() {
  const [items, setItems] = useState<any[]>([]);
  const [hovered, setHovered] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ down: false, moved: false, startX: 0, startScroll: 0 });

  useEffect(() => {
    fetch("/api/job-ads?placement=homepage")
      .then((r) => r.json())
      .then((d) => setItems(d.ads || []))
      .catch(() => {});
  }, []);

  const scrollBy = useCallback((dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector("[data-card]");
    const width = card ? (card as HTMLElement).offsetWidth + 16 : 300;
    track.scrollBy({ left: dir * width, behavior: "smooth" });
  }, []);

  function onPointerDown(e: React.PointerEvent) {
    const track = trackRef.current;
    if (!track) return;
    dragRef.current = { down: true, moved: false, startX: e.clientX, startScroll: track.scrollLeft };
  }
  function onPointerMove(e: React.PointerEvent) {
    const track = trackRef.current;
    if (!track || !dragRef.current.down) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 4) dragRef.current.moved = true;
    track.scrollLeft = dragRef.current.startScroll - dx;
  }
  function endDrag() {
    dragRef.current.down = false;
  }
  function suppressClick(e: React.MouseEvent) {
    if (dragRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragRef.current.moved = false;
    }
  }

  useEffect(() => {
    if (items.length <= 1 || hovered) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const id = setInterval(() => {
      const track = trackRef.current;
      if (!track) return;
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (track.scrollLeft >= maxScroll - 5) {
        track.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        scrollBy(1);
      }
    }, 30000);

    return () => clearInterval(id);
  }, [items.length, hovered, scrollBy]);

  if (items.length === 0) return null;

  return (
    <section className="max-w-6xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-extrabold text-gray-900 mb-4">Featured Opportunities</h2>

      <div className="relative" onMouseEnter={() => setHovered(true)} onMouseLeave={() => { setHovered(false); endDrag(); }}>
        {items.length > 1 && (
          <>
            <button onClick={() => scrollBy(-1)} aria-label="Previous" className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 border border-gray-200 rounded-full p-2 shadow hover:bg-white">
              <ChevronLeft className="w-5 h-5 text-gray-700" />
            </button>
            <button onClick={() => scrollBy(1)} aria-label="Next" className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 border border-gray-200 rounded-full p-2 shadow hover:bg-white">
              <ChevronRight className="w-5 h-5 text-gray-700" />
            </button>
          </>
        )}

        <div
          ref={trackRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          onClickCapture={suppressClick}
          className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory scrollbar-hide pb-2 cursor-grab select-none"
        >
          {items.map((item) =>
            item.type === "promo" ? <PromoCard key={item.id} item={item} /> : <AdCard key={item.id} item={item} />
          )}
        </div>
      </div>
    </section>
  );
}

function PromoCard({ item }: { item: any }) {
  const accent = ACCENTS[item.accent || "blue"] || ACCENTS.blue;
  const HeaderIcon = ICONS[item.icon || "sparkles"] || Sparkles;
  const benefits = Array.isArray(item.benefits) ? item.benefits : [];
  const href = item.applyUrl || "/register";

  const targetRole = href.toUpperCase().includes("EMPLOYER") ? "EMPLOYER" : "SEEKER";
  const buttonCls = `block w-full text-center font-bold py-2.5 px-4 rounded-lg text-sm text-white ${accent.buttonBg} ${accent.buttonHover} transition inline-flex items-center justify-center gap-2`;

  return (
    <div data-card className="snap-start shrink-0 w-[85%] sm:w-[60%] md:w-[45%] lg:w-[31%] bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm flex flex-col">
      <div className="p-5">
        <div className={`w-11 h-11 rounded-lg ${accent.iconBg} flex items-center justify-center mb-3`}>
          <HeaderIcon className={`w-6 h-6 ${accent.iconText}`} />
        </div>
        <h3 className="font-extrabold text-gray-900 text-lg leading-snug">{item.title || "Untitled"}</h3>
        {item.description && <p className="text-gray-500 text-sm mt-1">{item.description}</p>}

        {benefits.length > 0 && (
          <ul className="mt-4 space-y-2.5">
            {benefits.map((b: any, i: number) => {
              const Icon = ICONS[b.icon] || Sparkles;
              return (
                <li key={i} className="flex items-start gap-2">
                  <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${accent.iconText}`} />
                  <div>
                    <p className="font-bold text-gray-900 text-xs">{b.title}</p>
                    {b.desc && <p className="text-gray-500 text-[11px] leading-snug">{b.desc}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="p-5 pt-0 mt-auto">
        <SmartCTA
          href={href}
          label={item.buttonLabel || "Create Free Account"}
          className={buttonCls}
          role={targetRole as "EMPLOYER" | "SEEKER"}
          onNavigate={() => trackEvent("register_cta_click", { role: targetRole })}
        />
      </div>
    </div>
  );
}

function AdCard({ item }: { item: any }) {
  const showApply = Boolean(item.applyUrl);
  return (
    <div data-card className="snap-start shrink-0 w-[85%] sm:w-[60%] md:w-[45%] lg:w-[31%] relative bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
      {showApply ? (
        <a href={item.applyUrl} target="_blank" rel="noopener noreferrer" className="block">
          {item.imageData && <img src={item.imageData} alt={item.title || item.caption || "Advertisement"} className="w-full h-auto bg-slate-50" loading="lazy" />}
          <span className="absolute top-2 right-2 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded shadow">APPLY</span>
        </a>
      ) : (
        item.imageData && <img src={item.imageData} alt={item.title || item.caption || "Advertisement"} className="w-full h-auto bg-slate-50" loading="lazy" />
      )}
      {(item.title || item.caption) && <p className="px-3 py-2 text-sm text-gray-600">{item.title || item.caption}</p>}
    </div>
  );
}
