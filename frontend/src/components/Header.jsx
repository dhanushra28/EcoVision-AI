import { Leaf } from "lucide-react";

export default function Header({ apiStatus }) {
  const isOnline = apiStatus === "online";
  const isChecking = apiStatus === "checking";

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-eco-600 text-white shadow-sm">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-semibold tracking-tight text-slate-900">
                EcoVision AI
              </span>
              <span className="rounded-full border border-eco-200 bg-eco-50 px-2 py-0.5 text-[11px] font-medium text-eco-700">
                v1 • MobileNetV3
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Six-Class Waste Image Classification Platform
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
          <span
            className={`h-2 w-2 rounded-full ${
              isChecking
                ? "animate-pulse bg-amber-400"
                : isOnline
                  ? "bg-eco-600"
                  : "bg-rose-500"
            }`}
          />
          <span>
            {isChecking
              ? "Checking API..."
              : isOnline
                ? "Backend Online"
                : "Backend Offline"}
          </span>
        </div>
      </div>
    </header>
  );
}
