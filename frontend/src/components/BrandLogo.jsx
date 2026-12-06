export default function BrandLogo({ size = "md", showTagline = false }) {
  const iconSize = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-11 w-11" : "h-9 w-9";
  const textSize = size === "sm" ? "text-base" : size === "lg" ? "text-xl" : "text-lg";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`relative flex ${iconSize} shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-forest-800 via-eco-600 to-eco-500 text-white shadow-sm ring-1 ring-emerald-400/30`}
      >
        <svg
          viewBox="0 0 32 32"
          className="h-5 w-5"
          fill="none"
          aria-hidden="true"
        >
          {/* Eco Leaf Outline */}
          <path
            d="M25.5 6.5C16.5 6.5 9.5 11.2 8.2 19.6C7.8 22.1 8.4 24.1 9.5 25.5C11.3 25.9 13.7 25.7 16.2 24.7C22.4 22.2 26 15.8 25.5 6.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Leaf Spine + AI Neural Circuit Node */}
          <path
            d="M8.8 24.5C12.2 20.8 16.5 16.8 22 12.2"
            stroke="#A7F3D0"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="17.5" cy="15.8" r="1.7" fill="#ECFDF5" />
          <circle cx="22.3" cy="11.9" r="1.5" fill="#A7F3D0" />
          <path
            d="M17.5 15.8L14 14.2M17.5 15.8L19 19.5"
            stroke="#A7F3D0"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <div className="flex items-center gap-1.5">
          <span
            className={`${textSize} font-bold tracking-tight text-slate-900 dark:text-white`}
          >
            EcoVision{" "}
            <span className="text-eco-600 dark:text-eco-400">AI</span>
          </span>
        </div>
        {showTagline && (
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Environmental Waste Intelligence
          </p>
        )}
      </div>
    </div>
  );
}
