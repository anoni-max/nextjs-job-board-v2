"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Briefcase,
  ClipboardList,
  Users,
  Layers,
  Megaphone,
  Image as ImageIcon,
  Sparkles,
  Quote,
  PenSquare,
  FilePlus2,
  Wand2,
  Tags,
  FileText,
  MessageSquare,
  BarChart3,
  Settings,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";

type Item = { href: string; label: string; icon: any };
type Group = { title: string; items: Item[] };

const GROUPS: Group[] = [
  {
    title: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Recruitment",
    items: [
      { href: "/admin/jobs/new", label: "Post a Job", icon: Briefcase },
      { href: "/admin/jobs", label: "Manage Jobs", icon: ClipboardList },
      { href: "/admin/talent", label: "Talent Pool", icon: Users },
      { href: "/admin/duplicates", label: "Duplicate Jobs", icon: Layers },
    ],
  },
  {
    title: "Marketing",
    items: [
      { href: "/admin/marketing", label: "Marketing Studio", icon: Megaphone },
      { href: "/admin/job-ads", label: "Job Ads", icon: ImageIcon },
      { href: "/admin/promos", label: "Promo Cards", icon: Sparkles },
      { href: "/admin/quotes", label: "Quote Studio", icon: Quote },
    ],
  },
  {
    title: "Content Management",
    items: [
      { href: "/admin/blog", label: "Blog Dashboard", icon: PenSquare },
      { href: "/admin/blog/new", label: "Create Article", icon: FilePlus2 },
      { href: "/admin/blog/new?ai=1", label: "AI Article Generator", icon: Wand2 },
      { href: "/admin/blog/categories", label: "Categories & Tags", icon: Tags },
    ],
  },
  {
    title: "Customer Services",
    items: [
      { href: "/admin/cv-revamp", label: "CV Revamp", icon: FileText },
      { href: "/admin/feedback", label: "Feedback", icon: MessageSquare },
    ],
  },
  {
    title: "System",
    items: [
      { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(href + "/") || pathname.startsWith(href + "?");
  };

  const crumbs = pathname
    .split("/")
    .filter(Boolean)
    .slice(1)
    .map((seg) => seg.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()));

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex h-16 items-center gap-2 px-5 border-b border-slate-100">
        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
          <ShieldCheck className="w-4.5 h-4.5 text-white" />
        </div>
        <div className="leading-tight">
          <p className="font-extrabold text-slate-900">KaziSpot</p>
          <p className="text-[11px] text-slate-400 -mt-0.5">Admin Centre</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {GROUPS.map((g) => (
          <div key={g.title}>
            <p className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {g.title}
            </p>
            <div className="space-y-0.5">
              {g.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href + item.label}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <item.icon className={`w-4.5 h-4.5 ${active ? "text-blue-600" : "text-slate-400"}`} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-100">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-50"
        >
          <ExternalLink className="w-4 h-4" /> View live site
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-30">{sidebar}</aside>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="fixed inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85%] shadow-xl">
            {sidebar}
          </div>
        </div>
      )}

      {/* Main column */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
          <button
            onClick={() => setOpen(true)}
            className="lg:hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {crumbs.length ? crumbs[crumbs.length - 1] : "Dashboard"}
            </p>
            <p className="hidden sm:block text-xs text-slate-400 truncate">
              Admin {crumbs.length ? `· ${crumbs.join(" · ")}` : "· Overview"}
            </p>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                A
              </span>
              <span className="text-sm font-semibold text-slate-700">Administrator</span>
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-red-600 transition"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
