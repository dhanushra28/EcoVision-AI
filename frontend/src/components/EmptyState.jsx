import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  secondaryAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/90 bg-white/70 px-6 py-14 text-center dark:border-emerald-900/70 dark:bg-[#0B1E17]/70">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-eco-600 shadow-sm dark:border-emerald-800/70 dark:bg-emerald-950/70 dark:text-eco-400">
        {Icon ? (
          <Icon className="h-7 w-7" />
        ) : (
          <svg viewBox="0 0 36 36" className="h-8 w-8" fill="none" aria-hidden="true">
            <path
              d="M28 8C18 8 10.5 13 9 22.5C8.5 25.4 9.5 27.4 11 28.5C13.5 29 16 28.5 19 27C25 24 28.5 17 28 8Z"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M9.5 27.5C13.5 23 18 18.5 24 13.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>

      <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {description}
      </p>

      {(actionLabel || secondaryAction) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && actionTo && (
            <Link
              to={actionTo}
              className="inline-flex items-center gap-2 rounded-xl bg-eco-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-eco-700 focus:outline-none focus:ring-2 focus:ring-eco-500 focus:ring-offset-2 dark:focus:ring-offset-[#071410]"
            >
              <span>{actionLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          {actionLabel && onAction && !actionTo && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-2 rounded-xl bg-eco-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-eco-700"
            >
              <span>{actionLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
