"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Bookmark, ListChecks, FileText, Sparkles, Briefcase, Inbox, Users, LayoutDashboard, ArrowRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const seekerBenefits = [
  { icon: Bookmark, title: "Save Jobs", desc: "Save interesting vacancies and access them later." },
  { icon: ListChecks, title: "Track Applications", desc: "Keep track of applications submitted through KaziSpot." },
  { icon: FileText, title: "Manage Your CV", desc: "Upload and manage your CV and professional profile." },
  { icon: Sparkles, title: "Discover Matching Jobs", desc: "Receive job recommendations based on your profile." },
];

const employerBenefits = [
  { icon: Briefcase, title: "Post Jobs", desc: "Create and manage job vacancies." },
  { icon: Inbox, title: "Receive Applications", desc: "Access applications submitted through KaziSpot." },
  { icon: Users, title: "Review Applicants", desc: "View and organise applicants for your vacancies." },
  { icon: LayoutDashboard, title: "Employer Dashboard", desc: "Manage vacancies and applications in one place." },
];

export default function RegisterPromo() {
  const sectionRef = useRef<HTMLElement | null>(null);

  // Track "section viewed" once, when it scrolls into view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          trackEvent("register_promo_view", {});
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function onCtaClick(role: "SEEKER" | "EMPLOYER") {
    trackEvent("register_cta_click", { role });
  }

  return (
    <section ref={sectionRef} className="bg-slate-50 py-14 px-4" id="register-promo">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900">GET MORE FROM KAZISPOT</h2>
          <p className="text-gray-500 mt-3 max-w-2xl mx-auto">
            Browsing jobs is free, but creating an account gives you more ways to manage your career or recruitment activities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Job Seeker card */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 flex flex-col">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Take Control of Your Job Search</h3>
            </div>
            <p className="text-gray-500 text-sm mb-6">
              Create your free Job Seeker account and make your job search more organised.
            </p>

            <ul className="space-y-4 mb-8 flex-1">
              {seekerBenefits.map((b) => (
                <li key={b.title} className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                    <b.icon className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{b.title}</p>
                    <p className="text-gray-500 text-xs leading-relaxed">{b.desc}</p>
                  </div>
                </li>
              ))}
            </ul>

            <Link
              href="/register?role=SEEKER"
              onClick={() => onCtaClick("SEEKER")}
              className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition text-center inline-flex items-center justify-center gap-2"
            >
              CREATE FREE JOB SEEKER ACCOUNT <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Employer card */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 flex flex-col">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
                <Briefcase className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Find the Right Talent for Your Business</h3>
            </div>
            <p className="text-gray-500 text-sm mb-6">
              Create an Employer account and manage your recruitment activities from one place.
            </p>

            <ul className="space-y-4 mb-8 flex-1">
              {employerBenefits.map((b) => (
                <li key={b.title} className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                    <b.icon className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{b.title}</p>
                    <p className="text-gray-500 text-xs leading-relaxed">{b.desc}</p>
                  </div>
                </li>
              ))}
            </ul>

            <Link
              href="/register?role=EMPLOYER"
              onClick={() => onCtaClick("EMPLOYER")}
              className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition text-center inline-flex items-center justify-center gap-2"
            >
              CREATE FREE EMPLOYER ACCOUNT <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
