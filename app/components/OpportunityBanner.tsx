"use client";

import Link from "next/link";
import { Search, Briefcase, CheckCircle2 } from "lucide-react";
import SmartCTA from "./SmartCTA";

const seekerBenefits = [
  "Explore available job opportunities",
  "Discover jobs matching your interests",
  "Save interesting vacancies",
  "Manage your professional profile",
  "Organise your job search",
];

const employerBenefits = [
  "Advertise job vacancies",
  "Reach candidates internationally",
  "Receive and manage applications",
  "Organise your recruitment activities",
];

export default function OpportunityBanner() {
  return (
    <section className="bg-white py-10 md:py-14 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8 md:mb-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 break-words">
            YOUR NEXT OPPORTUNITY STARTS HERE
          </h2>
          <p className="text-gray-500 mt-3 max-w-2xl mx-auto text-sm sm:text-base">
            Whether you're looking for your next career opportunity or searching for talented professionals,
            KaziSpot connects people with opportunities worldwide.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {/* Job Seeker card */}
          <div className="bg-slate-50 rounded-2xl border border-gray-200 p-5 sm:p-6 md:p-8 flex flex-col min-w-0">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 md:w-11 md:h-11 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                <Search className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">Looking for a Job?</h3>
            </div>
            <p className="text-gray-600 text-sm">
              Discover opportunities from employers around the world and take control of your career journey.
            </p>

            <ul className="mt-4 md:mt-6 space-y-2 flex-1">
              {seekerBenefits.map((b) => (
                <li key={b} className="flex items-start gap-2 text-sm text-gray-700">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  {b}
                </li>
              ))}
            </ul>

            <div className="mt-6 md:mt-8 space-y-2.5">
              <Link
                href="/jobs"
                className="flex items-center justify-center gap-2 w-full bg-blue-600 text-white font-bold py-2.5 md:py-3 rounded-xl hover:bg-blue-700 transition text-sm"
              >
                <Search className="w-4 h-4" /> Find Jobs
              </Link>
              <SmartCTA
                href="/register?role=SEEKER"
                label="Create Free Job Seeker Account"
                role="SEEKER"
                destination="/dashboard"
                showArrow={false}
                className="flex items-center justify-center gap-2 w-full text-blue-600 font-semibold py-2.5 md:py-3 rounded-xl border border-blue-200 hover:bg-blue-50 transition text-sm"
              />
            </div>
          </div>

          {/* Employer card */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 sm:p-6 md:p-8 flex flex-col min-w-0">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 md:w-11 md:h-11 rounded-xl bg-slate-800 flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5 text-blue-400" />
              </div>
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-white">Looking for the Right Talent?</h3>
            </div>
            <p className="text-slate-300 text-sm">
              Reach qualified professionals and simplify your recruitment process with KaziSpot.
            </p>

            <ul className="mt-4 md:mt-6 space-y-2 flex-1">
              {employerBenefits.map((b) => (
                <li key={b} className="flex items-start gap-2 text-sm text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                  {b}
                </li>
              ))}
            </ul>

            <div className="mt-6 md:mt-8">
              <SmartCTA
                href="/register?role=EMPLOYER"
                label="Post a Job"
                role="EMPLOYER"
                destination="/post"
                showArrow={false}
                className="flex items-center justify-center gap-2 w-full bg-blue-600 text-white font-bold py-2.5 md:py-3 rounded-xl hover:bg-blue-700 transition text-sm"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
