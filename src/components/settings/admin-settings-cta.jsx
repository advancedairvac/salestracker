
import Link from "@/components/ui/navigation-link";

export default function AdminSettingsCta({
  title,
  subtitle,
  href,
  className = "",
}) {
  return (
    <Link
      href={href}
      className={`group flex min-h-[96px] w-full items-center justify-between gap-4 border border-[#d5d5d5] bg-white px-5 py-4 transition-colors hover:border-[#777] sm:min-h-[104px] sm:px-6 ${className}`}
    >
      {/* CARD HEADER */}

      <div className="flex w-full items-center justify-between gap-5">
        <div className="min-w-0">
          <h2 className="text-sm font-bold uppercase leading-tight tracking-wide text-black sm:text-base">
            {title}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#777] sm:text-[13px]">
            {subtitle}
          </p>
        </div>

        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-6 w-6 shrink-0 text-[#555] transition-transform duration-200 group-hover:translate-x-1"
          aria-hidden="true"
        >
          <path
            d="M9 5L16 12L9 19"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

    </Link>
  );
}
