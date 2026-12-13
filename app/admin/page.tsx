import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  Briefcase,
  Users,
  Building2,
  PenSquare,
  FileText,
  MessageSquare,
  MailCheck,
  Plus,
  Sparkles,
  Layers,
  BarChart3,
  Megaphone,
} from "lucide-react";

export const dynamic = "force-dynamic";

type Activity = {
  id: string;
  type: string;
  title: string;
  detail: string;
  href: string;
  time: Date;
};

function timeAgo(d: Date): string {
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  return `${days}d ago`;
}

async function getData() {
  try {
    const [
      activeJobs,
      seekers,
      employers,
      applications,
      totalArticles,
      publishedArticles,
      draftArticles,
      reviewArticles,
      scheduledArticles,
      pendingCv,
      unreviewedFeedback,
      recentJobs,
      recentUsers,
      recentCv,
      recentBlog,
      recentFeedback,
    ] = await Promise.all([
      prisma.job.count({ where: { isApproved: true, rejected: false, expiresAt: { gt: new Date() } } }),
      prisma.user.count({ where: { role: "SEEKER" } }),
      prisma.user.count({ where: { role: "EMPLOYER" } }),
      prisma.application.count(),
      prisma.blogPost.count(),
      prisma.blogPost.count({ where: { status: "Published" } }),
      prisma.blogPost.count({ where: { status: "Draft" } }),
      prisma.blogPost.count({ where: { status: "In Review" } }),
      prisma.blogPost.count({ where: { status: "Scheduled" } }),
      prisma.cvRevampOrder.count({ where: { status: { in: ["Pending", "Awaiting Payment"] } } }),
      prisma.feedback.count({ where: { approved: false } }),
      prisma.job.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        select: { id: true, title: true, company: true, createdAt: true },
      }),
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        select: { id: true, name: true, email: true, role: true, createdAt: true },
      }),
      prisma.cvRevampOrder.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        select: { id: true, reference: true, name: true, createdAt: true },
      }),
      prisma.blogPost.findMany({
        where: { status: "Published", publishedAt: { not: null } },
        orderBy: { publishedAt: "desc" },
        take: 6,
        select: { id: true, title: true, slug: true, publishedAt: true },
      }),
      prisma.feedback.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        select: { id: true, name: true, approved: true, createdAt: true },
      }),
    ]);

    const activity: Activity[] = [
      ...recentJobs.map((j) => ({
        id: `job-${j.id}`,
        type: "Job Activity",
        title: j.title,
        detail: j.company,
        href: "/admin/jobs",
        time: j.createdAt,
      })),
      ...recentUsers.map((u) => ({
        id: `user-${u.id}`,
        type: "New Account",
        title: u.name || u.email,
        detail: u.role === "EMPLOYER" ? "Employer registered" : "Job seeker registered",
        href: "/admin/talent",
        time: u.createdAt,
      })),
      ...recentCv.map((o) => ({
        id: `cv-${o.id}`,
        type: "CV Revamp",
        title: o.reference,
        detail: o.name,
        href: "/admin/cv-revamp",
        time: o.createdAt,
      })),
      ...recentBlog.map((b) => ({
        id: `blog-${b.id}`,
        type: "Article Published",
        title: b.title,
        detail: b.slug,
        href: "/admin/blog",
        time: b.publishedAt || b.createdAt || new Date(),
      })),
      ...recentFeedback.map((f) => ({
        id: `fb-${f.id}`,
        type: "Feedback",
        title: f.approved ? "Feedback approved" : "New feedback",
        detail: f.name || "Anonymous",
        href: "/admin/feedback",
        time: f.createdAt,
      })),
    ]
      .sort((a, b) => b.time.getTime() - a.time.getTime())
      .slice(0, 8);

    return {
      stats: { activeJobs, seekers, employers, applications, totalArticles, publishedArticles, draftArticles, reviewArticles, scheduledArticles, pendingCv, unreviewedFeedback },
      activity,
    };
  } catch (e) {
    console.error("admin overview:", e);
    return null;
  }
}

