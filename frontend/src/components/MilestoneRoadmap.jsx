import { CheckCircle2, CircleDashed, Sparkles } from "lucide-react";
import { MILESTONES } from "../data/categories";

export default function MilestoneRoadmap() {
  return (
    <section className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-900">
          Architecture &amp; Delivery Roadmap
        </h2>
        <p className="text-xs text-slate-500">
          Incremental engineering milestones from Kaggle training to full deployment.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {MILESTONES.map((item) => {
          const isCompleted = item.status === "completed";
          const isActive = item.status === "active";
          return (
            <div
              key={item.step}
              className={`rounded-xl border p-4 ${
                isActive
                  ? "border-eco-300 bg-eco-50/70"
                  : isCompleted
                    ? "border-eco-200/70 bg-eco-50/30"
                    : "border-slate-100 bg-slate-50/60"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-slate-400">
                  M{item.step}
                </span>
                {isCompleted ? (
                  <CheckCircle2 className="h-4 w-4 text-eco-600" />
                ) : isActive ? (
                  <Sparkles className="h-4 w-4 text-eco-600" />
                ) : (
                  <CircleDashed className="h-4 w-4 text-slate-400" />
                )}
              </div>
              <h3 className="mt-2 text-sm font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {item.detail}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
