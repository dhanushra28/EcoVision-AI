import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  X,
} from "lucide-react";
import { ONBOARDING_STEPS } from "../data/onboardingSteps";

export default function OnboardingModal({ isOpen, onClose }) {
  const [stepIndex, setStepIndex] = useState(0);
  const navigate = useNavigate();

  if (!isOpen) return null;

  const current = ONBOARDING_STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === ONBOARDING_STEPS.length - 1;

  const handleClose = () => {
    setStepIndex(0);
    onClose();
  };

  const handleTrySection = () => {
    const targetRoute = current.route;
    handleClose();
    navigate(targetRoute);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-2xl animate-fade-up dark:border-emerald-900 dark:bg-[#0B1E17]">
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-emerald-50 to-white px-6 py-4 dark:border-emerald-950 dark:from-emerald-950/80 dark:to-[#0B1E17]">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-eco-700 dark:text-eco-300">
            <Sparkles className="h-4 w-4" />
            <span>
              Interactive Tour • Step {stepIndex + 1} of {ONBOARDING_STEPS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Skip onboarding walkthrough"
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <span>Skip</span>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-7">
          <div className="mb-4 flex gap-1.5">
            {ONBOARDING_STEPS.map((step, idx) => (
              <button
                key={step.id}
                type="button"
                onClick={() => setStepIndex(idx)}
                aria-label={`Jump to step ${idx + 1}: ${step.title}`}
                className={`h-1.5 flex-1 rounded-full transition ${
                  idx === stepIndex
                    ? "bg-eco-600"
                    : idx < stepIndex
                      ? "bg-eco-300 dark:bg-eco-800"
                      : "bg-slate-200 dark:bg-emerald-950"
                }`}
              />
            ))}
          </div>

          <p className="text-xs font-semibold uppercase tracking-wider text-eco-600 dark:text-eco-400">
            {current.subtitle}
          </p>
          <h2
            id="onboarding-title"
            className="mt-1 text-xl font-bold text-slate-900 dark:text-white"
          >
            {current.title}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {current.description}
          </p>

          <ul className="mt-5 space-y-2.5 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 dark:border-emerald-950 dark:bg-[#081510]">
            {current.highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-eco-600 dark:text-eco-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleTrySection}
              className="text-xs font-semibold text-eco-700 underline-offset-4 hover:underline dark:text-eco-400"
            >
              Go to {current.title} →
            </button>

            <div className="flex items-center gap-2">
              {!isFirst && (
                <button
                  type="button"
                  onClick={() => setStepIndex((prev) => prev - 1)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-emerald-900/70 dark:bg-[#0D2119] dark:text-slate-200"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back</span>
                </button>
              )}

              {isLast ? (
                <button
                  type="button"
                  onClick={handleClose}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-eco-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-eco-700"
                >
                  <span>Finish Tour</span>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStepIndex((prev) => prev + 1)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-eco-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-eco-700"
                >
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
