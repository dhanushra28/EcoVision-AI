export default function ConfidenceRing({ confidence, size = 112 }) {
  const pct = Math.max(0, Math.min(100, (confidence || 0) * 100));
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  const isLow = pct < 60;
  const strokeColor = isLow ? "#F59E0B" : "#10B981";
  const textColor = isLow
    ? "text-amber-600 dark:text-amber-400"
    : "text-eco-600 dark:text-eco-400";

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Model confidence ${pct.toFixed(1)} percent`}
    >
      <svg width={size} height={size} className="-rotate-90 transform">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200 dark:text-emerald-950"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 650ms cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`font-mono text-lg font-bold leading-none ${textColor}`}>
          {pct.toFixed(1)}%
        </span>
        <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-400">
          Confidence
        </span>
      </div>
    </div>
  );
}
