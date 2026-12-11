import Link from "next/link";

export interface Stat {
  label: string;
  value: string;
}

interface StatsHeaderProps {
  title: string;
  subtitle: string;
  stats: Stat[];
  showSocialButton?: boolean;
}

export default function StatsHeader({ title, subtitle, stats, showSocialButton = false }: StatsHeaderProps) {
  return (
    <section className="bg-white border-b border-gray-200 py-3 md:py-6 px-2 md:px-4 sticky top-14 md:top-16 z-40 shadow-sm">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center gap-x-6 gap-y-3 md:gap-x-10">
        {/* Title */}
        <div className="flex-1 min-w-0">
          <h2 className="text-base md:text-2xl font-bold text-gray-900 leading-tight truncate">{title}</h2>
          <p className="hidden sm:block text-[10px] md:text-sm text-gray-500 mt-0.5 truncate">{subtitle}</p>
        </div>

        {/* Social button (desktop only to save space) */}
        {showSocialButton && (
          <Link
            href="/social-media"
            className="hidden lg:inline-flex items-center justify-center bg-blue-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-700 transition shrink-0 whitespace-nowrap"
          >
            Join our social media group
          </Link>
        )}

        {/* Real statistics */}
        <div className="flex items-center gap-4 md:gap-8 shrink-0">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-sm md:text-2xl font-extrabold text-gray-900 leading-none">{s.value}</div>
              <div className="text-[8px] md:text-[10px] uppercase tracking-wide text-gray-500 font-semibold mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
