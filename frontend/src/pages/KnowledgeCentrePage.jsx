import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  Factory,
  Leaf,
  Lightbulb,
  ScanLine,
  Trash2,
  XCircle,
} from "lucide-react";
import CategoryIllustration from "../components/CategoryIllustration";
import ImpactCalculator from "../components/ImpactCalculator";
import {
  CATEGORY_BY_ID,
  WASTE_CATEGORIES,
  getCategorySupportStatus,
} from "../data/categories";
import { fetchHealthStatus } from "../services/api";

export default function KnowledgeCentrePage() {
  const { categoryId } = useParams();
  const activeCategory = categoryId ? CATEGORY_BY_ID[categoryId] : null;
  const [health, setHealth] = useState(null);

  useEffect(() => {
    let active = true;
    fetchHealthStatus()
      .then(({ data }) => {
        if (active) setHealth(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const activeSupport = activeCategory
    ? getCategorySupportStatus(activeCategory, health)
    : null;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      {/* Overview Mode */}
      {!activeCategory ? (
        <>
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-eco-600 dark:text-eco-400">
              <BookOpen className="h-4 w-4" />
              <span>Educational Sorting Guides</span>
            </div>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              EcoVision Knowledge Centre
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Explore practical identification tips, preparation checklists, recycling processes, and disposal instructions across all 11 EcoVision AI waste categories. Categories marked <strong className="text-eco-400">Active • V1 Model</strong> support live image scanning today; five expanded streams await V2 multi-object training.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WASTE_CATEGORIES.map((category) => {
              const support = getCategorySupportStatus(category, health);
              return (
                <Link
                  key={category.id}
                  to={`/knowledge/${category.id}`}
                  className="group flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-eco-400 hover:shadow-md dark:border-emerald-900/70 dark:bg-[#0B1E17]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-eco-600 dark:bg-emerald-950/80 dark:text-eco-400">
                        <CategoryIllustration
                          categoryId={category.id}
                          className="h-6 w-6"
                        />
                      </div>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${category.badgeClass}`}
                        >
                          {category.stream}
                        </span>
                        {category.hazardous && (
                          <span className="rounded-full border border-rose-800/70 bg-rose-950/60 px-2 py-0.5 text-[10px] font-bold text-rose-200">
                            Hazard Stream
                          </span>
                        )}
                      </div>
                    </div>

                    <h2 className="mt-4 text-lg font-extrabold text-slate-900 group-hover:text-eco-700 dark:text-white dark:group-hover:text-eco-400">
                      {category.name}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {category.summary}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {category.exampleItems.slice(0, 3).map((item) => (
                        <span
                          key={item}
                          className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 dark:bg-[#081510] dark:text-slate-300"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold dark:border-emerald-950">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] ${
                        support.isSupported ? "text-eco-400" : "text-amber-400"
                      }`}
                    >
                      {support.isSupported ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Cpu className="h-3.5 w-3.5" />
                      )}
                      {support.badgeLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 text-eco-700 dark:text-eco-400">
                      <span>Open Guide</span>
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <ImpactCalculator />
        </>
      ) : (
        /* Detailed Category Guide Mode */
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/knowledge"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-eco-400 dark:border-emerald-900/70 dark:bg-[#0B1E17] dark:text-slate-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Categories</span>
            </Link>

            <div className="flex flex-wrap gap-1.5">
              {WASTE_CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/knowledge/${cat.id}`}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    cat.id === activeCategory.id
                      ? "bg-eco-600 text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-eco-400 dark:border-emerald-900/70 dark:bg-[#0B1E17] dark:text-slate-300"
                  }`}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Guide Hero */}
          <div className="rounded-3xl border border-emerald-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-emerald-900/70 dark:bg-[#0B1E17]">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-eco-600 dark:bg-emerald-950/80 dark:text-eco-400">
                  <CategoryIllustration
                    categoryId={activeCategory.id}
                    className="h-7 w-7"
                  />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${activeCategory.badgeClass}`}
                    >
                      {activeCategory.stream}
                    </span>
                    {activeSupport && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          activeSupport.isSupported
                            ? "border-emerald-800/70 bg-emerald-950/60 text-emerald-300"
                            : "border-amber-800/70 bg-amber-950/50 text-amber-300"
                        }`}
                      >
                        {activeSupport.badgeLabel}
                      </span>
                    )}
                  </div>
                  <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                    {activeCategory.name} — Recycling &amp; Disposal Guide
                  </h1>
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeCategory.summary}
                  </p>
                </div>
              </div>

              {activeSupport?.isSupported ? (
                <Link
                  to="/scanner"
                  className="inline-flex items-center gap-2 rounded-2xl bg-eco-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-eco-700"
                >
                  <ScanLine className="h-4 w-4" />
                  <span>Scan {activeCategory.shortName}</span>
                </Link>
              ) : (
                <Link
                  to="/research"
                  className="inline-flex items-center gap-2 rounded-2xl border border-amber-800/70 bg-amber-950/40 px-4 py-2.5 text-xs font-bold text-amber-200 transition hover:bg-amber-950/70"
                >
                  <Cpu className="h-4 w-4" />
                  <span>V2 Model Pending</span>
                </Link>
              )}
            </div>

            {activeSupport && !activeSupport.isSupported && (
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-800/60 bg-amber-950/30 p-3.5 text-xs text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <p className="leading-relaxed">
                  <strong>Awaiting V2 Model Training:</strong> Automated image detection for{" "}
                  <strong>{activeCategory.name}</strong> is part of the EcoVision V2 pipeline and is not yet active in the live V1 classifier (which predicts 6 TrashNet classes only). Use this guide and the{" "}
                  <a href="#impact-calculator" className="underline">
                    Impact Calculator
                  </a>{" "}
                  for real disposal and lifecycle guidance today.
                </p>
              </div>
            )}
          </div>

          {/* Examples & Identification Tips */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-emerald-900/70 dark:bg-[#0B1E17]">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Common Example Items
              </h2>
              <ul className="mt-3 space-y-2">
                {activeCategory.exampleItems.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                  >
                    <span className={`h-2 w-2 rounded-full ${activeCategory.dotClass}`} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-emerald-900/70 dark:bg-[#0B1E17]">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <Lightbulb className="h-4 w-4 text-amber-500" />
                <span>Visual Identification Tips</span>
              </h2>
              <ul className="mt-3 space-y-2">
                {activeCategory.identificationTips.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-eco-600 dark:text-eco-400" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Recyclable vs Non-Recyclable */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-6 dark:border-emerald-900/70 dark:bg-emerald-950/30">
              <h2 className="flex items-center gap-2 text-base font-bold text-emerald-900 dark:text-emerald-200">
                <CheckCircle2 className="h-5 w-5 text-eco-600 dark:text-eco-400" />
                <span>Accepted / Recyclable Items</span>
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                {activeCategory.recyclableItems.map((item) => (
                  <li
                    key={item}
                    className="text-sm leading-relaxed text-emerald-950/85 dark:text-emerald-100/90"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-6 dark:border-rose-900/70 dark:bg-rose-950/25">
              <h2 className="flex items-center gap-2 text-base font-bold text-rose-900 dark:text-rose-200">
                <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                <span>Non-Recyclable / Keep Out</span>
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                {activeCategory.nonRecyclableItems.map((item) => (
                  <li
                    key={item}
                    className="text-sm leading-relaxed text-rose-950/85 dark:text-rose-100/90"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Preparation, Recycling Method & Disposal */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-emerald-900/70 dark:bg-[#0B1E17]">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <ClipboardCheck className="h-4 w-4 text-eco-600" />
                <span>Preparation Steps</span>
              </h2>
              <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {activeCategory.preparationSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-emerald-900/70 dark:bg-[#0B1E17]">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <Factory className="h-4 w-4 text-eco-600" />
                <span>Recycling Process</span>
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {activeCategory.recyclingMethods}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-emerald-900/70 dark:bg-[#0B1E17]">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <Trash2 className="h-4 w-4 text-eco-600" />
                <span>Proper Disposal</span>
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {activeCategory.disposalInstructions}
              </p>
            </div>
          </div>

          {/* Environmental Benefits */}
          <div className="rounded-2xl border border-emerald-200 bg-white p-6 dark:border-emerald-900/70 dark:bg-[#0B1E17]">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Leaf className="h-4 w-4 text-eco-600" />
              <span>Environmental Context &amp; Benefits</span>
            </h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-3">
              {activeCategory.environmentalBenefits.map((benefit) => (
                <li
                  key={benefit}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs leading-relaxed text-slate-700 dark:border-emerald-950 dark:bg-[#081510] dark:text-slate-200"
                >
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <ImpactCalculator initialCategory={activeCategory.id} />
        </>
      )}
    </div>
  );
}