export default async function AdminOverview() {
  const data = await getData();

  const cards = data
    ? [
        { label: "Active Jobs", value: data.stats.activeJobs, icon: Briefcase, href: "/admin/jobs", tone: "text-blue-600 bg-blue-50" },
        { label: "Job Seekers", value: data.stats.seekers, icon: Users, href: "/admin/talent", tone: "text-emerald-600 bg-emerald-50" },
        { label: "Employers", value: data.stats.employers, icon: Building2, href: "/admin/talent", tone: "text-violet-600 bg-violet-50" },
        { label: "Applications", value: data.stats.applications, icon: MailCheck, href: "/admin/jobs", tone: "text-amber-600 bg-amber-50" },
        { label: "Blog Articles", value: data.stats.totalArticles, icon: PenSquare, href: "/admin/blog", tone: "text-pink-600 bg-pink-50" },
        { label: "Pending CV Orders", value: data.stats.pendingCv, icon: FileText, href: "/admin/cv-revamp", tone: "text-teal-600 bg-teal-50" },
        { label: "Unreviewed Feedback", value: data.stats.unreviewedFeedback, icon: MessageSquare, href: "/admin/feedback", tone: "text-rose-600 bg-rose-50" },
        { label: "Articles Published", value: data.stats.publishedArticles, icon: Sparkles, href: "/admin/blog", tone: "text-indigo-600 bg-indigo-50" },
      ]
    : [];

  const quickActions = [
    { label: "Post a Job", href: "/admin/jobs/new", icon: Plus },
    { label: "Create Blog Article", href: "/admin/blog/new", icon: PenSquare },
    { label: "AI Article Generator", href: "/admin/blog/new?ai=1", icon: Sparkles },
    { label: "Review Duplicate Jobs", href: "/admin/duplicates", icon: Layers },
    { label: "Manage CV Revamp", href: "/admin/cv-revamp", icon: FileText },
    { label: "Review Feedback", href: "/admin/feedback", icon: MessageSquare },
    { label: "Manage Job Ads", href: "/admin/job-ads", icon: Megaphone },
    { label: "View Analytics", href: "/admin/analytics", icon: BarChart3 },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900">Welcome Back, Administrator</h1>
        <p className="mt-1 text-slate-500">Here's what's happening across your KaziSpot platform.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/admin/jobs/new" className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            <Plus className="w-4 h-4" /> Post a Job
          </Link>
          <Link href="/admin/blog/new" className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">
            <PenSquare className="w-4 h-4" /> Create Blog Article
          </Link>
          <Link href="/admin/blog/categories" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Manage Content
          </Link>
        </div>
      </section>

      {/* Stats */}
      {data ? (
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cards.map((c) => (
            <Link key={c.label} href={c.href} className="rounded-2xl border border-slate-200 bg-white p-5 hover:shadow-sm hover:border-slate-300 transition">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.tone}`}>
                <c.icon className="w-5 h-5" />
              </div>
              <p className="mt-3 text-2xl font-extrabold text-slate-900">{c.value}</p>
              <p className="text-sm text-slate-500">{c.label}</p>
            </Link>
          ))}
        </section>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
          Statistics are unavailable right now. Please check the database connection.
        </div>
      )}

      {/* Blog mini-stats */}
      {data && data.stats.totalArticles > 0 && (
        <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            ["Published", data.stats.publishedArticles],
            ["Drafts", data.stats.draftArticles],
            ["In Review", data.stats.reviewArticles],
            ["Scheduled", data.stats.scheduledArticles],
          ].map(([l, n]) => (
            <div key={l as string} className="rounded-xl bg-white border border-slate-200 px-4 py-3 flex items-center justify-between">
              <span className="text-sm text-slate-500">{l}</span>
              <span className="text-lg font-bold text-slate-900">{n}</span>
            </div>
          ))}
        </section>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Quick actions */}
        <section className="lg:col-span-1 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Quick Actions</h2>
          <div className="mt-3 space-y-1">
            {quickActions.map((a) => (
              <Link key={a.label} href={a.href}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-blue-700 transition">
                <a.icon className="w-4 h-4 text-slate-400" />
                {a.label}
              </Link>
            ))}
          </div>
        </section>

        {/* Recent activity */}
        <section className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Recent Activity</h2>
          {data && data.activity.length > 0 ? (
            <ul className="mt-3 divide-y divide-slate-100">
              {data.activity.map((a) => (
                <li key={a.id}>
                  <Link href={a.href} className="flex items-center gap-3 py-3 group">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-800 truncate group-hover:text-blue-700">{a.title}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {a.type} · {a.detail}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-slate-400">{timeAgo(a.time)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No recent activity yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
