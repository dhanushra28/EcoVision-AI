export default function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[490px] select-none">
      <div
        aria-hidden="true"
        className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-emerald-500/10 via-teal-400/5 to-transparent blur-2xl"
      />
      <div className="relative overflow-hidden rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-white via-[#F1FAF5] to-[#E3F5EC] p-6 shadow-xl shadow-emerald-950/5 dark:border-emerald-900/70 dark:from-[#0C2119] dark:via-[#091A14] dark:to-[#07130F]">
        <svg
          viewBox="0 0 460 360"
          className="h-auto w-full"
          fill="none"
          role="img"
          aria-label="EcoVision AI environmental computer vision illustration"
        >
          <defs>
            <linearGradient id="ecoOrb" x1="120" y1="60" x2="340" y2="280" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#064E3B" stopOpacity="0.06" />
            </linearGradient>
            <linearGradient id="leafMain" x1="175" y1="95" x2="295" y2="235" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
            <linearGradient id="cubeTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6EE7B7" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
            <linearGradient id="bottleGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#A7F3D0" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.7" />
            </linearGradient>
          </defs>

          {/* Subtle Tech Grid */}
          <g stroke="#10B981" strokeOpacity="0.12" strokeWidth="1">
            <line x1="40" y1="60" x2="420" y2="60" />
            <line x1="40" y1="120" x2="420" y2="120" />
            <line x1="40" y1="180" x2="420" y2="180" />
            <line x1="40" y1="240" x2="420" y2="240" />
            <line x1="40" y1="300" x2="420" y2="300" />
            <line x1="100" y1="30" x2="100" y2="330" />
            <line x1="180" y1="30" x2="180" y2="330" />
            <line x1="260" y1="30" x2="260" y2="330" />
            <line x1="340" y1="30" x2="340" y2="330" />
          </g>

          {/* Central Atmospheric Halo */}
          <circle cx="230" cy="175" r="118" fill="url(#ecoOrb)" />
          <circle
            cx="230"
            cy="175"
            r="96"
            stroke="#10B981"
            strokeOpacity="0.28"
            strokeDasharray="6 6"
            strokeWidth="1.5"
          />

          {/* AI Scanner Reticle Corners */}
          <g stroke="#059669" strokeWidth="2.5" strokeLinecap="round">
            <path d="M126 105V86H145" />
            <path d="M315 86H334V105" />
            <path d="M126 245V264H145" />
            <path d="M315 264H334V245" />
          </g>

          {/* Central 3D Leaf + Neural Circuit */}
          <path
            d="M286 104C224 104 178 136 170 194C167 212 172 226 180 235C194 238 212 236 229 229C272 211 292 167 286 104Z"
            fill="url(#leafMain)"
          />
          <path
            d="M174 228C200 202 230 175 268 142"
            stroke="#ECFDF5"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="230" cy="176" r="5" fill="#ECFDF5" />
          <circle cx="268" cy="142" r="4" fill="#A7F3D0" />
          <circle cx="204" cy="160" r="3.5" fill="#A7F3D0" />
          <path
            d="M230 176L204 160M230 176L244 202"
            stroke="#A7F3D0"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Floating 3D Isometric Cardboard Box (Top Left) */}
          <g className="animate-float-slow">
            <polygon points="82,92 114,76 146,92 114,108" fill="url(#cubeTop)" />
            <polygon points="82,92 114,108 114,142 82,126" fill="#059669" fillOpacity="0.88" />
            <polygon points="146,92 114,108 114,142 146,126" fill="#047857" />
          </g>

          {/* Floating Translucent Recyclable Bottle (Top Right) */}
          <g>
            <rect x="336" y="76" width="22" height="10" rx="3" fill="#047857" />
            <path
              d="M335 88H359L366 106V154C366 159 362 163 357 163H337C332 163 328 159 328 154V106L335 88Z"
              fill="url(#bottleGrad)"
              stroke="#059669"
              strokeWidth="1.8"
            />
            <rect x="334" y="116" width="26" height="22" rx="3" fill="#ECFDF5" fillOpacity="0.7" />
          </g>

          {/* Floating Aluminum Can / Metal Node (Bottom Left) */}
          <g>
            <ellipse cx="92" cy="236" rx="22" ry="7" fill="#6EE7B7" />
            <path
              d="M70 236V282C70 286 80 289 92 289C104 289 114 286 114 282V236"
              fill="#0D9488"
              fillOpacity="0.82"
            />
            <ellipse cx="92" cy="236" rx="16" ry="4" fill="#ECFDF5" fillOpacity="0.7" />
          </g>

          {/* Floating Glass Jar / Paper Card (Bottom Right) */}
          <g>
            <rect
              x="316"
              y="224"
              width="88"
              height="64"
              rx="14"
              fill="#0D261D"
              fillOpacity="0.96"
              stroke="#10B981"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            <circle cx="336" cy="245" r="7" fill="#10B981" fillOpacity="0.24" />
            <circle cx="336" cy="245" r="3.5" fill="#34D399" />
            <rect x="350" y="241" width="40" height="6" rx="3" fill="#A7F3D0" fillOpacity="0.9" />
            <rect x="329" y="261" width="62" height="5" rx="2.5" fill="#10B981" />
            <rect x="329" y="271" width="44" height="5" rx="2.5" fill="#1E4D3B" />
          </g>

          {/* Botanical Accent Leaves */}
          <path
            d="M58 182C74 170 92 172 102 184C88 194 70 194 58 182Z"
            fill="#34D399"
            fillOpacity="0.65"
          />
          <path
            d="M376 196C392 184 410 186 420 198C406 208 388 208 376 196Z"
            fill="#10B981"
            fillOpacity="0.55"
          />
        </svg>
      </div>
    </div>
  );
}
