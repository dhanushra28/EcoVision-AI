import { Activity, AlertCircle, CheckCircle2, Cpu, RefreshCw } from "lucide-react";

export default function BackendStatusCard({
  apiBaseUrl,
  status,
  healthData,
  latencyMs,
  errorMessage,
  lastChecked,
  onRefresh,
}) {
  const isChecking = status === "checking";
  const isOnline = status === "online";

  return (
    <section className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
              isOnline
                ? "border-eco-200 bg-eco-50 text-eco-700"
                : "border-slate-200 bg-slate-50 text-slate-600"
            }`}
          >
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Backend Health &amp; Readiness
            </h2>
            <p className="text-xs text-slate-500">
              Endpoint:{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-700">
                {apiBaseUrl}/api/health
              </code>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isChecking}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-eco-300 hover:bg-eco-50 hover:text-eco-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isChecking ? "animate-spin" : ""}`} />
          <span>{isChecking ? "Checking..." : "Check Health"}</span>
        </button>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            API Status
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-slate-900">
            {isOnline ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-eco-600" />
                <span className="text-eco-700">Connected</span>
              </>
            ) : isChecking ? (
              <span className="text-amber-600">Connecting...</span>
            ) : (
              <>
                <AlertCircle className="h-4 w-4 text-rose-500" />
                <span className="text-rose-600">Disconnected</span>
              </>
            )}
          </div>
          {latencyMs !== null && isOnline && (
            <p className="mt-1 text-xs text-slate-500">Response time: {latencyMs} ms</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Classification Model
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Cpu className="h-4 w-4 text-slate-500" />
            <span>
              {healthData?.model_loaded
                ? "MobileNetV3 Ready"
                : "Model Not Loaded"}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {healthData?.model_loaded
              ? "Trained 6-class PyTorch checkpoint active"
              : "Awaiting backend checkpoint readiness"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Service Info
          </div>
          <div className="mt-1.5 text-sm font-semibold text-slate-900">
            {healthData ? `${healthData.service} v${healthData.version}` : "Awaiting API"}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {lastChecked ? `Last checked at ${lastChecked}` : "Not checked yet"}
          </p>
        </div>
      </div>

      {!isOnline && !isChecking && errorMessage && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-3 text-xs text-rose-800">
          <p className="font-medium">Unable to reach FastAPI backend ({errorMessage}).</p>
          <p className="mt-1 text-rose-700">
            Start the backend independently with{" "}
            <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[11px]">
              uvicorn app.main:app --reload
            </code>{" "}
            inside <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[11px]">backend/</code>, then click Check Health.
          </p>
        </div>
      )}
    </section>
  );
}
